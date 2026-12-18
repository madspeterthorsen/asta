import { images } from "../astal/content";
import { AppText as Text } from "../astal/Typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import React, { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Linking,
  Platform,
  View,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import * as Crypto from "expo-crypto";
import { Button, C, Copy, Head, Eyebrow, Touch } from "../astal/ui";
import { initial } from "../astal/model";
import { BrandLoading } from "../../components/illustrations/BrandLoading";
import { Backdrop, Logo } from "../astal/visual";
import { Page, Field, ProfileWizard, ErrorLine } from "./Profile";
import {
  supabase,
  configuration,
  type Account,
  Reauthenticate,
} from "./supabase";
import {
  attachPending,
  callback,
  callbackCode,
  normalizeMail,
  readPending,
  type Pending,
} from "./registration";
import { errorText } from "./store";
const native = Platform.OS === "ios";
const config = configuration();
const prefix = "asta.auth." + (config?.url.split("/")[2] || "offline");
const pendingKey = prefix + ".onboarding";
const photoKey = "asta.v1.photo." + pendingKey;
const refreshKey = prefix + ".refresh";
const verifierKey = prefix + ".verifier";
const read = (key: string) =>
  native ? SecureStore.getItemAsync(key) : Promise.resolve(null);
async function keep(key: string, value: string | null) {
  if (!native) return;
  if (value)
    await SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  else await SecureStore.deleteItemAsync(key);
}
const api =
  config &&
  supabase({
    ...config,
    requireVerified: true,
    redirect: native ? callback : undefined,
    persist: (v) => keep(refreshKey, v),
  });
type Stage =
  "loading" | "welcome" | "profile" | "signup" | "sent" | "login" | "retry";
