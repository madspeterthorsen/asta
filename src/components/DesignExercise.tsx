import { palette } from "../theme";
import { astaArtwork } from "./illustrations/assets";
import React, { useEffect, useRef } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { ContentItem } from "../domain/models";

export type DesignExerciseProps = {
  item: ContentItem;
  currentStep: number | null;
  completed: boolean;
  success: boolean;
  busy: boolean;
  dogName: string;
  rating: string | null;
  repeatNote?: string;
  onStep: (step: number) => void | Promise<void>;
  onFinish: () => void | Promise<void>;
  onBack: () => void;
  onRate: (rating: string) => void | Promise<void>;
  onRepeat: () => void;
  onJourney: () => void;
  onNext?: () => void;
  nextItem?: Pick<ContentItem, "title" | "kind">;
};

const p = {
  paper: palette.canvas,
  surface: palette.paper,
  ink: palette.ink,
  secondary: palette.muted,
  line: palette.line,
  accent: palette.accent,
  wash: palette.wash,
};
const serif = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia",
});
const ratings = ["Let", "Passende", "Svært"];

function Action({
  label,
  onPress,
  busy = false,
  secondary = false,
  detail,
}: {
  label: string;
  onPress: () => void;
  busy?: boolean;
  secondary?: boolean;
  detail?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={detail}
      accessibilityState={{ disabled: busy, busy }}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        s.action,
        secondary ? s.secondaryAction : s.primaryAction,
        (pressed || busy) && { opacity: 0.65 },
      ]}
    >
      <View style={{ flex: 1, gap: 5 }}>
        <Text style={[s.actionText, { color: secondary ? p.ink : p.surface }]}>
          {busy ? "Gemmer …" : label}
        </Text>
        {detail && (
          <Text
            style={{
              color: secondary ? p.ink : p.surface,
              fontSize: 13,
              lineHeight: 19,
            }}
          >
            {detail}
          </Text>
        )}
      </View>
      <Text
        accessible={false}
        style={{ color: secondary ? p.ink : p.surface, fontSize: 20 }}
      >
        {busy ? "…" : "→"}
      </Text>
    </Pressable>
  );
}

