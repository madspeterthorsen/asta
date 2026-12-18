import { betaStore, beta, betaDog } from "./beta";
import { resetBetaPhoto } from "./DogPhoto";
import { RegistrationGate } from "./RegistrationGate";
import { Family } from "./Family";
import { updateWidgets } from "../widgets/update";
import { Backdrop, Logo } from "../astal/visual";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollView, useWindowDimensions } from "react-native";
import React, {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState, Modal, View, Platform } from "react-native";
import { BrandLoading } from "../../components/illustrations/BrandLoading";
import { Button, C, Copy, Eyebrow, Head, Touch, S } from "../astal/ui";
import { AppText as Text } from "../astal/Typography";
import WelcomeFilm from "./WelcomeFilm";
import { useAppForeground, useReducedMotion } from "../../components/motion";
import { initial, type Data, type Profile } from "../astal/model";
import { configuration, supabase, type Account } from "./supabase";
import { PuppyStore, errorText, guestOptions } from "./store";
import { ErrorLine, Field, Page, ProfileWizard } from "./Profile";

export type ActiveDog = {
  photoKey: string;
  store: PuppyStore;
  data: Data;
  error: string;
  panel: ReactNode;
  status: ReactNode;
};
function WelcomeBackdrop() {
  const reduced = useReducedMotion();
  const active = useAppForeground();
  return (
    <Backdrop source={require("../../../assets/brand/asta-start.jpg")}>
      {active && !reduced && (
        <View
          style={{ position: "absolute", inset: 0 }}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <WelcomeFilm
            dom={{
              style: { flex: 1, backgroundColor: "transparent" },
              allowsInlineMediaPlayback: true,
              mediaPlaybackRequiresUserAction: false,
              scrollEnabled: false,
              contentInsetAdjustmentBehavior: "never",
            }}
          />
        </View>
      )}
    </Backdrop>
  );
}

