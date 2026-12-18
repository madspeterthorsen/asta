import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useLibrary } from "../kb/useLibrary";
import { practiceContext, variantName } from "./practiceContext";
import { lessonBack } from "../chat/chatNavigation";
import { CompareAttempts } from "./CompareAttempts";
import {
  ratings,
  pauseTraining,
  nowStamp,
  today,
  type Attempt,
  type Data,
} from "./model";
import { Chip, Field, wrap, box, type Update } from "./Journal";
import { variations, type Edition } from "./coaching";
import { BackHandler } from "react-native";
import { personalize as forDog } from "./model";
import { AppText as Text } from "./Typography";
import MatScreen from "./MatScreen";
import LeashVideo from "./LeashVideo";
import { Disc } from "./visual";
import { useFocusEffect } from "expo-router";
import { images } from "./content";
import { C } from "./ui";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useAppForeground, useReducedMotion } from "../../components/motion";

import { exerciseText, type LessonId } from "./knowledge";
export type { LessonId } from "./knowledge";
import type { Feedback } from "./model";
export const LESSONS = Object.fromEntries(
  Object.entries(exerciseText).map(([id, lesson]) => [
    id,
    { ...lesson, image: images[id as LessonId] },
  ]),
) as Record<LessonId, (typeof exerciseText)[LessonId] & { image: number }>;
type LessonData = (typeof LESSONS)[LessonId];
const biteTips = [
  "Det hjalp at holde tøjet stille.",
  "Det hjalp at tilbyde legetøj.",
  "Det hjalp at holde en pause.",
];

