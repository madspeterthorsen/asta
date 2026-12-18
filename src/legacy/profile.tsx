import { palette } from "../theme";
import { UiVariantProvider } from "../components/ui";
import { useState, type ReactNode } from "react";
import { View, Pressable, Text } from "react-native";
import { router } from "expo-router";
import {
  Page,
  Back,
  Title,
  T,
  Field,
  H2,
  Button,
  Choice,
  SingleChoiceGroup,
  Card,
} from "../components/ui";
import {
  AgeFields,
  BreedFields,
  HouseholdFields,
  householdLabels,
} from "../features/onboarding/fields";
import { useStore } from "../state/provider";
import type { DogProfile } from "../domain/models";
import { localDate, parseDate, ageLabel } from "../domain/rules";
export default function Profile() {
  return (
    <UiVariantProvider variant="warm">
      <ProfileContent />
    </UiVariantProvider>
  );
}
type SectionId =
  "age" | "arrival" | "about" | "breed" | "household" | "preferences";
function ProfileSection({
  title,
  summary,
  open,
  onToggle,
  children,
}: {
  title: string;
  summary: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <View style={{ borderTopWidth: 1, borderColor: palette.line }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Rediger ${title.toLocaleLowerCase("da")}`}
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        onPress={onToggle}
        style={({ pressed }) => ({
          paddingVertical: 16,
          minHeight: 64,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          opacity: pressed ? 0.65 : 1,
        })}
      >
        <View style={{ flex: 1, gap: 4 }}>
          <H2>{title}</H2>
          <T small>{summary}</T>
        </View>
        <Text accessible={false} style={{ fontSize: 24, color: palette.ink }}>
          {open ? "−" : "+"}
        </Text>
      </Pressable>
      {open && <View style={{ gap: 16, paddingBottom: 16 }}>{children}</View>}
    </View>
  );
}
function ProfileContent() {
  const { state, save, reset } = useStore();
  const [open, setOpen] = useState<Partial<Record<SectionId, boolean>>>({});
  const [revealKey, setRevealKey] = useState(0);
  const section = (id: SectionId) => ({
    open: !!open[id],
    onToggle: () => setOpen((s) => ({ ...s, [id]: !s[id] })),
  });
  const revealError = (id: SectionId) => {
    setOpen((s) => ({ ...s, [id]: true }));
    setRevealKey((n) => n + 1);
  };
  const [dog, setDog] = useState(state.dog),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false),
    [confirm, setConfirm] = useState(false);
  const update = (p: Partial<DogProfile>) => {
    setSaved(false);
    setDog((d) => ({ ...d, ...p }));
  };
  const commit = async () => {
    if (
      dog.birthDate &&
      (!parseDate(dog.birthDate) || dog.birthDate > localDate(new Date()))
    ) {
      revealError("age");
      setError("Skriv en gyldig fødselsdato, som ikke ligger i fremtiden.");
      return;
    }
    if (
      dog.estimatedMonths !== null &&
      (!Number.isFinite(dog.estimatedMonths) ||
        dog.estimatedMonths < 0 ||
        dog.estimatedMonths > 360)
    ) {
      revealError("age");
      setError("Estimeret alder skal være mellem 0 og 360 måneder.");
      return;
    }
    if (
      (dog.arrivalDate &&
        (!parseDate(dog.arrivalDate) ||
          dog.arrivalDate > localDate(new Date()))) ||
      (dog.expectedArrivalDate && !parseDate(dog.expectedArrivalDate))
    ) {
      revealError("arrival");
      setError(
        "Kontrollér hjemkomstdatoerne. Faktisk hjemkomst må ikke være i fremtiden.",
      );
      return;
    }
    setError("");
    setSaved(
      await save((s) => ({
        ...s,
        dog: {
          ...dog,
          name: dog.name.trim(),
          breed: dog.breed.trim() || "Ukendt",
        },
      })),
    );
  };
  return (
    <Page
      header={<Back />}
      scrollResetKey={revealKey}
      footer={
        <>
          {!!error && (
            <View
              accessibilityRole="alert"
              accessibilityLiveRegion="assertive"
              aria-live="assertive"
            >
              <T>{error}</T>
            </View>
          )}
          {saved && (
            <View accessibilityLiveRegion="polite" aria-live="polite">
              <T>✓ Profilen er gemt. Anbefalingerne er opdateret.</T>
            </View>
          )}
          <Button label="Gem profil" onPress={commit} />
        </>
      }
    >
      <Title>Jeres profil</Title>
      <Field
        label="Hundens navn"
        value={dog.name}
        onChangeText={(name) => update({ name })}
        maxLength={40}
      />
      <ProfileSection
        title="Alder"
        summary={dog.birthDate ? `Født ${dog.birthDate}` : ageLabel(dog)}
        {...section("age")}
      >
        <AgeFields dog={dog} onChange={update} />
      </ProfileSection>
      <ProfileSection
        title="Hjemkomst"
        summary={dog.alreadyHome ? "Hjemme hos dig" : "På vej hjem"}
        {...section("arrival")}
      >
        <Choice
          label="Min hund er kommet hjem"
          selected={dog.alreadyHome}
          onPress={() => update({ alreadyHome: !dog.alreadyHome })}
        />
        <Field
          label="Faktisk hjemkomst (ÅÅÅÅ-MM-DD, valgfri)"
          value={dog.arrivalDate}
          onChangeText={(arrivalDate) => update({ arrivalDate })}
        />
        <Field
          label="Forventet hjemkomst (ÅÅÅÅ-MM-DD, valgfri)"
          value={dog.expectedArrivalDate}
          onChangeText={(expectedArrivalDate) =>
            update({ expectedArrivalDate })
          }
        />
      </ProfileSection>
      <ProfileSection
        title="Køn og baggrund"
        summary={`${dog.sex === "female" ? "Hun" : dog.sex === "male" ? "Han" : "Køn ukendt"} · ${dog.background === "yes" ? "Omplacering" : dog.background === "no" ? "Ikke omplacering" : "Baggrund ukendt"}`}
        {...section("about")}
      >
        <T>Køn</T>
        <SingleChoiceGroup
          label="Hundens køn"
          options={["Hun", "Han", "Ukendt"]}
          value={
            dog.sex === "female" ? "Hun" : dog.sex === "male" ? "Han" : "Ukendt"
          }
          onChange={(value) =>
            update({
              sex:
                value === "Hun"
                  ? "female"
                  : value === "Han"
                    ? "male"
                    : "unknown",
            })
          }
        />
        <T>Baggrund</T>
        <SingleChoiceGroup
          label="Hundens baggrund"
          options={["Omplacering / internat", "Ikke omplacering", "Ukendt"]}
          value={
            dog.background === "yes"
              ? "Omplacering / internat"
              : dog.background === "no"
                ? "Ikke omplacering"
                : "Ukendt"
          }
          onChange={(value) =>
            update({
              background:
                value === "Omplacering / internat"
                  ? "yes"
                  : value === "Ikke omplacering"
                    ? "no"
                    : "unknown",
            })
          }
        />
      </ProfileSection>
      <ProfileSection
        title="Race"
        summary={dog.breed || "Ukendt"}
        {...section("breed")}
      >
        <BreedFields dog={dog} onChange={update} />
      </ProfileSection>
      <ProfileSection
        title="Husstand"
        summary={
          dog.household.map((h) => householdLabels[h]).join(" · ") ||
          "Ingen valgte oplysninger"
        }
        {...section("household")}
      >
        <T small>Du kan vælge flere.</T>
        <HouseholdFields dog={dog} onChange={update} />
      </ProfileSection>
      <T small>Ændringer i profilen sletter ikke gennemført indhold.</T>
      <ProfileSection
        title="Dine valg"
        summary="Påmindelser og nyheder"
        {...section("preferences")}
      >
        <T small>Disse valg gemmes med det samme.</T>
        <Choice
          label="Ønske om påmindelser"
          selected={state.preferences.reminders}
          onPress={() =>
            void save((s) => ({
              ...s,
              preferences: {
                ...s.preferences,
                reminders: !s.preferences.reminders,
              },
            }))
          }
        />
        <T small>
          Systemtilladelse: ikke anmodet. Demoen sender ingen påmindelser.
        </T>
        <Choice
          label="Nyheder fra Asta (kun gemt ønske)"
          selected={state.preferences.marketing}
          onPress={() =>
            void save((s) => ({
              ...s,
              preferences: {
                ...s.preferences,
                marketing: !s.preferences.marketing,
              },
            }))
          }
        />
      </ProfileSection>
      <Card>
        <H2>Medlemskabsdemo</H2>
        <T>
          Ingen betaling eller aktivt abonnement. Dine data ligger kun på denne
          enhed.
        </T>
      </Card>
      <Button
        secondary
        label="Nulstil demoen"
        onPress={() => setConfirm(!confirm)}
      />
      {confirm && (
        <Card>
          <T>
            Vil du slette profil, onboarding og al lokal fremgang? Det kan ikke
            fortrydes.
          </T>
          <Button
            label="Ja, slet lokale demodata"
            onPress={async () => {
              if (await reset()) router.replace("/onboarding");
            }}
          />
          <Button
            secondary
            label="Behold mine data"
            onPress={() => setConfirm(false)}
          />
        </Card>
      )}
    </Page>
  );
}
