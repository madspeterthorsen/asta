import { useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { items, courses } from "../../content";
import { useStore } from "../../state/provider";
import {
  Page,
  Back,
  Button,
  Title,
  T,
  UiVariantProvider,
} from "../../components/ui";
import { complete, dogName, localDate, recommendations } from "../../domain/rules";
import { DesignExercise } from "../../components/DesignExercise";
export default function Lesson() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = items[id];
  const { state, save } = useStore();
  const current =
    state.progress.current?.id === id ? state.progress.current : null;
  const [rating, setRating] = useState<string | null>(null);
  const [repeatNote, setRepeatNote] = useState<string | undefined>();
  const [success, setSuccess] = useState(false),
    [busy, setBusy] = useState(false);
  const saving = useRef(false);
  if (!item)
    return (
      <UiVariantProvider variant="warm">
        <Page>
          <Back />
          <Title>Indholdet findes ikke</Title>
          <T>Find en anden artikel eller øvelse i biblioteket.</T>
          <Button
            label="Åbn biblioteket"
            onPress={() => router.replace("/(tabs)/library")}
          />
        </Page>
      </UiVariantProvider>
    );
  const finish = async () => {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    const finishedAt = new Date();
    const repeated = state.progress.completed.includes(id);
    const countedToday = state.activity.some(event =>
      event.dogId === state.dog.id && event.contentId === id && event.localDate === localDate(finishedAt),
    );
    try {
      const ok = await save(
        (s) => complete(s, id, () => finishedAt),
        item.kind === "exercise"
          ? "Afslutningen blev ikke gemt. Jeres sidste trin er bevaret. Tryk Afslut for at prøve igen."
          : undefined,
      );
      if (ok) {
        setRepeatNote(repeated
          ? countedToday
            ? "Allerede talt med i dag. Kursusprocenten er uændret."
            : "Talt med i dagens aktivitet. Kursusprocenten er uændret."
          : undefined);
        setRating(null);
        setSuccess(true);
      }
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };
  const step = async (n: number) => {
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    try {
      await save((s) => ({
        ...s,
        progress: { ...s.progress, current: { id, step: n } },
      }));
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };
  const course =
    courses.find(
      (c) =>
        c.id === state.progress.selectedCourse &&
        c.chapters.some((ch) => ch.items.includes(id)),
    ) || recommendations(state.dog)
      .map(courseId => courses.find(c => c.id === courseId))
      .find(c => c?.chapters.some(ch => ch.items.includes(id)))
      || courses.find((c) => c.chapters.some((ch) => ch.items.includes(id)));
  const all = course?.chapters.flatMap((c) => c.items) || [];
  const next = all[all.indexOf(id) + 1];
  return (
    <DesignExercise
      item={item}
      currentStep={current?.step ?? null}
      completed={state.progress.completed.includes(id)}
      success={success}
      busy={busy}
      dogName={dogName(state.dog)}
      rating={rating}
      repeatNote={repeatNote}
      nextItem={next ? items[next] : undefined}
      onStep={(n) => void step(n)}
      onFinish={() => void finish()}
      onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace("/(tabs)");
      }}
      onRate={async (r) => {
        if (
          await save((s) => ({
            ...s,
            progress: {
              ...s.progress,
              ratings: { ...s.progress.ratings, [id]: r },
              latestFeedback: {
                contentId: id,
                rating: r,
                localDate: localDate(new Date()),
              },
            },
          }))
        )
          setRating(r);
      }}
      onRepeat={() => setSuccess(false)}
      onJourney={() => router.replace("/(tabs)")}
      onNext={
        next && rating !== "Svært"
          ? () => {
              setSuccess(false);
              router.replace({
                pathname: "/content/[id]",
                params: { id: next, design: "warm" },
              });
            }
          : undefined
      }
    />
  );
}