/** Presentation only. The route owns progress, persistence and navigation. */
export function DesignExercise(props: DesignExerciseProps) {
  const { height, fontScale } = useWindowDimensions();
  const largeText = fontScale > 1.5;
  const {
    item,
    currentStep,
    completed,
    success,
    busy,
    dogName,
    rating,
    repeatNote,
    onStep,
    onFinish,
    onBack,
    onRate,
    onRepeat,
    onJourney,
    onNext,
    nextItem,
  } = props;
  const metadata = success
    ? "Gemt i jeres rejse"
    : `${item.minutes} min · ${item.kind === "exercise" ? "Øvelse" : "Artikel"}${item.kind === "article" && completed ? " · Læst" : ""}`;
  const scroll = useRef<ScrollView>(null);
  const active = !success && currentStep !== null && item.kind === "exercise";
  const inlineStart =
    largeText && !success && !active && item.kind === "exercise";
  const last = active && currentStep === item.steps.length - 1;
  const difficult = rating === "Svært";
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [item.id, currentStep, success]);

  const primaryLabel = success
    ? difficult || !onNext
      ? "Tilbage til Hjem"
      : "Næste lektion"
    : active
      ? last
        ? "Afslut"
        : "Næste trin"
      : item.kind === "article"
        ? completed
          ? "Markér som læst igen"
          : "Markér som læst"
        : completed
          ? "Gentag øvelsen"
          : "Start øvelsen";
  const primaryAction = () => {
    if (success) return difficult || !onNext ? onJourney() : onNext();
    if (item.kind === "article" || last) void onFinish();
    else void onStep(active ? currentStep! + 1 : 0);
  };
  const ratingKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      busy ||
      ![
        "ArrowDown",
        "ArrowRight",
        "ArrowUp",
        "ArrowLeft",
        "Home",
        "End",
      ].includes(event.key)
    )
      return;
    const controls = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]'),
    );
    const index = controls.findIndex(
      (el) => el === event.target || el.contains(event.target as Node),
    );
    if (index < 0) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? 2
          : (index +
              (["ArrowUp", "ArrowLeft"].includes(event.key) ? -1 : 1) +
              3) %
            3;
    controls[next]?.focus();
    void onRate(ratings[next]);
  };

  return (
    <SafeAreaView style={s.page} edges={["top", "left", "right", "bottom"]}>
      <View style={s.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={active ? "Pause og tilbage" : "Tilbage"}
          accessibilityState={{ disabled: busy }}
          disabled={busy}
          onPress={onBack}
          style={({ pressed }) => [s.back, pressed && { opacity: 0.65 }]}
        >
          <Text style={s.backText}>← {active ? "Pause" : "Tilbage"}</Text>
        </Pressable>
        {!largeText && <Text style={s.meta}>{metadata}</Text>}
      </View>
      <ScrollView
        ref={scroll}
        testID="design-exercise-scroll"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[s.content, height < 650 && s.compactContent]}
        showsVerticalScrollIndicator={false}
      >
        {largeText && <Text style={s.meta}>{metadata}</Text>}
        {success ? (
          <>
            <Text accessibilityRole="header" style={s.title}>
              {item.kind === "article"
                ? "Læst og gemt"
                : "Godt klaret,\nbegge to."}
            </Text>
            <Text style={s.body}>
              {item.kind === "article"
                ? "Artiklen er markeret som læst i jeres rejse. Du kan altid vende tilbage til den."
                : `En stund med ${dogName || "din hund"}. Nu er der plads til en pause.`}
            </Text>
            {repeatNote && <Text style={s.meta}>{repeatNote}</Text>}
            {item.kind === "exercise" && (
              <View style={s.ratingBlock}>
                <Text style={s.sectionTitle}>Hvordan føltes det?</Text>
                <Text style={s.meta}>Valgfrit — vælg det, der passer jer.</Text>
                <View
                  accessibilityRole="radiogroup"
                  accessibilityLabel="Hvordan føltes øvelsen?"
                  style={{ gap: 8 }}
                  {...(Platform.OS === "web" ? { onKeyDown: ratingKey } : {})}
                >
                  {ratings.map((r, i) => (
                    <Pressable
                      key={r}
                      accessibilityRole="radio"
                      accessibilityLabel={r}
                      aria-checked={rating === r}
                      accessibilityState={{
                        checked: rating === r,
                        disabled: busy,
                      }}
                      disabled={busy}
                      onPress={() => void onRate(r)}
                      {...(Platform.OS === "web"
                        ? {
                            tabIndex:
                              rating === r ||
                              (!ratings.includes(rating || "") && i === 0)
                                ? 0
                                : -1,
                          }
                        : {})}
                      style={({ pressed }) => [
                        s.rating,
                        rating === r && s.ratingSelected,
                        pressed && { opacity: 0.65 },
                      ]}
                    >
                      <Text style={s.body}>{r}</Text>
                      <View
                        style={[
                          s.radio,
                          rating === r && { borderColor: p.accent },
                        ]}
                      >
                        {rating === r && <View style={s.radioDot} />}
                      </View>
                    </Pressable>
                  ))}
                </View>
                {!!rating && (
                  <View accessibilityLiveRegion="polite" aria-live="polite">
                    <Text style={s.body}>
                      {difficult
                        ? "Det er gemt. Tag en pause. I kan vende tilbage og gøre øvelsen lettere, når det passer jer."
                        : "Det er gemt. I bestemmer selv, om I vil fortsætte eller holde pause."}
                    </Text>
                  </View>
                )}
              </View>
            )}
            {!difficult && onNext && (
              <Action
                secondary
                label="Tilbage til Hjem"
                onPress={onJourney}
                busy={busy}
              />
            )}
            <Action
              secondary
              label={
                item.kind === "exercise"
                  ? "Se øvelsen igen"
                  : "Tilbage til artiklen"
              }
              onPress={onRepeat}
              busy={busy}
            />
          </>
        ) : active ? (
          <>
            <Text accessibilityRole="header" style={s.activeTitle}>
              {item.title}
            </Text>
            <View style={s.stepHeader}>
              <Text style={s.stepLabel}>
                Trin {currentStep! + 1} af {item.steps.length}
              </Text>
              <View
                accessibilityRole="progressbar"
                accessibilityLabel="Øvelsens trin"
                aria-valuemin={0}
                aria-valuemax={item.steps.length}
                aria-valuenow={currentStep! + 1}
                accessibilityValue={{
                  min: 0,
                  max: item.steps.length,
                  now: currentStep! + 1,
                }}
                style={s.steps}
              >
                {item.steps.map((_, i) => (
                  <View
                    key={i}
                    style={[
                      s.step,
                      i <= currentStep! && { backgroundColor: p.accent },
                    ]}
                  />
                ))}
              </View>
            </View>
            <Text style={s.instruction}>{item.steps[currentStep!]}</Text>
            <Text style={s.note}>
              Jeres trin er gemt. Hold pause, hvis hunden ikke har lyst til at
              være med.
            </Text>
            {currentStep! > 0 && (
              <Action
                secondary
                label="Forrige trin"
                onPress={() => void onStep(currentStep! - 1)}
                busy={busy}
              />
            )}
          </>
        ) : (
          <>
            <Text
              accessibilityRole="header"
              style={[
                s.title,
                height < 650 && s.compactTitle,
                inlineStart && s.largeTextTitle,
              ]}
            >
              {item.title}
            </Text>
            <Text style={item.kind === "article" ? s.articleLead : s.body}>
              {item.purpose}
            </Text>
            {item.kind === "exercise" ? (
              <>
                <View style={s.metadata}>
                  <View style={s.metadataRow}>
                    <Text style={s.metaLabel}>Sted</Text>
                    <Text style={s.metadataValue}>{item.place}</Text>
                  </View>
                  <View style={s.metadataRow}>
                    <Text style={s.metaLabel}>Du skal bruge</Text>
                    <Text style={s.metadataValue}>{item.equipment}</Text>
                  </View>
                </View>
                {item.id === "name" && (
                  <View style={s.illustration}>
                    <Image
                      source={astaArtwork.training}
                      resizeMode="contain"
                      style={{ width: "100%", height: 190 }}
                      accessibilityLabel="En stående maltipoo retter opmærksomheden mod sin ejer."
                      testID="name-lesson-art"
                    />
                    <Text style={s.meta}>
                      Et lille øjebliks opmærksomhed er nok.
                    </Text>
                  </View>
                )}
                <Text style={s.body}>
                  Beløn frivillig deltagelse. I kan stoppe og vende tilbage til
                  øvelsen når som helst.
                </Text>
              </>
            ) : (
              item.body.map((paragraph, i) => (
                <React.Fragment key={i}>
                  <Text style={s.articleBody}>{paragraph}</Text>
                  {item.id === "pause" && i === 1 && (
                    <Image
                      source={astaArtwork.rest}
                      resizeMode="contain"
                      style={{ width: "100%", height: 130 }}
                      accessibilityLabel="En cremefarvet maltipoo hviler uforstyrret med hovedet på forpoterne."
                    />
                  )}
                </React.Fragment>
              ))
            )}
          </>
        )}
        <Text style={s.editorial}>
          Foreløbigt Asta-indhold · afventer hundefaglig gennemgang.
        </Text>
        {((!success && item.kind === "article") || inlineStart) && (
          <View style={s.articleEnd}>
            <Action label={primaryLabel} onPress={primaryAction} busy={busy} />
          </View>
        )}
      </ScrollView>
      {(item.kind === "exercise" || success) && !inlineStart && (
        <View style={s.footer}>
          <Action
            label={primaryLabel}
            onPress={primaryAction}
            busy={busy}
            detail={
              success && !difficult && onNext && nextItem
                ? `${nextItem.kind === "article" ? "Artikel" : "Øvelse"} · ${nextItem.title}`
                : undefined
            }
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: p.paper },
  header: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  back: { minHeight: 44, justifyContent: "center", paddingRight: 12 },
  backText: { fontSize: 15, color: p.ink },
  content: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 28,
    gap: 24,
  },
  title: {
    fontFamily: serif,
    fontSize: 36,
    lineHeight: 41,
    color: p.ink,
    letterSpacing: -0.8,
  },
  compactContent: { paddingTop: 16, gap: 16 },
  compactTitle: { fontSize: 28, lineHeight: 33, letterSpacing: -0.4 },
  largeTextTitle: { fontSize: 17, lineHeight: 23, letterSpacing: 0 },
  activeTitle: {
    fontSize: 16,
    lineHeight: 23,
    color: p.secondary,
  },
  sectionTitle: {
    fontFamily: serif,
    fontSize: 25,
    lineHeight: 31,
    color: p.ink,
  },
  body: { fontSize: 17, lineHeight: 26, color: p.ink },
  articleLead: { fontSize: 19, lineHeight: 29, color: p.ink },
  articleBody: { fontSize: 18, lineHeight: 29, color: p.ink },
  articleEnd: { borderTopWidth: 1, borderColor: p.line, paddingTop: 20 },
  instruction: { fontSize: 25, lineHeight: 35, color: p.ink },
  meta: { fontSize: 13, lineHeight: 19, color: p.secondary, flexShrink: 1 },
  note: {
    fontSize: 14,
    lineHeight: 22,
    color: p.secondary,
    borderTopWidth: 1,
    borderTopColor: p.line,
    paddingTop: 20,
  },
  metadata: { borderTopWidth: 1, borderColor: p.line },
  illustration: { gap: 10 },
  metadataRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: p.line,
    flexDirection: "row",
    gap: 12,
  },
  metaLabel: { fontSize: 13, color: p.secondary, lineHeight: 25, width: 80 },
  metadataValue: { fontSize: 17, lineHeight: 25, color: p.ink, flex: 1 },
  stepHeader: { gap: 12 },
  stepLabel: {
    fontSize: 13,
    color: p.accent,
    fontWeight: "600",
    lineHeight: 19,
  },
  steps: { flexDirection: "row", gap: 5 },
  step: { flex: 1, height: 3, backgroundColor: p.line },
  footer: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderColor: p.line,
    backgroundColor: p.paper,
  },
  action: {
    minHeight: 52,
    borderRadius: 7,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: "row",
    gap: 14,
    alignItems: "center",
    justifyContent: "space-between",
  },
  primaryAction: { backgroundColor: p.ink },
  secondaryAction: {
    borderBottomWidth: 1,
    borderColor: p.line,
    borderRadius: 0,
    paddingHorizontal: 0,
  },
  actionText: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "600",
    flexShrink: 1,
  },
  ratingBlock: { gap: 14 },
  rating: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: p.line,
    borderRadius: 7,
  },
  ratingSelected: { backgroundColor: p.wash, borderColor: p.accent },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: p.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: p.accent,
  },
  editorial: { fontSize: 12, lineHeight: 18, color: p.secondary },
});
