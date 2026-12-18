import React, { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppText as Text } from "../astal/Typography";
import { C, Copy, Head, Icon, S, Touch } from "../astal/ui";

// Dansk Hunderegister, nyregistreringer 2025, efterfulgt af flere almindelige valg.
const popular = [
  "Labrador retriever",
  "Bichon havanais",
  "Golden retriever",
  "Cocker spaniel",
  "Puddelblanding",
  "Blanding",
  "Malteser",
  "Shih tzu",
  "Fransk bulldog",
  "Dansk-svensk gårdhund",
];
const other = [
  "Australian shepherd",
  "Beagle",
  "Berner sennenhund",
  "Bichon frisé",
  "Border collie",
  "Boxer",
  "Cavalier king charles spaniel",
  "Cavapoo",
  "Chihuahua",
  "Cockapoo",
  "Coton de tuléar",
  "Dværgschnauzer",
  "Engelsk springer spaniel",
  "Finsk lapphund",
  "Goldendoodle",
  "Gravhund",
  "Jack russell terrier",
  "Labradoodle",
  "Lagotto romagnolo",
  "Maltipoo",
  "Pomeranian",
  "Puddel",
  "Samojedhund",
  "Schæferhund",
  "Shetland sheepdog",
  "Sibirisk husky",
  "Staffordshire bull terrier",
  "Welsh corgi",
  "West highland white terrier",
  "Yorkshire terrier",
];
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f -]/g, "");
export function BreedPicker({
  value,
  choose,
}: {
  value: string;
  choose: (breed: string) => void;
}) {
  const [open, show] = useState(false),
    [search, setSearch] = useState("");
  const inset = useSafeAreaInsets();
  const query = search.trim().replace(/\s+/g, " ");
  const list = [...popular, ...other].filter(
    (b) =>
      norm(b).includes(norm(query)) ||
      (b === "Puddelblanding" && "doodle".includes(norm(query))),
  );
  const pick = (breed: string) => {
    Keyboard.dismiss();
    choose(breed);
    show(false);
  };
  const match = list.find((b) => norm(b) === norm(query));
  return (
    <View style={{ gap: 7 }}>
      <Text style={{ fontWeight: "600", fontSize: 14 }}>
        Race eller blanding (valgfrit)
      </Text>
      <Touch
        label="Vælg race eller blanding"
        onPress={() => {
          Keyboard.dismiss();
          setSearch("");
          show(true);
        }}
      >
        <View style={[S.input, S.row]}>
          <Text
            style={{ fontSize: 16, color: value ? C.dark : C.muted, flex: 1 }}
          >
            {value || "Vælg eller skriv race"}
          </Text>
          <View style={{ transform: [{ rotate: "90deg" }] }}>
            <Icon name="chevron" size={18} />
          </View>
        </View>
      </Touch>
      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => show(false)}
      >
        <KeyboardAvoidingView
          style={{
            flex: 1,
            justifyContent: "flex-end",
            backgroundColor: "#06130e91",
            paddingTop: inset.top + 22,
          }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable
            style={{ flex: 1, minHeight: 15 }}
            accessibilityLabel="Annuller"
            onPress={() => show(false)}
          />
          <View
            accessibilityViewIsModal
            style={{
              height: "87%",
              maxWidth: 620,
              alignSelf: "center",
              width: "100%",
              backgroundColor: C.cream,
              borderTopLeftRadius: 30,
              borderTopRightRadius: 30,
              paddingHorizontal: 22,
              paddingBottom: Math.max(inset.bottom, 12),
            }}
          >
            <View
              style={{
                width: 40,
                height: 4,
                alignSelf: "center",
                marginTop: 10,
                backgroundColor: C.line,
                borderRadius: 4,
              }}
            />
            <View style={[S.row, { paddingVertical: 12 }]}>
              <Head size={28} style={{ flex: 1 }}>
                Race eller blanding
              </Head>
              <Touch
                onPress={() => show(false)}
                label="Luk raceliste"
                style={{ padding: 10 }}
              >
                <Icon name="close" />
              </Touch>
            </View>
            <View
              style={[
                S.row,
                {
                  borderRadius: 18,
                  backgroundColor: C.sage,
                  paddingHorizontal: 14,
                },
              ]}
            >
              <Icon name="search" size={19} />
              <TextInput
                placeholder="Søg eller skriv din egen race"
                accessibilityLabel="Søg eller skriv din egen race"
                placeholderTextColor={C.muted}
                maxLength={70}
                value={search}
                onChangeText={setSearch}
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={() => {
                  if (query) pick(match || query);
                }}
                style={{
                  flex: 1,
                  color: C.dark,
                  minHeight: 52,
                  fontSize: 16,
                  fontFamily: "ASTA-Body",
                }}
              />
              {search.length > 0 && (
                <Touch label="Ryd søgning" onPress={() => setSearch("")}>
                  <Icon name="close" size={19} />
                </Touch>
              )}
            </View>
            <ScrollView
              key={query}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
            >
              {query && !match && (
                <Touch label={"Brug " + query} onPress={() => pick(query)}>
                  <View style={[S.row, { paddingVertical: 17 }]}>
                    <Icon name="plus" size={21} />
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "600",
                        color: C.green,
                        flex: 1,
                      }}
                    >
                      Brug “{query}”
                    </Text>
                  </View>
                </Touch>
              )}
              {list.map((breed, i) => (
                <View key={breed}>
                  {(!i || (!query && i === popular.length)) && (
                    <Copy
                      style={{ fontSize: 13, marginTop: 18, marginBottom: 4 }}
                    >
                      {query
                        ? "Forslag"
                        : i
                          ? "Flere racer og blandinger"
                          : "Populære i Danmark"}
                    </Copy>
                  )}
                  <Touch
                    label={breed}
                    onPress={() => pick(breed)}
                    selected={breed === value}
                  >
                    <View
                      style={[
                        S.row,
                        {
                          minHeight: 50,
                          borderBottomWidth: 1,
                          borderColor: C.line,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 16,
                          flex: 1,
                          color: value === breed ? C.green : C.dark,
                        }}
                      >
                        {breed}
                      </Text>
                      {breed === value && <Icon name="check" size={20} />}
                    </View>
                  </Touch>
                </View>
              ))}
            </ScrollView>
            <Touch onPress={() => pick("")} style={{ paddingVertical: 14 }}>
              <Text
                style={{
                  color: C.green,
                  fontWeight: "600",
                  textAlign: "center",
                }}
              >
                {value ? "Fjern valg" : "Spring over"}
              </Text>
            </Touch>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
