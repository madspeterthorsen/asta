import { palette } from "../theme";
import { WelcomeButterfly } from "../components/illustrations/WelcomeButterfly";
import { useFocusEffect } from "expo-router";
import { astaArtwork } from "../components/illustrations/assets";
import { Icon } from "../components/Icon";
import { useState, useCallback } from "react";
import {
  View,
  Text,
  Pressable,
  Image,
  useWindowDimensions,
} from "react-native";
import { router, Redirect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useStore } from "../state/provider";
import {
  Page,
  UiVariantProvider,
  Logo,
  Title,
  T,
  Button,
  Choice,
  SingleChoiceGroup,
  Field,
  Card,
  Progress,
  styles,
  Eyebrow,
} from "../components/ui";
import {
  AgeFields,
  BreedFields,
  HouseholdFields,
  householdLabels,
} from "../features/onboarding/fields";
import {
  ageLabel,
  dogName,
  localDate,
  parseDate,
  recommendations,
  stage,
} from "../domain/rules";
import { courses } from "../content";
import { membershipService } from "../services/membership";
import type { DogProfile } from "../domain/models";
const titles = [
  "",
  "Skal andre være med til at træne?",
  "Hvad hedder din hund?",
  "En ny begyndelse?",
  "Hvor gammel er din hund?",
  "Plads til at udvikle sig",
  "Er din hund kommet hjem?",
  "Tryghed kommer først",
  "Hvilket køn er din hund?",
  "Hvilken race er din hund?",
  "Små øjeblikke. Stor betydning.",
  "Hvem deler I hverdag med?",
  "En god hverdag er mere end træning",
  "Lidt hjælp til at huske?",
  "Vil du høre nyt fra Asta?",
  "Jeres begyndelse er klar",
  "Mere hverdag. Mere sammen.",
];
export default function Onboarding() {
  return (
    <UiVariantProvider variant="warm">
      <OnboardingFlow />
    </UiVariantProvider>
  );
}
function OnboardingFlow() {
  const [focused, setFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  const { height } = useWindowDimensions();
  const { state, save } = useStore();
  const s = state.onboarding.step,
    dog = state.dog,
    name = dogName(dog);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [familyCode, setFamilyCode] = useState(false);
  if (state.onboarding.completed) return <Redirect href="/(tabs)" />;
  const update = (p: Partial<DogProfile>) => {
    void save((st) => ({ ...st, dog: { ...st.dog, ...p } }));
  };
  const next = async () => {
    setError("");
    if (
      s === 4 &&
      dog.birthDate &&
      (!parseDate(dog.birthDate) || dog.birthDate > localDate(new Date()))
    ) {
      setError(
        "Skriv en gyldig fødselsdato, som ikke ligger i fremtiden. Du kan også vælge ukendt.",
      );
      return;
    }
    if (
      s === 4 &&
      dog.estimatedMonths !== null &&
      (!Number.isFinite(dog.estimatedMonths) ||
        dog.estimatedMonths < 0 ||
        dog.estimatedMonths > 360)
    ) {
      setError("Skriv en alder mellem 0 og 360 måneder.");
      return;
    }
    const arrival = dog.alreadyHome ? dog.arrivalDate : dog.expectedArrivalDate;
    if (
      s === 6 &&
      arrival &&
      (!parseDate(arrival) ||
        (dog.alreadyHome && arrival > localDate(new Date())))
    ) {
      setError(
        "Kontrollér datoen. En faktisk hjemkomst må ikke ligge i fremtiden.",
      );
      return;
    }
    setBusy(true);
    const ok = await save((st) => ({
      ...st,
      dog: { ...st.dog, name: st.dog.name.trim() },
      onboarding: {
        ...st.onboarding,
        step: Math.min(16, s + 1),
        completed: s === 16,
      },
      ...(s === 16
        ? {
            membership: membershipService.enterDemo(),
            progress: {
              ...st.progress,
              selectedCourse: recommendations(st.dog)[0],
            },
          }
        : {}),
    }));
    setBusy(false);
    if (ok && s === 16) router.replace("/(tabs)");
  };
  const pref = (key: "reminders" | "marketing", value: boolean) =>
    void save((st) => ({
      ...st,
      preferences: { ...st.preferences, [key]: value },
    }));
  if (s === 0)
    return (
      <Page footer={<Button label="Kom i gang" onPress={next} busy={busy} />}>
        <StatusBar style="dark" />
        <Logo />
        <Title>En god hverdag med din hund starter her.</Title>
        <T>Korte øvelser, trygge begyndelser og mere tid sammen.</T>
        <View>
          <Image
            source={astaArtwork.welcome}
            resizeMode="contain"
            style={{ width: "100%", height: height < 650 ? 140 : 210 }}
            accessibilityLabel="Asta, en cremefarvet maltipoo, byder velkommen med en løftet pote."
          />
          <WelcomeButterfly
            active={focused && s === 0}
            style={{ position: "absolute", top: 20, right: "22%" }}
          />
        </View>
        <T small>Til dig og din hund. Uanset hvor I begynder.</T>
      </Page>
    );
  return (
    <Page
      contentKey={s}
      header={
        <>
          {" "}
          <View style={styles.row}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tilbage"
              onPress={() =>
                void save((st) => ({
                  ...st,
                  onboarding: { ...st.onboarding, step: s - 1 },
                }))
              }
              style={{ width: 44, height: 44, justifyContent: "center" }}
            >
              <Icon name="back" color={palette.ink} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Progress value={(s / 16) * 100} />
            </View>
            <T small>{s} / 16</T>
          </View>
        </>
      }
      footer={
        <>
          {" "}
          {!!error && (
            <Text
              accessibilityRole="alert"
              style={[styles.small, { color: palette.accent }]}
            >
              {error}
            </Text>
          )}
          {s === 16 && <T small>Gratis demo · intet abonnement</T>}
          <Button
            label={
              s === 16 ? "Prøv demoen" : s === 15 ? "Se medlemskab" : "Fortsæt"
            }
            busy={busy}
            onPress={next}
          />{" "}
        </>
      }
    >
      <Title>{s === 6 ? `Er ${name} kommet hjem til dig?` : titles[s]}</Title>
      {s === 1 && (
        <>
          <T>I kan bruge samme rutiner og små signaler i familien.</T>
          <SingleChoiceGroup
            label="Fælles træning"
            options={["Ja, vi er flere", "Nej, det er mig"]}
            value={
              state.onboarding.family ? "Ja, vi er flere" : "Nej, det er mig"
            }
            onChange={(value) =>
              void save((st) => ({
                ...st,
                onboarding: {
                  ...st.onboarding,
                  family: value === "Ja, vi er flere",
                },
              }))
            }
          />
          <Button
            secondary
            label="Jeg har en familiekode"
            onPress={() => setFamilyCode(!familyCode)}
          />
          {familyCode && (
            <Card>
              <Field label="Familiekode (valgfri)" />
              <T>
                Familiesammenkobling kommer senere. Koden bruges ikke i demoen,
                og du kan fortsætte uden.
              </T>
            </Card>
          )}
        </>
      )}
      {s === 2 && (
        <>
          <Field
            label="Hundens navn"
            value={dog.name}
            onChangeText={(name) => update({ name })}
            placeholder="Skriv navn"
            autoCapitalize="words"
            maxLength={40}
          />
          <Button
            secondary
            label="Har ikke valgt navn endnu"
            onPress={() => update({ name: "" })}
          />
        </>
      )}
      {s === 3 && (
        <>
          <T>Kommer {name} fra et internat eller et andet hjem?</T>
          <SingleChoiceGroup
            label="Hundens baggrund"
            options={["Ja", "Nej", "Ukendt / spring over"]}
            value={
              dog.background === "yes"
                ? "Ja"
                : dog.background === "no"
                  ? "Nej"
                  : "Ukendt / spring over"
            }
            onChange={(value) =>
              update({
                background:
                  value === "Ja" ? "yes" : value === "Nej" ? "no" : "unknown",
              })
            }
          />
        </>
      )}
      {s === 4 && <AgeFields dog={dog} onChange={update} />}
      {s === 5 && (
        <>
          <Eyebrow>{ageLabel(dog)}</Eyebrow>
          <T>
            {stage(dog) === "puppy"
              ? `For ${name} er hverdagens små oplevelser nye. Vi begynder med kontakt, hvile og trygge rutiner.`
              : stage(dog) === "young"
                ? `Verden kan fylde meget for ${name}. Vi gør plads til nysgerrighed og øver kontakt i små skridt.`
                : stage(dog) === "unknown"
                  ? "Vi begynder bredt med tryghed og gode rutiner. Du kan selv vælge de forløb, der passer jer."
                  : `Der er altid plads til gode vaner med ${name}. Vi tager udgangspunkt i jeres hverdag.`}
          </T>
          <T small>
            Faserne hjælper os med at vælge indhold. Hunde udvikler sig
            forskelligt.
          </T>
        </>
      )}
      {s === 6 && (
        <>
          <SingleChoiceGroup
            label="Hjemkomst"
            options={["Ja, hjemme hos mig", "Nej, jeg venter stadig"]}
            value={
              dog.alreadyHome ? "Ja, hjemme hos mig" : "Nej, jeg venter stadig"
            }
            onChange={(value) =>
              update({ alreadyHome: value === "Ja, hjemme hos mig" })
            }
          />
          <Field
            label={`${dog.alreadyHome ? "Faktisk" : "Forventet"} hjemkomstdato (valgfri, ÅÅÅÅ-MM-DD)`}
            value={dog.alreadyHome ? dog.arrivalDate : dog.expectedArrivalDate}
            placeholder="Dato må gerne være ukendt"
            onChangeText={(v) =>
              update(
                dog.alreadyHome
                  ? { arrivalDate: v }
                  : { expectedArrivalDate: v },
              )
            }
          />
          <T small>Hjemkomstdatoen er adskilt fra fødselsdatoen.</T>
        </>
      )}
      {s === 7 && (
        <>
          <T>
            Giv {name} tid til at lande. Et roligt sted, genkendelige rutiner og
            korte stunder sammen er en god begyndelse.
          </T>
          <Card>
            <T>
              Se efter lysten til at være med. En pause er også en del af
              træningen.
            </T>
          </Card>
        </>
      )}
      {s === 8 && (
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
      )}
      {s === 9 && <BreedFields dog={dog} onChange={update} />}
      {s === 10 && (
        <>
          <T>
            Et par rolige minutter kan passe ind mellem turen og morgenkaffen.
            Du bestemmer tempoet, og {name} må gerne sige fra.
          </T>
          <Card>
            <T>Vi giver dig konkrete trin. I finder jeres egen rytme.</T>
          </Card>
        </>
      )}
      {s === 11 && (
        <>
          <T>Du kan vælge flere. Ingen valg er også helt fint.</T>
          <HouseholdFields dog={dog} onChange={update} />
        </>
      )}
      {s === 12 && (
        <>
          <T>
            Find viden om mad, hvile og rutiner samlet ét sted. Små rammer, der
            giver plads til en god hverdag.
          </T>
          <Card>
            <T>
              Råd om den enkelte hunds helbred og foderbehov hører til hos
              dyrlægen.
            </T>
          </Card>
        </>
      )}
      {s === 13 && (
        <>
          <T>
            Gem dit ønske om en venlig påmindelse. Demoen sender ingen
            notifikationer og beder ikke om systemtilladelse.
          </T>
          <SingleChoiceGroup
            label="Ønske om påmindelser"
            options={["Ja, gem mit ønske", "Nej tak"]}
            value={
              state.preferences.reminders ? "Ja, gem mit ønske" : "Nej tak"
            }
            onChange={(value) =>
              pref("reminders", value === "Ja, gem mit ønske")
            }
          />
        </>
      )}
      {s === 14 && (
        <>
          <T>
            Nyheder og inspiration er helt frivilligt. I demoen gemmes kun dit
            valg; du tilmeldes ingen liste.
          </T>
          <Choice
            label="Ja tak til nyheder fra Asta"
            selected={state.preferences.marketing}
            onPress={() => pref("marketing", !state.preferences.marketing)}
          />
          <T small>Du kan ændre dit valg i profilen.</T>
        </>
      )}
      {s === 15 && (
        <>
          <Card>
            <Eyebrow>Udvalgt til {name}</Eyebrow>
            <T>
              {ageLabel(dog)} ·{" "}
              {dog.breed && dog.breed !== "Ukendt" ? dog.breed : "Race ukendt"}
            </T>
            <T>
              {dog.household.map((h) => householdLabels[h]).join(" · ") ||
                "Jeres egen hverdag"}
            </T>
            <Title>
              {courses.find((c) => c.id === recommendations(dog)[0])!.title}
            </Title>
            <T>
              {dog.alreadyHome
                ? "Små øvelser til den hverdag, I deler."
                : "Vi begynder med forberedelserne, før din hund kommer hjem."}
            </T>
          </Card>
          <T>Du kan altid vælge et andet forløb.</T>
        </>
      )}
      {s === 16 && (
        <>
          <Logo />
          <T>
            Personlige forløb, korte øvelser og viden til hverdagen med {name}.
          </T>
          <Card>
            <T>✓ Alle lokale forløb og artikler</T>
            <T>✓ Jeres fremgang, samlet ét sted</T>
            <T>✓ Et tempo, der passer til jer</T>
          </Card>
          <Eyebrow>Medlemskabsdemo</Eyebrow>
          <T>
            Dette er en udviklingsversion. Ingen betaling, intet køb og ingen
            automatisk fornyelse. Pris og abonnement kommer senere.
          </T>
        </>
      )}
    </Page>
  );
}
