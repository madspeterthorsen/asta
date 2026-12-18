import { firstFocus, changeAgeMode, type AgeMode } from "./profileChoices";
import React, { useState, type ReactNode } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, C, Copy, Eyebrow, Head, Icon, S, Touch } from "../astal/ui";
import { AppText as Text } from "../astal/Typography";
import { BreedPicker } from "./BreedPicker";
import { PhotoField, useDogPhoto } from "./DogPhoto";
import {
  starterProfile,
  dailyGoal,
  focusIds,
  goalLabel,
  INFO,
  profileIssue,
  puppyAge,
  startingPlan,
  today,
  type Profile,
} from "../astal/model";
import { localDate, parseDate } from "../../domain/rules";
import type { Household } from "../../domain/models";

export const homes: Record<Household, string> = {
  children: "Børn",
  dogs: "Andre hunde",
  cats: "Katte",
  no_garden: "Ingen have",
};
export function Page({
  back,
  children,
  footer,
  progress,
  total = 4,
}: {
  back?: () => void;
  children: ReactNode;
  footer?: ReactNode;
  progress?: number;
  total?: number;
}) {
  const inset = useSafeAreaInsets();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: C.cream,
        paddingTop: inset.top,
        paddingBottom: inset.bottom,
        paddingLeft: inset.left,
        paddingRight: inset.right,
      }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View
          style={{ flex: 1, width: "100%", maxWidth: 580, alignSelf: "center" }}
        >
          <View
            style={{
              height: 66,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Image
              source={require("../../../assets/brand/asta-logo-hvid.png")}
              accessibilityLabel="Asta"
              resizeMode="contain"
              style={{ width: 78, height: 40 }}
            />
            {back && (
              <Touch
                label="Tilbage"
                onPress={back}
                style={{
                  position: "absolute",
                  left: 12,
                  padding: 12,
                  minHeight: 44,
                }}
              >
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
                >
                  <Icon name="back" size={17} />
                  <Text style={S.link}>Tilbage</Text>
                </View>
              </Touch>
            )}
          </View>
          {!!progress && (
            <View
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: total, now: progress }}
              style={{
                height: 3,
                marginHorizontal: 24,
                backgroundColor: C.line,
              }}
            >
              <View
                style={{
                  height: 3,
                  width: ((progress / total) * 100 + "%") as `${number}%`,
                  backgroundColor: C.green,
                }}
              />
            </View>
          )}
          <ScrollView
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            contentContainerStyle={{
              flexGrow: 1,
              paddingHorizontal: 24,
              paddingVertical: 22,
              gap: 16,
            }}
          >
            {children}
          </ScrollView>
          {footer && (
            <View
              style={{
                paddingHorizontal: 24,
                paddingTop: 10,
                paddingBottom: 16,
                backgroundColor: C.cream,
              }}
            >
              {footer}
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
export function Field({
  value,
  onChange,
  label,
  hint,
  kind,
  optional = false,
}: {
  value: string;
  onChange: (s: string) => void;
  label: string;
  hint?: string;
  kind?: "weight" | "email" | "login" | "signup";
  optional?: boolean;
}) {
  const pw = kind === "login" || kind === "signup";
  return (
    <View style={{ gap: 7 }}>
      <Text style={{ fontWeight: "600", color: C.dark, fontSize: 14 }}>
        {label}
        {optional ? " (valgfrit)" : ""}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        autoCapitalize={kind ? "none" : "sentences"}
        secureTextEntry={pw}
        autoComplete={
          pw
            ? kind === "signup"
              ? "new-password"
              : "current-password"
            : kind === "email"
              ? "email"
              : "off"
        }
        autoCorrect={false}
        keyboardType={
          kind === "email"
            ? "email-address"
            : kind === "weight"
              ? "decimal-pad"
              : "default"
        }
        accessibilityLabel={label}
        maxLength={kind === "email" || pw ? 254 : 100}
        placeholder={hint}
        placeholderTextColor={C.muted}
        style={[
          S.input,
          { borderRadius: 10, minHeight: 54, fontFamily: "ASTA-Body" },
        ]}
      />
    </View>
  );
}
export function ErrorLine({ message }: { message: string }) {
  return message ? (
    <Text
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{ fontSize: 15, lineHeight: 21, color: C.error }}
    >
      {message}
    </Text>
  ) : null;
}
function Choices({
  title,
  icons,
  prefix = "",
  options,
  selected,
  onPick,
}: {
  title: string;
  icons?: Record<string, string>;
  prefix?: string;
  options: string[];
  selected: string[];
  onPick: (s: string) => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const compact = width / fontScale < 370;
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ fontSize: 15, fontWeight: "600", color: C.dark }}>
        {title}
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 9 }}>
        {options.map((t) => {
          const on = selected.includes(t);
          return (
            <Touch
              selected={on}
              label={prefix + t}
              key={t}
              onPress={() => onPick(t)}
              style={{
                paddingVertical: 12,
                paddingHorizontal: icons ? 12 : 15,
                justifyContent: "center",
                width: icons ? (compact ? "100%" : "48%") : undefined,
                maxWidth: "100%",
                flexGrow: icons ? 1 : 0,
                minHeight: 44,
                borderRadius: 24,
                borderWidth: 1,
                borderColor: on ? C.green : C.line,
                backgroundColor: on ? C.green : C.paper,
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                {icons?.[t] && (
                  <Icon
                    name={icons[t]}
                    size={18}
                    color={on ? C.paper : C.green}
                  />
                )}
                <Text
                  style={{
                    fontSize: 14,
                    flexShrink: 1,
                    fontWeight: "600",
                    color: on ? C.paper : C.green,
                  }}
                >
                  {t}
                </Text>
              </View>
            </Touch>
          );
        })}
      </View>
    </View>
  );
}
const monthNames = [
  "Januar",
  "Februar",
  "Marts",
  "April",
  "Maj",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "December",
];
function Calendar({
  value,
  onSelect,
  initialMonth,
  future = false,
  min = "",
}: {
  value: string;
  onSelect: (s: string) => void;
  initialMonth: string;
  future?: boolean;
  min?: string;
}) {
  const start = parseDate(value) || parseDate(initialMonth) || new Date();
  const [focus, setFocus] = useState(
    new Date(start.getFullYear(), start.getMonth(), 1),
  );
  const year = focus.getFullYear(),
    month = focus.getMonth(),
    first = (focus.getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const now = today();
  const { width, fontScale } = useWindowDimensions();
  const narrow = width / fontScale < 380;
  const step = (by: number) => setFocus(new Date(year, month + by, 1));
  const nav = (by: number, label: string, char: string) => (
    <Touch
      label={label}
      disabled={
        !future && by > 0 && localDate(new Date(year, month + by, 1)) > now
      }
      onPress={() => step(by)}
      style={{
        minWidth: 44,
        minHeight: 44,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text style={{ color: C.green, fontSize: 24 }}>{char}</Text>
    </Touch>
  );
  return (
    <View style={{ backgroundColor: C.paper, padding: 9, borderRadius: 18 }}>
      {narrow && (
        <Text
          accessibilityLiveRegion="polite"
          style={{
            fontWeight: "600",
            color: C.dark,
            fontSize: 16,
            textAlign: "center",
          }}
        >
          {monthNames[month]} {year}
        </Text>
      )}
      <View style={[S.row, { gap: 0 }]}>
        {nav(-12, "Forrige år", "«")}
        {nav(-1, "Forrige måned", "‹")}
        {!narrow && (
          <Text
            accessibilityLiveRegion="polite"
            style={{
              fontWeight: "600",
              color: C.dark,
              fontSize: 16,
              textAlign: "center",
              flexShrink: 1,
            }}
          >
            {monthNames[month]} {year}
          </Text>
        )}
        {nav(1, "Næste måned", "›")}
        {nav(12, "Næste år", "»")}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {["M", "T", "O", "T", "F", "L", "S"].map((x, i) => (
          <Text
            key={i}
            style={{
              width: "14.285%",
              fontSize: 12,
              color: C.muted,
              textAlign: "center",
              lineHeight: 28,
            }}
          >
            {x}
          </Text>
        ))}
        {Array.from({ length: first + count }, (_, i) => {
          const num = i - first + 1;
          if (num < 1) return <View key={i} style={{ width: "14.285%" }} />;
          const date = localDate(new Date(year, month, num)),
            on = date === value;
          const disabled = (!future && date > now) || date < min;
          return (
            <Touch
              key={date}
              label={date}
              selected={on}
              disabled={disabled}
              onPress={() => onSelect(date)}
              style={{
                width: "14.285%",
                height: 44,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: on ? C.green : "transparent",
                borderRadius: 24,
              }}
            >
              <Text style={{ fontSize: 16, color: on ? C.paper : C.dark }}>
                {num}
              </Text>
            </Touch>
          );
        })}
      </View>
    </View>
  );
}
const addOrRemove = <T,>(set: T[], v: T) =>
  set.includes(v) ? set.filter((x) => x !== v) : [...set, v];
const formatted = (date: string) => date.split("-").reverse().join(".");
const focusIcons: Record<string, string> = {
  Renlighed: "water",
  Hvalpebid: "heart",
  Kontakt: "eye",
  Indkald: "eye",
  "Alene hjemme": "home",
  Gåture: "paw",
  Ro: "moon",
  Socialisering: "friends",
  Mad: "food",
};
const focusOptions = [
  "Renlighed",
  "Hvalpebid",
  "Kontakt",
  "Indkald",
  "Alene hjemme",
  "Gåture",
  "Ro",
  "Socialisering",
  "Mad",
];
export function ProfileWizard({
  finishLabel,
  photoKey = "guest",
  profile,
  editing = false,
  onSave,
  onCancel,
  error = "",
}: {
  finishLabel?: string;
  photoKey?: string;
  profile?: Profile;
  editing?: boolean;
  onSave: (p: Profile) => Promise<boolean>;
  onCancel: () => void;
  error?: string;
}) {
  const photo = useDogPhoto(photoKey, true, !!finishLabel && !!profile);
  const pages = editing ? 4 : 3;
  const [p, set] = useState(profile ?? starterProfile());
  const [page, go] = useState(0);
  const [more, setMore] = useState(false);
  const [estimate, write] = useState(p.estimatedMonths?.toString() ?? "");
  const [ageMode, choose] = useState<AgeMode>(
    p.birth
      ? "Dato"
      : p.estimatedMonths !== null
        ? "Cirka"
        : profile
          ? "Ved ikke"
          : "Dato",
  );
  const [issue, warn] = useState("");
  const [busy, wait] = useState(false);
  const patch = (fields: Partial<Profile>) => {
    set((s) => ({ ...s, ...fields }));
    warn("");
  };
  const selectedFocus = Array.from(
    new Set(p.topics.filter((t) => focusOptions.includes(t))),
  );
  const name = p.name.trim() || "din hvalp";
  const timing = puppyAge(p);
  const arrival = p.home ? p.arrival : p.expectedArrival;
  const back = () => {
    warn("");
    if (page > 0) go(page - 1);
    else onCancel();
  };
  const next = async () => {
    if (busy) return;
    if (!p.name.trim()) {
      warn("Skriv hundens navn, så vi kan bruge det i jeres øvelser.");
      return;
    }
    if (page === 1) {
      if (
        ageMode === "Cirka" &&
        (!estimate ||
          !/^\d+([,.]\d+)?$/.test(estimate) ||
          Number(estimate.replace(",", ".")) > 360)
      ) {
        warn("Skriv alderen i måneder eller vælg Ved ikke.");
        return;
      }
      if (ageMode === "Dato" && !p.birth) {
        warn("Vælg en dato, eller vælg Ved ikke.");
        return;
      }
    }
    if (
      page === 2 &&
      ((p.arrival && p.arrival < p.birth) ||
        (p.expectedArrival && p.expectedArrival < p.birth && !p.home))
    ) {
      warn("Vælg en hjemkomst efter fødslen.");
      return;
    }
    warn("");
    if (page + 1 < pages) {
      go(page + 1);
      return;
    }
    const msg = profileIssue(p);
    if (msg) {
      if (p.weight) setMore(true);
      warn(msg);
      return;
    }
    wait(true);
    try {
      if (!editing && !(await photo.commit())) {
        warn("Fotoet kunne ikke gemmes. Gå tilbage og vælg et mindre billede.");
        return;
      }
      await onSave({
        ...p,
        name,
        owner: p.owner.trim(),
        breed: p.breed.trim(),
        weight: p.weight.trim(),
      });
    } finally {
      wait(false);
    }
  };
  const birthFocus = new Date();
  birthFocus.setDate(birthFocus.getDate() - 70);
  return (
    <Page
      key={page}
      back={busy ? undefined : back}
      progress={page + 1}
      total={pages}
      footer={
        <View style={{ gap: 14 }}>
          <ErrorLine message={issue || error} />
          <Button
            label={
              busy
                ? "Gemmer …"
                : [
                    "Vælg alder",
                    "Vælg hjemkomst",
                    editing ? "Vælg fokus" : (finishLabel ?? "Gå til forsiden"),
                    "Gem profil",
                  ][page]
            }
            onPress={next}
            disabled={busy || photo.busy}
          />
        </View>
      }
    >
      <Eyebrow>
        {["Lidt om jer", "Alder", "Hjemkomst", "Hverdagen"][page]} · {page + 1}{" "}
        af {pages}
      </Eyebrow>
      {page === 0 ? (
        <>
          <Head size={34}>Hvad hedder din hvalp?</Head>
          {!editing && <PhotoField photo={photo} />}
          <Field
            label="Hvalpens navn"
            value={p.name}
            onChange={(name) => patch({ name })}
          />
          <BreedPicker value={p.breed} choose={(breed) => patch({ breed })} />
          <Choices
            title="Køn"
            options={["Hun", "Han"]}
            selected={[p.gender]}
            onPick={(g) => patch({ gender: p.gender === g ? "" : g })}
          />
        </>
      ) : page === 1 ? (
        <>
          <Head size={34}>Hvornår er {name} født?</Head>
          <Copy>
            Så kan vi følge med i, hvor gammel {name} er, også om et par
            måneder.
          </Copy>
          <Choices
            title="Hvor præcist ved du det?"
            options={["Dato", "Cirka", "Ved ikke"]}
            selected={[ageMode]}
            onPick={(s) => {
              const mode = s as AgeMode;
              const reset = changeAgeMode(ageMode, mode, today());
              if (!reset) return;
              choose(mode);
              write("");
              patch(reset);
            }}
          />
          {ageMode === "Dato" ? (
            <Calendar
              value={p.birth}
              initialMonth={localDate(birthFocus)}
              onSelect={(birth) => patch({ birth, estimatedMonths: null })}
            />
          ) : ageMode === "Cirka" ? (
            <Field
              label="Alder i måneder"
              hint="Fx 2,5"
              kind="weight"
              value={estimate}
              onChange={(v) => {
                write(v);
                patch({
                  estimatedMonths: v ? Number(v.replace(",", ".")) : null,
                  ageReference: today(),
                });
              }}
            />
          ) : null}
          {timing.weeks !== null && Number.isFinite(timing.weeks) && (
            <Copy style={{ fontWeight: "600", color: C.dark }}>
              {p.birth ? formatted(p.birth) + "  ·  " : ""}
              {timing.label}
            </Copy>
          )}
        </>
      ) : page === 2 ? (
        <>
          <Head size={34}>Er {name} kommet hjem?</Head>

          <Choices
            title="Hvor er I lige nu?"
            options={["Hjemme hos mig", "På vej hjem"]}
            selected={[p.home ? "Hjemme hos mig" : "På vej hjem"]}
            onPick={(v) =>
              patch({
                home: v === "Hjemme hos mig",
                arrival: v === "Hjemme hos mig" ? p.arrival : "",
              })
            }
          />
          <Copy>
            {p.home ? "Hvornår kom I hjem?" : "Hvornår henter du din hvalp?"}{" "}
            (valgfrit)
          </Copy>
          <Calendar
            key={String(p.home)}
            value={arrival}
            initialMonth={today()}
            future={!p.home}
            min={p.home ? p.birth : today()}
            onSelect={(d) =>
              patch(p.home ? { arrival: d } : { expectedArrival: d })
            }
          />
          {!!arrival && (
            <View style={S.row}>
              <Copy>{formatted(arrival)}</Copy>
              <Touch
                onPress={() =>
                  patch(p.home ? { arrival: "" } : { expectedArrival: "" })
                }
                style={{ padding: 12 }}
              >
                <Text style={S.link}>Fjern dato</Text>
              </Touch>
            </View>
          )}
        </>
      ) : (
        <>
          <Head size={33}>Hvad skal I øve?</Head>
          <Copy>
            Vælg det vigtigste først. Vælg Kontakt for at øve navnet og Gåture
            for at øve løs line.
          </Copy>
          <Choices
            title="Jeres fokus"
            icons={focusIcons}
            options={Array.from(new Set([...focusOptions, ...p.topics]))}
            selected={p.topics}
            onPick={(v) => patch({ topics: addOrRemove(p.topics, v) })}
          />
          {selectedFocus.length > 1 && (
            <Choices
              title="Hvad vil I øve først?"
              prefix="Første fokus · "
              options={focusOptions.filter((t) => selectedFocus.includes(t))}
              selected={[selectedFocus[0]]}
              onPick={(topic) => patch({ topics: firstFocus(p.topics, topic) })}
            />
          )}
          <View style={{ gap: 10 }}>
            <Text style={{ fontWeight: "600", fontSize: 15, color: C.dark }}>
              Hvor meget vil I øve om dagen?
            </Text>
            <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
              {([1, 2, 3] as const).map((n) => {
                const active = dailyGoal(p) === n;
                return (
                  <Touch
                    key={n}
                    label={goalLabel(n) + " om dagen"}
                    selected={active}
                    onPress={() => patch({ dailyGoal: n })}
                    style={{
                      minHeight: 44,
                      justifyContent: "center",
                      flexGrow: 1,
                      flexBasis: 84,
                      borderRadius: 24,
                      backgroundColor: active ? C.green : C.paper,
                      borderWidth: 1,
                      borderColor: active ? C.green : C.line,
                    }}
                  >
                    <Text
                      style={{
                        textAlign: "center",
                        fontSize: 14,
                        paddingVertical: 13,
                        fontWeight: "600",
                        color: active ? C.cream : C.dark,
                      }}
                    >
                      {goalLabel(n)}
                    </Text>
                  </Touch>
                );
              })}
            </View>
          </View>
          <View style={{ gap: 6 }} accessibilityLiveRegion="polite">
            <Text style={{ fontWeight: "600", fontSize: 15, color: C.dark }}>
              Jeres startplan
            </Text>
            {startingPlan(p).map((id, index) => (
              <Copy key={id}>
                {index + 1}. {INFO[id].category} · {INFO[id].minutes} min.
              </Copy>
            ))}
            {focusIds(p).length > dailyGoal(p) && (
              <Copy>
                De øvrige fokusområder er stadig gemt. Du kan ændre rækkefølgen
                i din profil.
              </Copy>
            )}
          </View>
          <Touch
            expanded={more}
            onPress={() => setMore(!more)}
            style={{ paddingVertical: 13 }}
          >
            <View style={S.row}>
              <Text style={S.link}>
                {more ? "Vis færre oplysninger" : "Flere oplysninger om jer"}
              </Text>
              <Icon name={more ? "close" : "plus"} size={20} />
            </View>
          </Touch>
          {more && (
            <>
              <Field
                label="Dit fornavn"
                value={p.owner}
                optional
                onChange={(owner) => patch({ owner })}
              />
              <Choices
                title="Har du haft hund før?"
                options={["Min første hund", "Jeg har haft hund før"]}
                selected={[p.experience]}
                onPick={(v) =>
                  patch({ experience: p.experience === v ? "" : v })
                }
              />
              <Choices
                title="Hvad passer på jeres hjem?"
                options={Object.values(homes)}
                selected={p.household.map((k) => homes[k])}
                onPick={(v) => {
                  const key = (Object.keys(homes) as Household[]).find(
                    (k) => homes[k] === v,
                  );
                  if (key) patch({ household: addOrRemove(p.household, key) });
                }}
              />
              <Choices
                title="Kommer hunden fra et andet hjem eller internat?"
                options={["Ja", "Nej"]}
                selected={
                  p.background === "yes"
                    ? ["Ja"]
                    : p.background === "no"
                      ? ["Nej"]
                      : []
                }
                onPick={(v) => {
                  const a = v === "Ja" ? "yes" : "no";
                  patch({ background: a === p.background ? "unknown" : a });
                }}
              />
              <Choices
                title="Hvem træner?"
                options={["Mig", "Vi er flere"]}
                selected={[p.family ? "Vi er flere" : "Mig"]}
                onPick={(v) => patch({ family: v === "Vi er flere" })}
              />

              <Field
                label="Vægt i kg"
                optional
                kind="weight"
                value={p.weight}
                onChange={(weight) => patch({ weight })}
              />
            </>
          )}
        </>
      )}
    </Page>
  );
}