export function RegistrationGate({
  children,
}: {
  children: (a: Account, exit: () => void) => ReactNode;
}) {
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [stage, go] = useState<Stage>("loading"),
    [account, enter] = useState<Account | null>(null);
  const [pending, setPending] = useState<Pending | null>(null),
    [email, mail] = useState(""),
    [password, pass] = useState("");
  const [issue, warn] = useState(""),
    [busy, wait] = useState(false),
    [count, tick] = useState(0);
  const lock = useRef(false),
    alive = useRef(true);
  const retryAccount = useRef<Account | null>(null);
  async function run(task: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    warn("");
    try {
      await task();
    } catch (e) {
      if (alive.current) warn(errorText(e));
    } finally {
      lock.current = false;
      if (alive.current) wait(false);
    }
  }
  async function finish(a: Account, draft: Pending | null) {
    retryAccount.current = a;
    try {
      const result = await attachPending(a, draft);
      if (result === "created") {
        const image = await AsyncStorage.getItem(photoKey);
        if (image)
          await AsyncStorage.setItem("asta.v1.photo." + a.namespace, image);
      }
      if (result !== "unrelated") {
        await AsyncStorage.multiRemove([pendingKey, photoKey]);
        await keep(verifierKey, null);
        setPending(null);
      }
      if (alive.current) {
        retryAccount.current = null;
        pass("");
        enter(a);
      }
    } catch (e) {
      go("retry");
      throw e;
    }
  }
  async function boot(url: string | null) {
    if (!api) return;
    const draft = readPending(await AsyncStorage.getItem(pendingKey));
    if (!alive.current) return;
    setPending(draft);
    mail(draft?.email || "");
    const fallback = draft?.email ? "sent" : draft ? "signup" : "welcome";
    const code = callbackCode(url);
    if (code && draft?.email) {
      const verifier = await read(verifierKey);
      if (verifier) {
        let next: Account;
        try {
          next = await api.exchange(code, verifier);
        } catch {
          go("sent");
          warn(
            "Linket kan være brugt eller udløbet. Prøv at logge ind eller få en ny mail.",
          );
          return;
        }
        return finish(next, draft);
      }
    }
    const token = await read(refreshKey);
    if (token) {
      let restored: Account;
      try {
        restored = await api.resume(token);
      } catch (e) {
        if (e instanceof Reauthenticate) {
          await keep(refreshKey, null);
          go("login");
        } else go("retry");
        throw e;
      }
      return finish(restored, draft);
    }
    go(fallback);
  }
  useEffect(() => {
    alive.current = true;
    void run(async () => {
      try {
        await boot(native ? await Linking.getInitialURL() : null);
      } catch (e) {
        if (!(e instanceof Reauthenticate)) go("retry");
        throw e;
      }
    });
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    if (account || !native) return;
    const sub = Linking.addEventListener("url", ({ url }) => {
      if (callbackCode(url)) void run(() => boot(url));
    });
    return () => sub.remove();
  }, [account]);
  useEffect(() => {
    if (count > 0) {
      const t = setTimeout(() => tick(count - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [count]);
  function change(next: Stage) {
    pass("");
    warn("");
    go(next);
  }
  function logout() {
    void run(async () => {
      await keep(refreshKey, null);
      await keep(verifierKey, null);
      mail("");
      retryAccount.current = null;
      enter(null);
      change("welcome");
    });
  }
  if (!api)
    return (
      <Page>
        <Head>Forbindelsen mangler</Head>
        <Copy>
          Denne version er ikke tilsluttet Asta. Dine oplysninger er bevaret.
        </Copy>
      </Page>
    );
  if (account) return <>{children(account, logout)}</>;
  if (stage === "loading")
    return (
      <Page>
        <BrandLoading label="Finder din konto" />
      </Page>
    );
  if (stage === "retry")
    return (
      <Page>
        <Head>Vi mangler forbindelse</Head>
        <Copy>Dine svar er bevaret. Prøv igen, når der er net.</Copy>
        <ErrorLine message={issue} />
        <Button
          label="Prøv igen"
          disabled={busy}
          onPress={() =>
            void run(() =>
              retryAccount.current
                ? finish(retryAccount.current, pending)
                : boot(null),
            )
          }
        />
        <Button
          label="Tilbage til login"
          secondary
          disabled={busy}
          onPress={logout}
        />
      </Page>
    );
  if (stage === "welcome")
    return (
      <View style={{ flex: 1, backgroundColor: C.cream }}>
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "75%",
          }}
        >
          <Backdrop source={images.hero} />
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: top + 13,
            paddingBottom: Math.max(bottom, 15),
            paddingHorizontal: 26,
            width: "100%",
            maxWidth: 550,
            alignSelf: "center",
          }}
        >
          <View style={{ alignSelf: "center" }}>
            <Logo />
          </View>
          <View style={{ flex: 1, minHeight: height * 0.28 }} />
          <Head size={height > 790 ? 47 : 39}>
            En god start{"\n"}med din hvalp
          </Head>
          <Copy
            style={{
              fontSize: 17,
              lineHeight: 24,
              color: C.dark,
              marginTop: 14,
              marginBottom: 26,
            }}
          >
            Fortæl lidt om din hund. Opret derefter en konto og bekræft din mail
            for at gemme jeres træning.
          </Copy>
          <Button label="Kom i gang" onPress={() => change("profile")} />
          <Touch
            onPress={() => change("login")}
            style={{ alignSelf: "center", paddingVertical: 17 }}
          >
            <Text style={{ color: C.green, fontSize: 15, fontWeight: "600" }}>
              Jeg har allerede en konto
            </Text>
          </Touch>
        </ScrollView>
      </View>
    );
  if (stage === "profile")
    return (
      <ProfileWizard
        photoKey={pendingKey}
        profile={pending?.data.profile}
        finishLabel="Fortsæt til konto"
        error={issue}
        onCancel={() => change("welcome")}
        onSave={async (profile) => {
          const next = { data: initial(profile), email: "" };
          try {
            await AsyncStorage.setItem(pendingKey, JSON.stringify(next));
            setPending(next);
            change("signup");
            return true;
          } catch {
            warn("Kunne ikke gemme dine svar på telefonen. Prøv igen.");
            return false;
          }
        }}
      />
    );
  const signup = stage === "signup",
    sent = stage === "sent";
  async function submit() {
    if (!api) return;
    let challenge: string | undefined;
    if (signup) {
      if (!pending) throw Error("Udfyld først oplysninger om din hund.");
      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        password.length < 8
      )
        throw Error("Skriv en gyldig mail og en adgangskode på mindst 8 tegn.");
      if (native) {
        const verifier = Array.from(await Crypto.getRandomBytesAsync(32), (v) =>
          v.toString(16).padStart(2, "0"),
        ).join("");
        challenge = (
          await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            verifier,
            { encoding: Crypto.CryptoEncoding.BASE64 },
          )
        )
          .replace(/=/g, "")
          .replace(/\+/g, "-")
          .replace(/\//g, "_");
        await keep(verifierKey, verifier);
      }
    }
    const result = await api.authenticate(
      signup ? "signup" : "login",
      email,
      password,
      challenge,
    );
    pass("");
    if (result)
      return finish(
        result,
        signup && pending
          ? { ...pending, email: normalizeMail(email) }
          : pending,
      );
    if (!pending) return;
    const bound = { ...pending, email: normalizeMail(email) };
    await AsyncStorage.setItem(pendingKey, JSON.stringify(bound));
    setPending(bound);
    tick(60);
    go("sent");
  }
  return (
    <Page
      back={
        busy
          ? undefined
          : () => change(sent ? "signup" : signup ? "profile" : "welcome")
      }
    >
      <Eyebrow>
        {signup ? "Sidste skridt" : sent ? "Bekræft din konto" : "Din konto"}
      </Eyebrow>
      <Head size={34}>
        {signup
          ? "Opret din konto"
          : sent
            ? "Tjek din mail"
            : "Velkommen tilbage"}
      </Head>
      <Copy>
        {signup
          ? "Vi gemmer først oplysningerne om " +
            pending?.data.profile.name +
            " på din konto, når din mail er bekræftet."
          : sent
            ? "Åbn mailen til " +
              pending?.email +
              " og tryk på linket. Tjek også spam. Hvis appen ikke åbner automatisk, kan du logge ind her bagefter."
            : "Log ind med den mailadresse, du har bekræftet."}
      </Copy>
      {!sent && (
        <>
          <Field
            label="Mailadresse"
            value={email}
            onChange={mail}
            kind="email"
          />
          <Field
            label="Adgangskode"
            value={password}
            onChange={pass}
            kind={signup ? "signup" : "login"}
            hint={signup ? "Mindst 8 tegn" : undefined}
          />
        </>
      )}
      <ErrorLine message={issue} />
      <Button
        disabled={busy}
        label={
          busy
            ? "Et øjeblik …"
            : signup
              ? "Opret konto"
              : sent
                ? "Jeg har bekræftet min mail"
                : "Log ind"
        }
        onPress={() => (sent ? change("login") : void run(submit))}
      />
      {sent && (
        <Button
          secondary
          disabled={busy || count > 0}
          label={
            count
              ? "Send igen om " + count + " sek."
              : "Send ny bekræftelsesmail"
          }
          onPress={() =>
            void run(async () => {
              await api.resend(pending!.email);
              tick(60);
            })
          }
        />
      )}
      {signup && (
        <Button
          secondary
          disabled={busy}
          label="Jeg har allerede en konto"
          onPress={() => change("login")}
        />
      )}
      {stage === "login" && pending?.email && (
        <Button
          secondary
          disabled={busy}
          label="Tilbage til bekræftelse"
          onPress={() => change("sent")}
        />
      )}
    </Page>
  );
}
