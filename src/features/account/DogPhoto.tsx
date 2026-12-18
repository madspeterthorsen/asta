import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image, Platform, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { C, Icon, Copy, Touch } from "../astal/ui";
import { images } from "../astal/content";

let betaPhoto: string | null = null;
export function resetBetaPhoto() {
  betaPhoto = null;
}
// Keep local images out of the training data, model context and Supabase sync.
export function useDogPhoto(
  namespace: string,
  draft = false,
  restoreDraft = false,
) {
  const key = "asta.v1.photo." + namespace;
  const [uri, set] = useState<string | null>(null);
  const [error, tell] = useState("");
  const [busy, wait] = useState(false);
  useEffect(() => {
    let active = true;
    set(null);
    if (!draft || restoreDraft) {
      if (namespace === "beta") {
        set(betaPhoto);
        return;
      }
      wait(true);
      AsyncStorage.getItem(key)
        .then((value) => {
          if (active) set(value);
        })
        .catch(() => {
          if (active) tell("Kunne ikke hente billedet på denne enhed.");
        })
        .finally(() => {
          if (active) wait(false);
        });
    }
    return () => {
      active = false;
    };
  }, [key, draft, restoreDraft]);
  async function commit(value = uri) {
    try {
      if (namespace === "beta") {
        betaPhoto = value;
        return true;
      }
      if (value) await AsyncStorage.setItem(key, value);
      else await AsyncStorage.removeItem(key);
      tell("");
      return true;
    } catch {
      tell(
        "Billedet kunne ikke gemmes. Prøv et mindre foto, eller fortsæt uden.",
      );
      return false;
    }
  }
  async function change(remove = false) {
    if (busy) return;
    wait(true);
    tell("");
    try {
      let value = null;
      if (!remove) {
        const picked = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.55,
          exif: false,
          base64: true,
        });
        if (picked.canceled) return;
        const asset = picked.assets[0];
        const mime =
          Platform.OS === "web"
            ? asset.mimeType || asset.file?.type || "image/jpeg"
            : "image/jpeg";
        if (!asset.base64 || !/^image\/(png|jpeg|webp)$/.test(mime)) {
          tell("Vælg et foto i JPG, PNG eller WebP.");
          return;
        }
        let bytes = asset.base64;
        if (Platform.OS === "web") {
          const photo = document.createElement("img");
          photo.src = "data:" + mime + ";base64," + bytes;
          await photo.decode();
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 512;
          const side = Math.min(photo.naturalWidth, photo.naturalHeight);
          const ctx = canvas.getContext("2d");
          if (!ctx) throw Error();
          ctx.drawImage(
            photo,
            (photo.naturalWidth - side) / 2,
            (photo.naturalHeight - side) / 2,
            side,
            side,
            0,
            0,
            512,
            512,
          );
          value = canvas.toDataURL("image/jpeg", 0.82);
        } else value = "data:image/jpeg;base64," + bytes;
        if (value.length > 1500000) {
          tell("Fotoet er for stort. Prøv et mindre udsnit.");
          return;
        }
      }
      if (draft || (await commit(value))) set(value);
    } catch {
      tell("Kunne ikke åbne fotoet. Prøv igen, eller fortsæt uden foto.");
    } finally {
      wait(false);
    }
  }
  return { uri, error, busy, change, commit };
}
type Photo = ReturnType<typeof useDogPhoto>;
export function DogAvatar({ uri, size }: { uri: string | null; size: number }) {
  return (
    <Image
      source={uri ? { uri } : images.avatar}
      accessibilityLabel="Hvalpens foto"
      style={{ height: size, width: size, borderRadius: size / 2 }}
      resizeMode="cover"
    />
  );
}
export function PhotoField({ photo }: { photo: Photo }) {
  const label = photo.busy
    ? "Åbner foto …"
    : photo.uri
      ? "Skift foto"
      : "Vælg eget foto";
  return (
    <View style={{ alignItems: "center", width: "100%", gap: 4 }}>
      <Touch label={label} disabled={photo.busy} onPress={() => photo.change()}>
        <View style={{ alignItems: "center", gap: 10 }}>
          <View>
            <DogAvatar uri={photo.uri} size={112} />
            <View
              style={{
                position: "absolute",
                bottom: 0,
                right: 0,
                borderRadius: 18,
                width: 36,
                height: 36,
                borderColor: C.cream,
                borderWidth: 3,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: C.green,
              }}
            >
              <Icon name="plus" size={20} color={C.cream} />
            </View>
          </View>
          <Copy style={{ fontWeight: "600", color: C.green }}>{label}</Copy>
        </View>
      </Touch>
      {photo.uri && (
        <Touch
          label="Fjern foto"
          disabled={photo.busy}
          onPress={() => photo.change(true)}
        >
          <Copy style={{ paddingVertical: 9 }}>Fjern foto</Copy>
        </Touch>
      )}
      <Copy
        style={{
          maxWidth: 300,
          fontSize: 13,
          textAlign: "center",
          lineHeight: 18,
          color: photo.error ? C.error : C.muted,
        }}
      >
        {photo.error ||
          "Fotoet vises på profilen og i Rejse. Det gemmes kun på denne enhed."}
      </Copy>
    </View>
  );
}
