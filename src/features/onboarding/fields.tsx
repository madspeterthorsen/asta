import { View } from "react-native";
import { useState } from "react";
import {
  Choice,
  Button,
  SingleChoiceGroup,
  Field,
  T,
  styles,
} from "../../components/ui";
import type { DogProfile, Household } from "../../domain/models";
import { localDate } from "../../domain/rules";
export const householdLabels: Record<Household, string> = {
  children: "Børn",
  dogs: "Andre hunde",
  cats: "Katte",
  no_garden: "Ingen have",
};
export function HouseholdFields({
  dog,
  onChange,
}: {
  dog: DogProfile;
  onChange: (p: Partial<DogProfile>) => void;
}) {
  return (
    <View style={{ gap: 10 }}>
      {(Object.keys(householdLabels) as Household[]).map((h) => (
        <Choice
          key={h}
          label={householdLabels[h]}
          selected={dog.household.includes(h)}
          onPress={() =>
            onChange({
              household: dog.household.includes(h)
                ? dog.household.filter((x) => x !== h)
                : [...dog.household, h],
            })
          }
        />
      ))}
    </View>
  );
}
const ageOptions = [
  { months: 2, label: "0–4 måneder" },
  { months: 9, label: "5–11 måneder" },
  { months: 18, label: "1–2 år" },
  { months: 48, label: "Over 2 år" },
  { months: null, label: "Ukendt / endnu ikke født" },
];
export function AgeFields({
  dog,
  onChange,
}: {
  dog: DogProfile;
  onChange: (p: Partial<DogProfile>) => void;
}) {
  return (
    <View style={{ gap: 12 }}>
      <SingleChoiceGroup
        label="Hundens aldersgruppe"
        options={ageOptions.map((option) => option.label)}
        value={
          dog.birthDate
            ? null
            : ageOptions.find((option) => option.months === dog.estimatedMonths)
                ?.label || null
        }
        onChange={(label) =>
          onChange({
            birthDate: "",
            estimatedMonths: ageOptions.find(
              (option) => option.label === label,
            )!.months,
            ageReferenceDate: localDate(new Date()),
          })
        }
      />
      <Field
        label="Fødselsdato, hvis du kender den (ÅÅÅÅ-MM-DD)"
        placeholder="fx 2026-06-14"
        value={dog.birthDate}
        onChangeText={(birthDate) =>
          onChange({ birthDate, estimatedMonths: null })
        }
      />
      <Field
        label="Eller estimeret alder i måneder (valgfrit)"
        keyboardType="numeric"
        value={dog.estimatedMonths === null ? "" : String(dog.estimatedMonths)}
        onChangeText={(v) =>
          onChange({
            birthDate: "",
            estimatedMonths: v === "" ? null : Number(v.replace(",", ".")),
            ageReferenceDate: localDate(new Date()),
          })
        }
      />
      <T small>
        Et estimat følger tiden fra i dag. Alder ukendt er også et gyldigt svar.
      </T>
    </View>
  );
}
const breeds = [
  { name: "Maltipoo", alias: "maltipoo" },
  { name: "Puddel", alias: "poodle puddel" },
  { name: "Blandingshund", alias: "blanding mixed" },
  { name: "Labrador retriever", alias: "labrador" },
  { name: "Golden retriever", alias: "golden" },
  { name: "Schæferhund", alias: "schæfer german shepherd" },
  { name: "Dansk-svensk gårdhund", alias: "gårdhund" },
  { name: "Cocker spaniel", alias: "cocker" },
  { name: "Ukendt", alias: "ukendt unknown" },
];
export function BreedFields({
  dog,
  onChange,
}: {
  dog: DogProfile;
  onChange: (p: Partial<DogProfile>) => void;
}) {
  const [q, setQ] = useState("");
  const filtered = breeds.filter((b) =>
    (b.name + " " + b.alias).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <View style={{ gap: 12 }}>
      <Field label="Søg efter race" value={q} onChangeText={setQ} />
      <T small>Valgt: {dog.breed}</T>
      {!!filtered.length && (
        <SingleChoiceGroup
          label="Hundens race"
          options={filtered.map((b) => b.name)}
          value={dog.breed}
          onChange={(breed) => onChange({ breed })}
        />
      )}
      {filtered.length === 0 && (
        <T>Ingen match. Vælg ukendt eller skriv racen nedenfor.</T>
      )}
      <Field
        label="En anden race (valgfrit)"
        value={breeds.some((b) => b.name === dog.breed) ? "" : dog.breed}
        onChangeText={(breed) => onChange({ breed })}
      />
      <Button
        secondary
        label="Ukendt race"
        onPress={() => onChange({ breed: "Ukendt" })}
      />
    </View>
  );
}