export default function Lesson({
  id,
  onBack,
  backRef,
  onComplete,
  gentle: fallback = false,
  data,
  update,
  edition,
  fromChat = false,
  onAsk,
  dogName = "Asta",
  gender = "Hun",
}: {
  id: LessonId;
  onBack: () => void;
  backRef?: React.Ref<() => void>;
  data?: Data;
  update?: Update;
  edition?: Edition;
  onComplete: (feedback: Feedback, details?: Attempt) => void;
  gentle?: boolean;
  fromChat?: boolean;
  onAsk?: (step: number) => void;
  dogName?: string;
  gender?: string;
}) {
  const name = dogName.trim() || "Asta";
  const personalize = (text: string) => forDog(text, { name, gender });
  const possessive = personalize("Astas");
  const savingNow = useRef(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [continued, continuing] = useState(false);
  const [confirmRestart, askRestart] = useState(false);
  const draft = data?.drafts?.[id];
  // Keep the original place on saved attempts. New attempts have no location.
  const [place, where] = useState(draft?.place ?? "Ikke angivet"),
    [note, write] = useState(draft?.note ?? ""),
    [level, pick] = useState(
      () => draft?.level ?? practiceContext(data, id, place, edition).level,
    ),
    [stopping, stop] = useState(false),
    [resume, restore] = useState(!!draft);
  const variation =
    (resume || continued) && draft?.variation
      ? draft.variation
      : (edition?.body ?? variations[id][level]);
  const { advice, other, otherLabel } = practiceContext(
    data,
    id,
    place,
    edition,
    level,
  );
  const [full, normal] = useState(false);
  const gentle =
    level === 0 &&
    !full &&
    ((resume || continued) && draft?.short !== undefined
      ? draft.short
      : (advice?.gentle ?? fallback));
  const library = useLibrary();
  const [source] = React.useState(() => {
    const row = library.find(
      (r) =>
        r.slug === id &&
        r.doc.kind === "exercise" &&
        (!draft || draft.step < r.doc.steps!.length),
    );
    return row && id !== "settle"
      ? ({ ...LESSONS[id], ...row.doc, image: LESSONS[id].image } as LessonData)
      : LESSONS[id];
  });

  const lesson: LessonData = {
    ...source,
    title: personalize(source.title),
    intro: personalize(source.intro),
    supplies: source.supplies.map(personalize),
    steps: (gentle ? source.steps.slice(0, 1) : source.steps).map((item) => ({
      title: personalize(item.title),
      body: personalize(
        (id === "alone" && item === source.steps[1] ? variation : item.body) +
          (gentle
            ? id === "name"
              ? " Når hun kigger på dig, siger du “dygtig” og giver straks en lille godbid. Én god gentagelse er nok i dag."
              : " Det er nok at prøve dette første, lille skridt i dag. Stop, mens hun stadig er rolig, og giv plads til en pause."
            : ""),
      ),
    })),
    note: personalize(
      gentle
        ? "I tager kun det første skridt. Der er ingen grund til at gå videre i dag. Hvis hun bliver urolig, så stop og prøv igen en anden gang."
        : source.note,
    ),
  };
  const lastBiteTip =
    id === "bitework" && data
      ? [...data.completed]
          .reverse()
          .find(
            (entry) =>
              entry.id === "bitework" && biteTips.includes(entry.note ?? ""),
          )
      : undefined;
  const biteHelp = id === "bitework" && (
    <View style={[s.note, { marginBottom: 16 }]}>
      <Text accessibilityRole="header" style={s.overviewTitle}>
        Bider {name} i tøjet lige nu?
      </Text>
      <Text style={s.body}>
        Stå stille. Lad ærmet eller buksebenet hænge løst uden at trække. Tilbyd
        et langt, blødt stykke legetøj. Ros roligt, når {name} vælger det.
        Bliver legen for vild, så hold en pause.
      </Text>
      {lastBiteTip && (
        <Text style={s.overviewTitle}>
          Sidst du gemte et råd
          {"\n"}
          {lastBiteTip.note}
        </Text>
      )}
    </View>
  );
  // Step zero is the old location/preparation screen. The clips start at one.
  const walk =
    id === "leash" &&
    !edition &&
    source.steps.length === exerciseText.leash.steps.length &&
    source.steps.every(
      (item, i) =>
        item.title === exerciseText.leash.steps[i].title &&
        item.body === exerciseText.leash.steps[i].body,
    );
  const initialStep = walk && !resume ? 1 : -1;
  const [playerReady, setPlayerReady] = useState(false);
  const [step, setStep] = useState(initialStep);
  const { top, bottom } = useSafeAreaInsets();
  const [focused, setFocused] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const reduced = useReducedMotion();
  const foreground = useAppForeground();
  const opacity = useRef(new Animated.Value(1)).current;
  const scroll = useRef<ScrollView>(null);
  const done =
    id === "settle"
      ? step >= 3
      : walk && gentle
        ? step > 1
        : step >= lesson.steps.length;
  const showWalk = walk && step > 0 && !done && !resume;
  useEffect(() => {
    if (!showWalk || stopping) setPlayerReady(false);
  }, [showWalk, stopping]);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (reduced || !foreground || !focused) {
      opacity.setValue(1);
      return;
    }
    opacity.setValue(0);
    const transition = Animated.timing(opacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    });
    transition.start();
    return () => {
      transition.stop();
      opacity.setValue(1);
    };
  }, [step, reduced, foreground, focused, opacity]);
  const buttonStyle = ({ pressed }: { pressed: boolean }) => [
    s.primary,
    pressed && { opacity: 0.86, transform: [{ scale: reduced ? 1 : 0.985 }] },
  ];
  const [matStage, stage] = useState(0);

  const snapshot = (): Attempt => ({
    date: today(),
    id,
    at: nowStamp(),
    firstDraftAt:
      continued && draft ? (draft.firstDraftAt ?? draft.at) : undefined,
    step: done
      ? id === "settle"
        ? 3
        : lesson.steps.length
      : id === "settle"
        ? matStage
        : Math.max(0, step),
    place,
    note,
    level,
    variation,
    short: gentle,
    edition:
      (resume || continued) && draft
        ? draft.edition
        : edition
          ? edition.title + " · v" + edition.version
          : undefined,
  });
  const leave = () => {
    const active =
      !!update && !resume && (step >= 0 || (id === "settle" && matStage > 0));
    switch (lessonBack(savingNow.current, stopping, active)) {
      case "wait":
        return;
      case "resume":
        if (id === "settle" && !done) setStep(matStage);
        stop(false);
        return;
      case "confirm":
        stop(true);
        return;
      case "leave":
        onBack();
    }
  };
  // Android routes Back to the chat Modal instead of the native BackHandler.
  React.useImperativeHandle(backRef, () => leave);
  useEffect(() => {
    if (fromChat) return;
    const h = BackHandler.addEventListener("hardwareBackPress", () => {
      leave();
      return true;
    });
    return () => h.remove();
  });
  const save = async (mode: "draft" | "stop" | "discard") => {
    if (!update || savingNow.current) return;
    savingNow.current = true;
    const a = snapshot();
    setSaving(true);
    setSaveError(false);
    try {
      if (await update((d) => pauseTraining(d, a, mode))) onBack();
      else setSaveError(true);
    } catch {
      setSaveError(true);
    } finally {
      savingNow.current = false;
      setSaving(false);
    }
  };
  if (stopping)
    return (
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.scroll}
      >
        <Text style={s.title}>Stop her?</Text>
        <Text style={s.body}>Kun afsluttede øvelser tæller i planen.</Text>
        <View style={box}>
          <Field
            label="Hvad skete der? (valgfrit)"
            value={note}
            onChange={write}
          />
          {saving ? (
            <Text accessibilityLiveRegion="polite" style={s.body}>
              Gemmer…
            </Text>
          ) : (
            <>
              <Chip
                active
                label="Fortsæt senere"
                press={() => void save("draft")}
              />
              <Chip
                label="Gem som afbrudt forsøg"
                press={() => void save("stop")}
              />
              {saveError && (
                <Text accessibilityRole="alert" style={s.body}>
                  Kunne ikke gemme. Prøv igen, eller gå tilbage til øvelsen.
                </Text>
              )}
              <Chip label="Kassér forsøg" press={() => void save("discard")} />
              <Chip label="Tilbage til øvelsen" press={leave} />
            </>
          )}
        </View>
      </ScrollView>
    );
  const comparison = data ? (
    <CompareAttempts
      key={id}
      data={data}
      id={id}
      place={place}
      variation={variation}
    />
  ) : null;
  const choice = (
    <View style={{ ...box, marginTop: 0, marginBottom: 20 }}>
      {resume && draft ? (
        <>
          <Text style={s.overviewTitle}>
            Kladde fra {draft.date.split("-").reverse().join(".")}
          </Text>
          {confirmRestart && (
            <Text accessibilityRole="alert" style={s.body}>
              Hvis du starter forfra, bliver denne kladde slettet.
            </Text>
          )}
          {confirmRestart ? (
            <Chip
              label="Behold kladden"
              press={() => {
                if (!savingNow.current) askRestart(false);
              }}
            />
          ) : (
            <>
              <Chip
                active
                label="Fortsæt forsøget"
                press={() => {
                  if (savingNow.current) return;
                  if (id === "settle") stage(draft.step);
                  setStep(walk ? Math.max(1, draft.step) : draft.step);
                  continuing(true);
                  restore(false);
                }}
              />
              <Chip label="Start forfra" press={() => askRestart(true)} />
            </>
          )}
          {confirmRestart && (
            <Chip
              label={saving ? "Gemmer…" : "Slet kladde og start forfra"}
              press={async () => {
                if (savingNow.current || !update) return;
                savingNow.current = true;
                setSaving(true);
                setSaveError(false);
                try {
                  if (
                    !(await update((d) => pauseTraining(d, draft, "discard")))
                  ) {
                    setSaveError(true);
                    return;
                  }
                } catch {
                  setSaveError(true);
                  return;
                } finally {
                  savingNow.current = false;
                  setSaving(false);
                }
                restore(false);
                where("Ikke angivet");
                pick(practiceContext(data, id, "Ikke angivet", edition).level);
                setStep(walk ? 1 : -1);
                write("");
                askRestart(false);
              }}
            />
          )}
          {saveError && (
            <Text accessibilityRole="alert" style={s.body}>
              Kladden blev ikke fjernet. Prøv igen.
            </Text>
          )}
        </>
      ) : (
        <>
          {other && (
            <Text style={s.body} accessibilityLiveRegion="polite">
              Senest · {otherLabel} ·{" "}
              {other.feedback ? ratings[other.feedback] : "Ikke vurderet"}
              {"\n"}
              {other.date.split("-").reverse().join(".")}
              {other.at ? " kl. " + other.at.slice(11, 16) : ""}
              {other.note && other !== lastBiteTip ? " · " + other.note : ""}
            </Text>
          )}
          {advice?.last?.feedback && (
            <Text style={s.body}>
              Sidst {id === "settle" ? "her" : "med denne variant"} ·{" "}
              {ratings[advice.last.feedback]}
              {advice.last.note && advice.last !== lastBiteTip
                ? " · " + advice.last.note
                : ""}
              {"\n"}
              {other
                ? ""
                : advice.last.feedback === "hard"
                  ? "Prøv en lettere udgave."
                  : advice.last.feedback === "easy" &&
                      advice.level !== (advice.last.level ?? 0)
                    ? "Klar til en ny variation?"
                    : "Gentag i samme tempo."}
            </Text>
          )}
          {advice?.gentle && (
            <Chip
              label={full ? "Vis lettere udgave" : "Vis hele øvelsen"}
              press={() => normal(!full)}
            />
          )}
          {!edition && (
            <View style={wrap}>
              {variations[id].map((v, i) => (
                <Chip
                  key={i}
                  label={
                    variantName(i) +
                    (!other &&
                    advice?.last?.feedback &&
                    i === advice.level &&
                    i !== level
                      ? " · forslag"
                      : "")
                  }
                  active={level === i}
                  press={() => pick(i)}
                />
              ))}
            </View>
          )}
          <Text style={s.overviewTitle}>{edition?.title || "I dag"}</Text>
          <Text style={s.body}>{variation}</Text>
        </>
      )}
      {comparison}
    </View>
  );
  if (id === "settle" && !done && resume)
    return (
      <ScrollView contentContainerStyle={s.scroll}>
        <Pressable accessibilityRole="button" onPress={leave} style={s.back}>
          <Text style={s.backLabel}>‹ Tilbage</Text>
        </Pressable>
        <Text style={s.title}>Ro på tæppet</Text>
        {choice}
      </ScrollView>
    );
  if (id === "settle" && !done) {
    return (
      <MatScreen
        gentle={gentle}
        active={focused && foreground}
        paddedTop
        paddedBottom={fromChat}
        key={String(step)}
        initialPage={step === 2 ? "turn" : step === 1 ? "listen" : "intro"}
        onStage={async (n) => stage(n)}
        onExit={async () => leave()}
        silent={data?.silent}
        subtitles={data?.subtitles}
        onPrefs={async (silent, subtitles) => {
          await update?.((d) => ({ ...d, silent, subtitles }));
        }}
        tip={level || edition || continued ? variation : undefined}
        offer={
          advice?.last && !edition ? variations[id][advice.level] : undefined
        }
        onVariant={async (yes) => {
          continuing(false);
          pick(yes ? (advice?.level ?? 0) : 0);
        }}

        onFinish={async () => setStep(3)}
      />
    );
  }
  if (showWalk) {
    return (
      <View
        style={{
          flex: 1,
          marginTop: -top,
          marginBottom: fromChat ? -bottom : 0,
          backgroundColor: "#11261b",
        }}
      >
        <StatusBar style="light" />
        <LeashVideo
          short={gentle}
          topInset={top}
          bottomInset={bottom}
          onReady={async () => setPlayerReady(true)}
          name={name}
          step={step}
          active={focused && foreground}
          silent={!!data?.silent}
          subtitles={!!data?.subtitles}
          onPrefs={async (silent, subtitles) => {
            await update?.((d) => ({ ...d, silent, subtitles }));
          }}
          onStop={async () => leave()}
          onBack={async () => setStep(Math.max(1, step - 1))}
          onAsk={
            onAsk
              ? async () => {
                  onAsk(step);
                }
              : undefined
          }
          onAdvance={async () => setStep(step + 1)}
          dom={{
            style: { flex: 1, backgroundColor: "#11261b" },
            allowsInlineMediaPlayback: true,
            mediaPlaybackRequiresUserAction: false,
            scrollEnabled: false,
            contentInsetAdjustmentBehavior: "never",
          }}
        />
        {!playerReady && (
          <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: "#11261b" }]}
          >
            <Image
              source={
                step === 2
                  ? require("../../../assets/training/leash/to-skridt.jpg")
                  : step === 3
                    ? require("../../../assets/training/leash/snusepause.jpg")
                    : require("../../../assets/training/leash/kontakt.jpg")
              }
              style={{ width: "100%", height: "100%" }}
              resizeMode="cover"
            />
          </View>
        )}
      </View>
    );
  }
  return (
    <View style={s.screen}>
      <View style={s.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tilbage"
          onPress={
            step > (walk ? 1 : 0) && !done ? () => setStep(step - 1) : leave
          }
          style={({ pressed }) => [s.back, pressed && { opacity: 0.5 }]}
        >
          <Text style={s.backArrow}>‹</Text>
          <Text style={s.backLabel}>Tilbage</Text>
        </Pressable>
        <Image
          source={require("../../../assets/brand/asta-logo-hvid.png")}
          accessibilityLabel="ASTA logo"
          accessible
          resizeMode="contain"
          style={{ width: 76, height: 33 }}
        />
        {onAsk && !done ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Spørg Asta om øvelsen"
            onPress={() => onAsk(step)}
            style={{ minHeight: 44, justifyContent: "center", width: 79 }}
          >
            <Text
              style={{
                color: C.green,
                fontSize: 14,
                fontWeight: "600",
                textAlign: "right",
              }}
            >
              Spørg Asta
            </Text>
          </Pressable>
        ) : (
          <View style={{ width: 76 }} />
        )}
      </View>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        ref={scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scroll}
      >
        <Animated.View style={{ opacity }}>
          {done ? (
            <>
              <Text style={s.eyebrow}>{source.topic.toUpperCase()}</Text>
              <Text
                accessibilityRole="header"
                style={[s.sectionTitle, { marginTop: 32 }]}
              >
                Hvordan gik det?
              </Text>
              <Text style={[s.body, { marginBottom: 18 }]}>
                Dit svar hjælper os med at tilpasse næste øvelse.
              </Text>
              {(
                [
                  {
                    value: "easy",
                    label: "Let",
                    detail: `${name} var tryg og godt med`,
                  },
                  { value: "okay", label: "Okay", detail: "Vi øver lidt mere" },
                  {
                    value: "hard",
                    label: "Svært",
                    detail: "Vi har brug for et mindre skridt",
                  },
                ] as const
              ).map((option) => (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: feedback === option.value }}
                  aria-checked={feedback === option.value}
                  onPress={() => setFeedback(option.value)}
                  style={[
                    s.feedback,
                    feedback === option.value && s.feedbackSelected,
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={s.feedbackTitle}>{option.label}</Text>
                    <Text style={s.feedbackDetail}>{option.detail}</Text>
                  </View>
                  <View
                    style={[
                      s.radio,
                      feedback === option.value && {
                        backgroundColor: C.green,
                        borderColor: C.green,
                      },
                    ]}
                  >
                    {feedback === option.value && (
                      <Text style={{ color: C.cream, fontSize: 13 }}>✓</Text>
                    )}
                  </View>
                </Pressable>
              ))}
              <View style={{ gap: 10 }}>
                {id === "settle" && comparison}
                {id === "bitework" && (!note || biteTips.includes(note)) && (
                  <>
                    <Text style={s.overviewTitle}>
                      Hvad hjalp med tøjet? (valgfrit)
                    </Text>
                    <Text style={s.overviewBody}>
                      Vælg ét råd, så du kan se det næste gang.
                    </Text>
                    <View style={wrap}>
                      {biteTips.map((tip) => (
                        <Chip
                          key={tip}
                          label={tip}
                          active={note === tip}
                          press={() => write(note === tip ? "" : tip)}
                        />
                      ))}
                    </View>
                  </>
                )}
                <Field
                  label="Hvad lagde du mærke til? (valgfrit)"
                  value={note}
                  onChange={write}
                />
              </View>
            </>
          ) : step >= 0 ? (
            <>
              <Text style={s.eyebrow}>
                {lesson.topic.toUpperCase()} ·{" "}
                {walk
                  ? "GØR JER KLAR"
                  : `TRIN ${step + 1} AF ${lesson.steps.length}`}
              </Text>
              <View style={s.progress}>
                {lesson.steps.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      s.progressPart,
                      index <= step && { backgroundColor: C.green },
                    ]}
                  />
                ))}
              </View>
              {biteHelp}
              {(level > 0 || !!edition) && (
                <Text style={s.stepBody}>{variation}</Text>
              )}
              <View style={s.stepArt}>
                <Image
                  source={lesson.image}
                  style={s.stepImage}
                  resizeMode="cover"
                />
              </View>
              <Text
                accessibilityRole="header"
                accessibilityLiveRegion="polite"
                style={s.title}
              >
                {lesson.steps[step].title}
              </Text>
              <Text style={s.stepBody}>{lesson.steps[step].body}</Text>
              {(!biteHelp || gentle) && (
                <View style={s.note}>
                  <Text style={s.noteTitle}>I {possessive} tempo</Text>
                  <Text style={s.noteText}>{lesson.note}</Text>
                </View>
              )}
              <Pressable
                accessibilityRole="button"
                onPress={leave}
                style={s.pause}
              >
                <Text style={s.pauseText}>Stop her</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={s.eyebrow}>
                {lesson.topic.toUpperCase()} ·{" "}
                {gentle
                  ? "ET MINDRE SKRIDT"
                  : edition
                    ? "SÆRLIG VARIANT"
                    : variantName(level).toUpperCase()}
              </Text>
              <Text accessibilityRole="header" style={s.title}>
                {gentle
                  ? "Et mindre skridt i dag"
                  : id === "name"
                    ? "Et navn. Et blik.\nEn god begyndelse."
                    : lesson.title}
              </Text>
              {biteHelp}
              <Text style={s.body}>
                {gentle
                  ? `Sidst var øvelsen lidt svær. I dag prøver du og ${name} kun det første trin. Slut, mens det stadig føles trygt.`
                  : lesson.intro}
              </Text>
              <View style={s.metadata}>
                <Text style={s.metaText}>
                  {gentle ? 1 : lesson.duration} min. sammen
                </Text>
                <View style={s.metaDot} />
                <Text style={s.metaText}>
                  {gentle
                    ? "Ét lille trin"
                    : walk
                      ? "3 trin med video"
                      : "4 små trin"}
                </Text>
              </View>
              {choice}
              <View style={s.thumbnail}>
                <Image
                  source={lesson.image}
                  resizeMode="cover"
                  style={s.thumbnailImage}
                />
                <View style={s.guideLabel}>
                  <Text style={s.guideText}>TRIN FOR TRIN</Text>
                </View>
              </View>
              <Text accessibilityRole="header" style={s.sectionTitle}>
                Det skal du bruge
              </Text>
              <View style={s.supplies}>
                {lesson.supplies.map((item) => (
                  <View style={s.supply} key={item}>
                    <View style={s.supplyDot} />
                    <Text style={s.supplyText}>{item}</Text>
                  </View>
                ))}
              </View>
              <Text accessibilityRole="header" style={s.sectionTitle}>
                Sådan gør du
              </Text>
              {lesson.steps.map((item, index) => (
                <View key={item.title} style={s.stepOverview}>
                  <View style={s.number}>
                    <Text style={s.numberText}>{index + 1}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.overviewTitle}>{item.title}</Text>
                    <Text style={s.overviewBody}>{item.body}</Text>
                  </View>
                </View>
              ))}
              {(!biteHelp || gentle) && (
                <View style={s.note}>
                  <Text style={s.noteTitle}>I {possessive} tempo</Text>
                  <Text style={s.noteText}>{lesson.note}</Text>
                </View>
              )}
            </>
          )}
        </Animated.View>
      </ScrollView>
      {!resume && (
        <View style={s.footer}>
          <Pressable
            accessibilityRole="button"
            disabled={saving || (done && !feedback)}
            accessibilityState={{
              disabled: saving || (done && !feedback),
            }}
            onPress={async () => {
              if (savingNow.current) return;
              if (done && feedback) {
                savingNow.current = true;
                setSaving(true);
                try {
                  await onComplete(feedback, snapshot());
                } finally {
                  savingNow.current = false;
                  setSaving(false);
                }
              } else setStep(step + 1);
            }}
            style={(state) => [
              buttonStyle(state),
              done && !feedback && { opacity: 0.42 },
            ]}
          >
            <Text style={s.primaryText}>
              {saving
                ? "Gemmer…"
                : done
                  ? fromChat
                    ? "Gem og gå tilbage til chatten"
                    : "Gem og afslut"
                  : step < 0
                    ? "Start øvelse"
                    : step === lesson.steps.length - 1
                      ? "Afslut øvelse"
                      : "Næste trin"}
            </Text>
            <Text style={s.primaryArrow}>{done ? "✓" : "→"}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const serif = "ASTA-Display";
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.cream, width: "100%" },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  back: {
    minHeight: 44,
    width: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  backArrow: { fontSize: 33, lineHeight: 35, color: C.dark },
  backLabel: { fontSize: 13, color: C.dark },
  brand: {
    fontFamily: serif,
    fontSize: 29,
    color: C.green,
    letterSpacing: -1.5,
  },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 28,
    maxWidth: 620,
    width: "100%",
    alignSelf: "center",
  },
  eyebrow: {
    color: C.green,
    fontSize: 10,
    letterSpacing: 1.35,
    fontWeight: "700",
    lineHeight: 17,
    marginBottom: 15,
  },
  title: {
    fontFamily: serif,
    color: C.dark,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.9,
    marginBottom: 16,
  },
  body: { color: C.muted, fontSize: 15, lineHeight: 24 },
  metadata: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 20,
    marginBottom: 24,
  },
  metaText: { color: C.muted, fontSize: 12 },
  metaDot: { width: 3, height: 3, backgroundColor: C.muted, borderRadius: 2 },
  thumbnail: {
    borderRadius: 28,
    backgroundColor: C.panel,
    overflow: "hidden",
    height: 238,
    marginBottom: 35,
  },
  thumbnailImage: { width: "100%", height: 238 },
  guideLabel: {
    position: "absolute",
    bottom: 13,
    left: 14,
    backgroundColor: C.paper,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },
  guideText: {
    color: C.muted,
    fontSize: 9,
    letterSpacing: 0.9,
    fontWeight: "600",
  },
  sectionTitle: {
    fontFamily: serif,
    fontSize: 25,
    lineHeight: 32,
    letterSpacing: -0.4,
    color: C.dark,
    marginBottom: 16,
  },
  supplies: { gap: 13, marginBottom: 36 },
  supply: { flexDirection: "row", alignItems: "center", gap: 12 },
  supplyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.green,
  },
  supplyText: { fontSize: 14, color: C.muted, flex: 1, lineHeight: 21 },
  stepOverview: { flexDirection: "row", gap: 14, paddingBottom: 25 },
  number: {
    width: 29,
    height: 29,
    borderRadius: 15,
    backgroundColor: C.sage,
    alignItems: "center",
    justifyContent: "center",
  },
  numberText: { color: C.green, fontSize: 12, fontWeight: "600" },
  overviewTitle: {
    fontSize: 15,
    color: C.dark,
    fontWeight: "600",
    marginTop: 3,
    marginBottom: 7,
  },
  overviewBody: { fontSize: 14, lineHeight: 23, color: C.muted },
  note: {
    padding: 20,
    backgroundColor: C.panel,
    borderRadius: 24,
    marginTop: 4,
  },
  noteTitle: {
    fontSize: 12,
    color: C.muted,
    fontWeight: "700",
    marginBottom: 7,
  },
  noteText: { color: C.muted, fontSize: 13, lineHeight: 21 },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderColor: C.line,
    backgroundColor: C.cream,
  },
  primary: {
    backgroundColor: C.green,
    minHeight: 54,
    borderRadius: 30,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    width: "100%",
    maxWidth: 572,
    alignSelf: "center",
  },
  primaryText: {
    color: C.paper,
    fontSize: 14,
    fontWeight: "600",
    flexShrink: 1,
  },
  primaryArrow: { color: C.paper, fontSize: 20 },
  progress: { flexDirection: "row", gap: 6, marginTop: 4, marginBottom: 25 },
  progressPart: {
    height: 4,
    borderRadius: 2,
    backgroundColor: C.line,
    flex: 1,
  },
  stepArt: {
    alignItems: "center",
    marginBottom: 24,
    borderRadius: 28,
    backgroundColor: C.panel,
  },
  stepImage: { width: "100%", height: 215, borderRadius: 28 },
  stepBody: {
    fontSize: 17,
    lineHeight: 28,
    color: C.muted,
    marginBottom: 25,
  },
  pause: { paddingVertical: 24, alignItems: "center", minHeight: 48 },
  pauseText: {
    fontSize: 12,
    lineHeight: 20,
    color: C.muted,
    textAlign: "center",
    textDecorationLine: "underline",
  },
  completionArt: {
    alignSelf: "center",
    width: 180,
    height: 180,
    marginBottom: 28,
    borderRadius: 90,
    backgroundColor: C.panel,
    alignItems: "center",
    justifyContent: "center",
  },
  completionImage: { height: 180, width: 180, borderRadius: 90 },
  check: {
    position: "absolute",
    bottom: -8,
    right: -12,
    width: 108,
    height: 108,
    alignItems: "center",
    justifyContent: "center",
  },
  checkText: { color: C.cream, fontSize: 20 },
  feedback: {
    minHeight: 76,
    paddingVertical: 17,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 22,
    backgroundColor: C.paper,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  feedbackSelected: { backgroundColor: C.sage, borderColor: C.green },
  feedbackTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: C.dark,
    marginBottom: 5,
  },
  feedbackDetail: { fontSize: 12, lineHeight: 18, color: C.muted },
  radio: {
    borderWidth: 1,
    borderColor: C.muted,
    borderRadius: 12,
    width: 23,
    height: 23,
    alignItems: "center",
    justifyContent: "center",
  },
});