const config = configuration();
function Login({
  onLogin,
  back,
}: {
  onLogin: (account: Account) => void;
  back: () => void;
}) {
  const [mode, choose] = useState<"login" | "signup">("login");
  const [email, mail] = useState(""),
    [password, pass] = useState("");
  const [issue, warn] = useState(""),
    [sent, confirm] = useState(false),
    [busy, wait] = useState(false);
  const locked = useRef(false);
  const create = mode === "signup";
  const submit = async () => {
    if (locked.current || !config) return;
    locked.current = true;
    wait(true);
    warn("");
    confirm(false);
    try {
      const account = await supabase(config).authenticate(
        mode,
        email,
        password,
      );
      pass("");
      if (account) onLogin(account);
      else {
        choose("login");
        confirm(true);
      }
    } catch (e) {
      warn(errorText(e));
    } finally {
      wait(false);
      locked.current = false;
    }
  };
  return (
    <Page back={busy ? undefined : back}>
      <Eyebrow>Din konto</Eyebrow>
      <Head size={36}>{create ? "Opret en konto" : "Log ind i Asta"}</Head>
      <Copy>
        Med en konto kan du tage hundens profil og træning med over på en anden
        telefon.
      </Copy>
      {!config ? (
        <>
          <Copy>
            Forbindelsen til Supabase er ikke sat op i denne version. Du kan
            stadig gemme en profil og træne på telefonen.
          </Copy>
          <Button label="Tilbage til telefonen" onPress={back} />
        </>
      ) : (
        <>
          {sent && (
            <Copy style={{ backgroundColor: C.sage, padding: 16 }}>
              Tjek din indbakke. Åbn linket på den computer, der kører Asta i
              browseren. Log derefter ind her.
            </Copy>
          )}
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
            kind={mode}
            hint={create ? "Mindst 8 tegn" : undefined}
          />
          <ErrorLine message={issue} />
          <Button
            label={busy ? "Et øjeblik …" : create ? "Opret konto" : "Log ind"}
            disabled={busy}
            onPress={submit}
          />
          <Button
            label={create ? "Jeg har en konto" : "Opret en ny konto"}
            secondary
            disabled={busy}
            onPress={() => {
              choose(create ? "login" : "signup");
              pass("");
              warn("");
              confirm(false);
            }}
          />
        </>
      )}
    </Page>
  );
}
function Choice({
  family,
  options,
  select,
  back,
  account,
}: {
  options: Data[];
  family?: ReactNode;
  select: (d: Data | null) => void;
  back: () => void;
  account: boolean;
}) {
  return (
    <Page back={back}>
      <Eyebrow>På telefonen</Eyebrow>
      <Head size={34}>
        {account ? "Skal din hund med over?" : "Hvilken profil er din?"}
      </Head>
      <Copy>
        {account
          ? "Kontoen er tom. Hvis du vælger en profil, kopierer vi oplysninger, træning, gemte råd og dagbog til din konto. Originalen bliver på telefonen."
          : "Jeg fandt flere lokale profiler. Vælg den, du vil bruge. Vi lægger dem aldrig sammen."}
      </Copy>
      {family}
      {options.map((d, i) => (
        <View key={i} style={{ gap: 10 }}>
          <Copy>
            {d.previous ? "Tidligere onboarding" : "Lokal profil"} ·{" "}
            {d.completed.length} træninger
          </Copy>
          <Button label={"Brug " + d.profile.name} onPress={() => select(d)} />
        </View>
      ))}
      {account && (
        <Button
          secondary
          label="Opret en ny hund"
          onPress={() => select(null)}
        />
      )}
    </Page>
  );
}
function Conflict({
  store,
  logOut,
}: {
  store: PuppyStore;
  logOut: () => void;
}) {
  const { current, conflict, localError } = useSyncExternalStore(
    store.subscribe,
    store.snapshot,
  );
  const [confirm, set] = useState<"local" | "remote" | null>(null);
  if (!current || !conflict) return null;
  return (
    <Page>
      <Eyebrow>To versioner</Eyebrow>
      <Head size={33}>Hvad vil du beholde?</Head>
      <Copy>
        Din telefon og din konto har forskellige ændringer. Vi har ikke
        overskrevet noget. Der gemmes en lokal reservekopi, inden du vælger.
      </Copy>
      {(
        [
          ["local", "Telefonen", current],
          ["remote", "Kontoen", conflict],
        ] as const
      ).map(([v, name, r]) => (
        <View key={v} style={{ gap: 10 }}>
          <Head size={22}>
            {name} · {r.data.profile.name}
          </Head>
          <Copy>
            {r.data.completed.length} træninger · {r.data.saved.length} gemte
            råd · {r.data.profile.breed || "Race ikke angivet"}
          </Copy>
          {(v === "remote" || current.id === conflict.id) && (
            <Button
              secondary={confirm !== v}
              label={
                confirm === v
                  ? "Bekræft valg af " + name.toLowerCase()
                  : "Behold versionen fra " + name.toLowerCase()
              }
              onPress={() => (confirm === v ? void store.resolve(v) : set(v))}
            />
          )}
        </View>
      ))}
      <ErrorLine message={localError} />
      <Button label="Log ud uden at vælge" secondary onPress={logOut} />
    </Page>
  );
}
type GateProps = { children: (dog: ActiveDog) => ReactNode };
export function AccountGate({ children }: GateProps) {
  const [session, restart] = useState(0);
  if (beta)
    return (
      <ProfileGate key={session} exitBeta={() => restart((n) => n + 1)}>
        {children}
      </ProfileGate>
    );
  const preview = __DEV__ && !!process.env.EXPO_PUBLIC_ASTA_PREVIEW;
  if (!preview && (Platform.OS === "ios" || config))
    return (
      <RegistrationGate>
        {(a, exit) => (
          <ProfileGate key={a.namespace} initialAccount={a} exit={exit}>
            {children}
          </ProfileGate>
        )}
      </RegistrationGate>
    );
  return <ProfileGate>{children}</ProfileGate>;
}
function ProfileGate({
  children,
  initialAccount,
  exitBeta,
  exit,
}: GateProps & {
  exitBeta?: () => void;
  initialAccount?: Account;
  exit?: () => void;
}) {
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // Keep local onboarding trials separate from a real guest profile in development.
  const trial = exitBeta
    ? "asta-beta"
    : __DEV__
      ? process.env.EXPO_PUBLIC_ASTA_PREVIEW
      : undefined;
  const [device] = useState(() =>
    beta
      ? {
          async getItem(_key: string) {
            return null;
          },
          async setItem(_key: string, _value: string) {},
        }
      : trial
        ? {
            getItem: (key: string) => AsyncStorage.getItem(trial + ":" + key),
            setItem: (key: string, value: string) =>
              AsyncStorage.setItem(trial + ":" + key, value),
          }
        : AsyncStorage,
  );
  const [store, setStore] = useState(() =>
    exitBeta ? betaStore() : new PuppyStore(device, initialAccount ?? null),
  );
  const state = useSyncExternalStore(store.subscribe, store.snapshot);
  const account = store.account;
  const [available, enable] = useState("");
  useEffect(() => {
    let live = true;
    if (account?.family)
      void account
        .family("list", {})
        .then(() => {
          if (live) enable(account.namespace);
        })
        .catch(() => {});
    return () => {
      live = false;
    };
  }, [account]);
  const family =
    account && available === account.namespace ? (
      <Family key={account.namespace} account={account} />
    ) : null;
  useEffect(() => {
    if (!exitBeta && state.ready) updateWidgets(state.current?.data ?? null);
  }, [state.ready, state.current?.data]);
  const [login, toggle] = useState(false),
    [creating, start] = useState(false);
  const [choices, setChoices] = useState<Data[] | null>(null);
  const [importError, setImportError] = useState("");
  const [selected, select] = useState<Data | null>(null);
  const [retry, bump] = useState(0);
  const [welcome, showWelcome] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (beta) resetBetaPhoto();
      try {
        await store.open();
        if (!alive || store.snapshot().current) return;
        const options = exitBeta ? [] : await guestOptions(device);
        if (!alive) return;
        setChoices(options);
        if (!store.account && options.length === 1 && !welcome) {
          select(options[0]);
          start(true);
        }
      } catch {
        if (alive)
          setImportError(
            "Den gamle profil kunne ikke åbnes. Den er bevaret på telefonen.",
          );
      }
    };
    void load();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active" && store.snapshot().ready) void store.sync();
    });
    const timer = setInterval(() => {
      const s = store.snapshot();
      if (s.ready && s.current?.dirty && !s.syncing) void store.sync();
    }, 45000);
    return () => {
      alive = false;
      sub.remove();
      clearInterval(timer);
    };
  }, [store, retry]);
  const switchAccount = (next: Account | null) => {
    store.close();
    setChoices(null);
    setImportError("");
    start(false);
    select(null);
    toggle(false);
    showWelcome(!next);
    setStore(new PuppyStore(next ? AsyncStorage : device, next));
  };
  const signOut = () => {
    if (exit) {
      store.close();
      updateWidgets(null);
      exit();
    } else switchAccount(null);
    void account?.signOut().catch(() => {
      /* Login credentials are never written to disk. */
    });
  };
  const refresh = () => {
    setImportError("");
    bump((r) => r + 1);
  };
  const loginModal = (
    <Modal
      visible={login}
      animationType="slide"
      onRequestClose={() => toggle(false)}
    >
      {login && <Login onLogin={switchAccount} back={() => toggle(false)} />}
    </Modal>
  );
  const begin = () => {
    start(true);
    showWelcome(false);
  };
  const blocked = state.localError || state.cloudError || importError;
  if ((!state.ready || (!state.current && !choices)) && blocked)
    return (
      <Page>
        <Head>Vi kunne ikke åbne din profil</Head>
        <ErrorLine message={blocked} />
        <Button label="Prøv igen" onPress={refresh} />
        {!!account && <Button label="Log ud" secondary onPress={signOut} />}
      </Page>
    );
  if (!state.ready || (!state.current && !choices))
    return (
      <Page>
        <BrandLoading label="Finder din profil" />
      </Page>
    );
  if (state.conflict) return <Conflict store={store} logOut={signOut} />;
  if (
    !account &&
    ((!state.current && !creating && choices?.length === 0) || welcome)
  )
    return (
      <View style={{ flex: 1, backgroundColor: C.cream }}>
        {!exitBeta && loginModal}
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "75%",
          }}
        >
          <WelcomeBackdrop />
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
            Få en plan, der passer til din hvalp, med korte øvelser og hjælp til
            hverdagen.
          </Copy>
          <Button
            label={
              state.current || choices?.length
                ? "Fortsæt på telefonen"
                : "Kom i gang"
            }
            onPress={() => {
              showWelcome(false);
              if (!state.current && !choices?.length) begin();
            }}
          />
          <Touch
            onPress={() =>
              exitBeta ? void store.create(betaDog()) : toggle(true)
            }
            style={{ alignSelf: "center", paddingVertical: 17 }}
          >
            <Text style={{ color: C.green, fontSize: 15, fontWeight: "600" }}>
              {beta
                ? "Direkte til forsiden (TESTVERSION)"
                : "Log ind eller opret konto"}
            </Text>
          </Touch>
        </ScrollView>
      </View>
    );
  if (!state.current) {
    if (!creating && (choices?.length || family))
      return (
        <Choice
          family={family}
          options={choices ?? []}
          account={!!account}
          back={() => (account ? signOut() : showWelcome(true))}
          select={(d) => {
            select(d);
            begin();
          }}
        />
      );
    const save = (profile: Profile) => {
      const data = selected ? { ...selected, profile } : initial(profile);
      return store.create(data);
    };
    return (
      <ProfileWizard
        photoKey={exitBeta ? "beta" : account?.namespace || trial || "guest"}
        key={account?.userId || "local"}
        profile={selected?.profile}
        error={state.localError}
        onCancel={() => {
          start(false);
          select(null);
          if (!choices?.length) {
            if (account) signOut();
            else showWelcome(true);
          }
        }}
        onSave={save}
      />
    );
  }
  const syncLabel = state.syncing
    ? "Synkroniserer …"
    : state.cloudError || state.current.dirty
      ? state.current.dirty
        ? "Gemt på telefonen. Afventer synkronisering."
        : "Kunne ikke hente nye ændringer."
      : "Din profil og træning er synkroniseret.";
  const panel = exitBeta ? (
    <View style={{ gap: 14, marginVertical: 28 }}>
      <Head size={26}>Testversion</Head>
      <Copy>
        Du tester uden konto. Profilen og træningen nulstilles, når du starter
        forfra.
      </Copy>
      <Button secondary label="Tilbage til teststart" onPress={exitBeta} />
    </View>
  ) : (
    <View style={{ gap: 14, marginVertical: 28 }}>
      <Head size={26}>{account ? "Din konto" : "Gem på din konto"}</Head>
      {account ? (
        <>
          <Copy>{account.email}</Copy>
          {family}
          <Copy>{syncLabel}</Copy>
          <ErrorLine message={state.cloudError} />
          {!state.expired && (
            <Button
              secondary
              label="Synkroniser nu"
              disabled={state.syncing}
              onPress={() => void store.sync()}
            />
          )}
          {state.current.dirty && (
            <Copy>
              Hvis du logger ud, bliver ændringerne på denne telefon, indtil du
              logger ind igen.
            </Copy>
          )}
          <Button secondary label="Log ud" onPress={signOut} />
        </>
      ) : (
        <>
          <Copy>
            Din profil og træning ligger kun på denne telefon. Med en konto kan
            du også hente dem på en anden enhed.
          </Copy>
          <Button
            label="Log ind eller opret konto"
            onPress={() => toggle(true)}
          />
        </>
      )}
    </View>
  );
  const status =
    account && state.cloudError ? (
      <Touch
        onPress={() => {
          if (state.expired) exit ? signOut() : toggle(true);
          else void store.sync();
        }}
        style={{ padding: 14, backgroundColor: C.sage }}
      >
        <Text style={S.link}>
          {state.expired ? "Log ind igen" : syncLabel + " Prøv igen"}
        </Text>
      </Touch>
    ) : null;
  return (
    <React.Fragment key={account?.namespace || "guest"}>
      {!exitBeta && loginModal}
      {children({
        photoKey: exitBeta ? "beta" : account?.namespace || trial || "guest",
        data: state.current.data,
        store,
        error: state.localError,
        panel,
        status: exitBeta ? null : status,
      })}
    </React.Fragment>
  );
}
