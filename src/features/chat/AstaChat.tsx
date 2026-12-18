import { References } from "../kb/LibraryPanel";
import { useLibrary } from "../kb/useLibrary";
import { articleMap } from "../kb/library";
import { ChatDrafts, draftKey, chatFooter } from "./chatNavigation";
import { SaveAdvice } from "../astal/AdviceShelf";
import {
  BottomNav,
  CircleButton,
  Disc,
  type Destination,
} from "../astal/visual";
import React, { useEffect, useRef, useState } from "react";
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useReducedMotion } from "../../components/motion";
import type { PuppyStore } from "../account/store";
import { AppText as Text } from "../astal/Typography";
import { C, Head, Button, Icon, Touch, Copy } from "../astal/ui";
import {
  articles as baseArticles,
  images,
  type ArticleId,
} from "../astal/content";
import {
  INFO,
  personalize,
  trainingStatus,
  today,
  type Data,
} from "../astal/model";
import Lesson, { type LessonId } from "../astal/Lesson";
import {
  isLesson,
  labels,
  profileLine,
  topicLabel,
  type Focus,
} from "./advisor";
import { useConversation } from "./useConversation";

export type Entry = { source?: Focus };
export function AskAsta({
  open,
  compact = false,
}: {
  open: () => void;
  compact?: boolean;
}) {
  return (
    <Touch label="Spørg Asta" onPress={open} style={styles.entry}>
      <View style={styles.row}>
        <Image
          source={images.welcome}
          resizeMode="cover"
          style={{
            borderRadius: 18,
            width: compact ? 48 : 72,
            height: compact ? 48 : 66,
          }}
        />
        <View style={{ flex: 1, gap: 3 }}>
          <Head size={compact ? 19 : 22}>Spørg Asta</Head>
          {!compact && (
            <Copy style={{ fontSize: 14, lineHeight: 19 }}>
              Få hjælp til det, der driller
            </Copy>
          )}
        </View>
        <Icon name="arrow" size={21} color={C.green} />
      </View>
    </Touch>
  );
}

function Suggestion({ text, press }: { text: string; press: () => void }) {
  return (
    <Touch onPress={press} label={text} style={styles.chip}>
      <View style={styles.row}>
        <Text style={[styles.medium, { flex: 1 }]}>{text}</Text>
        <Text style={styles.chevron}>›</Text>
      </View>
    </Touch>
  );
}

type Props = {
  returnToLesson?: boolean;
  navigate: (item: Destination) => void;

  entry: Entry | null;
  close: () => void;
  data: Data;
  store: PuppyStore;
  error: string;
};
export function AstaChat({
  navigate,
  returnToLesson = false,
  entry,
  close,
  data,
  store,
  error,
}: Props) {
  const c = useConversation(data, store, entry?.source);
  const [article, setArticle] = useState<ArticleId | null>(null);
  const articles = articleMap(baseArticles, useLibrary());
  const [lesson, setLesson] = useState<LessonId | null>(null);
  const [privacy, setPrivacy] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const writing = useRef<TextInput>(null);
  const [drafts] = useState(() => new ChatDrafts());
  const lessonBackRef = useRef<(() => void) | null>(null);
  const following = useRef(true);
  const lastSize = useRef(0);
  const reduced = useReducedMotion();
  const { height } = useWindowDimensions();
  const personal = (s: string) => personalize(s, data.profile);
  const key = draftKey(entry?.source);
  React.useLayoutEffect(() => {
    if (!entry) return;
    const draft = drafts.switchTo(key, c.draft);
    if (draft !== undefined) {
      c.reset();
      c.setDraft(draft);
    }
    following.current = true;
  }, [entry, key]);
  const first = c.turns.length === 0;
  const line = profileLine(data, today());
  const f = c.focus,
    score =
      f && isLesson(f.topic)
        ? trainingStatus(data, f.topic).last?.feedback
        : null;
  const submit = (s: string, retry = false) => {
    following.current = true;
    Keyboard.dismiss();
    void c.send(s, retry);
  };
  function back() {
    if (article) setArticle(null);
    else if (lesson) setLesson(null);
    else if (privacy) setPrivacy(false);
    else {
      c.stop();
      Keyboard.dismiss();
      close();
    }
  }
  const [keyboard, setKeyboard] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener("keyboardDidShow", () => setKeyboard(true));
    const b = Keyboard.addListener("keyboardDidHide", () => setKeyboard(false));
    return () => {
      a.remove();
      b.remove();
    };
  }, []);
  const insets = useSafeAreaInsets();
  const main = !lesson && !article && !privacy;
  const footer = chatFooter(main, keyboard, returnToLesson);
  const top = (label: string, detail = false) => (
    <View
      style={[
        styles.top,
        {
          paddingVertical: 14,
          borderBottomWidth: 1,
          borderColor: C.line,
          gap: 12,
        },
      ]}
    >
      {detail ? (
        <CircleButton icon="back" label="Tilbage" action={back} />
      ) : (
        <Disc icon="chat" size={46} />
      )}
      <View style={{ flex: 1 }}>
        <Head size={26}>{label}</Head>
        {!detail && (
          <Copy style={{ fontSize: 13, lineHeight: 19 }}>{line}</Copy>
        )}
      </View>
      {!detail && !first && (
        <Touch
          style={{ paddingVertical: 14 }}
          onPress={() => {
            c.reset();
            following.current = true;
          }}
        >
          <Text style={styles.link}>Ny chat</Text>
        </Touch>
      )}
      {!detail && (
        <CircleButton
          label={returnToLesson ? "Luk chatten og fortsæt øvelsen" : "Luk"}
          icon={returnToLesson ? "back" : "close"}
          action={back}
        />
      )}
    </View>
  );
  const option = (q: string) => (
    <Suggestion key={q} text={q} press={() => submit(q)} />
  );
  const intro = c.intro;
  const last = c.turns.at(-1);
  const autoScroll = () => {
    if (!first && following.current)
      scroll.current?.scrollToEnd({ animated: false });
  };
  return (
    <Modal
      visible={!!entry}
      animationType={reduced ? "none" : "slide"}
      onRequestClose={() => (lesson ? lessonBackRef.current?.() : back())}
      presentationStyle="fullScreen"
    >
      <View
        style={[
          styles.area,
          {
            paddingTop: insets.top,
            paddingBottom: main && !returnToLesson ? 0 : insets.bottom,
            paddingLeft: insets.left,
            paddingRight: insets.right,
          },
        ]}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.wrap}
        >
          {lesson ? (
            <>
              {!!error && (
                <Text accessibilityRole="alert" style={styles.error}>
                  {error}
                </Text>
              )}
              <Lesson
                key={lesson}
                backRef={lessonBackRef}
                data={data}
                update={store.update}
                fromChat
                id={lesson}
                onBack={back}
                onComplete={async (feedback, details) => {
                  if (await c.finish(lesson, feedback, details)) {
                    following.current = true;
                    setLesson(null);
                  }
                }}
                dogName={data.profile.name}
                gender={data.profile.gender}
                gentle={trainingStatus(data, lesson).gentle}
              />
            </>
          ) : article ? (
            <>
              {top("Guide", true)}
              <ScrollView contentContainerStyle={styles.detail}>
                <Image
                  source={articles[article].image}
                  resizeMode="cover"
                  style={styles.hero}
                />
                <Head size={30}>{personal(articles[article].title)}</Head>
                <Copy>{personal(articles[article].intro)}</Copy>
                {articles[article].sections.map(([title, text]) => (
                  <View key={title} style={{ gap: 6 }}>
                    <Head size={20}>{personal(title)}</Head>
                    <Copy style={styles.copy}>{personal(text)}</Copy>
                  </View>
                ))}
                <Button label="Tilbage til svaret" onPress={back} />
              </ScrollView>
            </>
          ) : privacy ? (
            <>
              {top("Om dine svar", true)}
              <ScrollView contentContainerStyle={styles.detail}>
                <Head size={28}>Hvad bruger Asta?</Head>
                <Copy style={styles.copy}>
                  Du kan altid søge i appens øvelser og guider på telefonen.
                  Dine beskeder forsvinder, når du starter en ny chat eller
                  lukker appen helt.
                </Copy>
                {c.canConnect && (
                  <>
                    <Copy style={styles.copy}>
                      Når OpenAI er slået til, sendes dit spørgsmål, de sidste
                      tre besvarede beskeder, hundens navn, køn, alder, tid
                      hjemme, fokus, din erfaring med hunde og op til 100
                      træningsforsøg til Astas server hos Supabase. OpenAI
                      modtager kun de oplysninger, der bruges til svaret. Undlad
                      private oplysninger i beskeden. Svar kan indeholde fejl.
                    </Copy>
                    <Button
                      label={
                        c.online
                          ? "Brug kun guiderne"
                          : "Brug OpenAI i denne session"
                      }
                      onPress={() => {
                        c.setOnline(!c.online);
                        c.reset();
                        setPrivacy(false);
                      }}
                    />
                  </>
                )}
                <Copy>
                  Ved sygdom eller mistanke om forgiftning skal du kontakte en
                  dyrlæge.
                </Copy>
              </ScrollView>
            </>
          ) : (
            <>
              {top("Spørg Asta")}
              {entry?.source && f && (
                <View style={styles.context}>
                  <Copy>
                    {topicLabel(f, data)}
                    {score ? " · Sidst " + labels[score].toLowerCase() : ""}
                  </Copy>
                </View>
              )}
              <ScrollView
                ref={scroll}
                style={{ flex: 1 }}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={false}
                onLayout={autoScroll}
                onScroll={(e) => {
                  const n = e.nativeEvent;
                  const edge = n.contentOffset.y + n.layoutMeasurement.height;
                  following.current = edge >= n.contentSize.height - 68;
                  lastSize.current = n.contentSize.height;
                }}
                scrollEventThrottle={64}
                onContentSizeChange={(_w, h) => {
                  if (h <= lastSize.current) following.current = true;
                  autoScroll();
                }}
                contentContainerStyle={[
                  styles.conversation,
                  first && { flexGrow: 1, justifyContent: "space-between" },
                ]}
              >
                {first ? (
                  <>
                    <View style={{ gap: 14, paddingTop: 24 }}>
                      <Head size={37}>
                        {f
                          ? intro.title
                          : data.profile.owner.trim()
                            ? "Hej " +
                              data.profile.owner.trim() +
                              ", hvad sker der hos jer?"
                            : "Hvad sker der hos jer?"}
                      </Head>
                      <Copy style={{ fontSize: 16 }}>{intro.body}</Copy>
                    </View>
                    <View style={{ gap: 10, paddingTop: 24 }}>
                      {intro.prompts.map(option)}
                      {!entry?.source &&
                        option(
                          "Hvornår tissede " + data.profile.name + " sidst?",
                        )}
                    </View>
                  </>
                ) : (
                  c.turns.map((t, index) => {
                    const a = t.reply,
                      pending = t.status === "writing";
                    const id = a.exercise;
                    const stats = id ? trainingStatus(data, id) : null;
                    const source = a.article;
                    const current = t === last;
                    const title =
                      t.status === "saved"
                        ? "Gemt på profilen"
                        : t.status === "error"
                          ? "Asta  /  Forbindelsesfejl"
                          : t.status === "online" || pending
                            ? "Asta  /  OpenAI"
                            : a.kind === "health"
                              ? "Vigtigt"
                              : a.kind === "profile" || a.kind === "plan"
                                ? "Din profil"
                                : "Asta  /  På telefonen";
                    return (
                      <View key={index} style={{ gap: 14 }}>
                        {!!t.q && (
                          <View style={styles.bubble}>
                            <Text
                              selectable
                              style={[styles.copy, { color: C.cream }]}
                            >
                              {t.q}
                            </Text>
                          </View>
                        )}
                        <View
                          style={[
                            { gap: 9 },
                            t.status === "saved" && styles.saved,
                          ]}
                        >
                          <Text style={styles.kicker}>
                            {title.toUpperCase()}
                          </Text>
                          {!!t.problem && (
                            <Text
                              style={styles.error}
                              accessibilityRole="alert"
                            >
                              {t.problem}
                            </Text>
                          )}
                          <Text
                            accessibilityLiveRegion={
                              pending ? "none" : "polite"
                            }
                            selectable
                            style={[
                              styles.copy,
                              a.kind === "health" && {
                                color: C.error,
                                fontWeight: "600",
                              },
                            ]}
                          >
                            {a.text || "Jeg finder et svar til jer …"}
                          </Text>
                          {!pending && a.reference && (
                            <Text style={styles.link}>
                              {t.status === "online"
                                ? "Relevant opslag · "
                                : "Fra "}
                              {a.reference}
                            </Text>
                          )}
                          {!pending && a.referenceId && (
                            <References slug={a.referenceId} />
                          )}
                          {!pending && a.kind === "guide" && !!a.text && (
                            <SaveAdvice
                              data={data}
                              update={store.update}
                              text={a.text}
                            />
                          )}
                          {pending && (
                            <Pressable
                              onPress={c.stop}
                              accessibilityRole="button"
                              style={styles.min}
                            >
                              <Text style={styles.link}>Afbryd</Text>
                            </Pressable>
                          )}
                          {source && (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={
                                "Læs rådet " + personal(articles[source].title)
                              }
                              style={styles.min}
                              onPress={() => {
                                Keyboard.dismiss();
                                setArticle(source);
                              }}
                            >
                              <Text style={styles.link}>
                                Læs rådet · {personal(articles[source].title)} ›
                              </Text>
                            </Pressable>
                          )}
                        </View>
                        {id &&
                          stats &&
                          !(returnToLesson && id === entry?.source?.topic) && (
                            <Touch
                              label={"Start øvelse, " + INFO[id].category}
                              disabled={c.busy}
                              onPress={() => {
                                Keyboard.dismiss();
                                setLesson(id);
                              }}
                            >
                              <View style={[styles.row, styles.card]}>
                                <Image
                                  source={images[id]}
                                  resizeMode="cover"
                                  style={{ width: 78, height: 83 }}
                                />
                                <View style={{ flex: 1, gap: 3 }}>
                                  <Copy style={{ fontSize: 13 }}>
                                    Øvelse ·{" "}
                                    {stats.gentle ? 1 : INFO[id].minutes} min.
                                  </Copy>
                                  <Text style={styles.medium}>
                                    {INFO[id].category}
                                  </Text>
                                </View>
                                <Disc size={38} />
                              </View>
                            </Touch>
                          )}
                        {current && !!t.problem && (
                          <Suggestion
                            text="Prøv igen"
                            press={() => submit(t.q, true)}
                          />
                        )}
                        {current && !pending && a.prompts?.map(option)}
                      </View>
                    );
                  })
                )}
              </ScrollView>
              <View style={styles.bottom}>
                <View style={styles.inputRow}>
                  <TextInput
                    ref={writing}
                    style={styles.input}
                    placeholder="Skriv til Asta …"
                    placeholderTextColor={C.muted}
                    value={c.draft}
                    maxLength={600}
                    onChangeText={c.setDraft}
                    multiline
                    accessibilityLabel="Skriv til Asta"
                    returnKeyType="send"
                    submitBehavior="submit"
                    onSubmitEditing={() => submit(c.draft)}
                    editable={!c.busy}
                    onFocus={autoScroll}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Send besked"
                    disabled={!c.draft.trim() || c.busy}
                    accessibilityState={{ disabled: !c.draft.trim() || c.busy }}
                    onPress={() => submit(c.draft)}
                    style={[
                      styles.send,
                      !!c.draft.trim() &&
                        !c.busy && { backgroundColor: C.green },
                    ]}
                  >
                    <View style={{ transform: [{ rotate: "-90deg" }] }}>
                      <Icon
                        name="arrow"
                        size={23}
                        color={c.draft.trim() && !c.busy ? C.paper : C.green}
                      />
                    </View>
                  </Pressable>
                </View>
                {c.draft.length > 550 && (
                  <Text style={styles.caption}>
                    {c.draft.length} af 600 tegn
                  </Text>
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Om svar og personlige oplysninger"
                  disabled={c.busy}
                  onPress={() => setPrivacy(true)}
                  style={styles.mode}
                >
                  <Text style={styles.caption}>
                    {c.canConnect
                      ? c.online
                        ? "OpenAI · Del kun testdata"
                        : "Brug OpenAI"
                      : "På telefonen"}{" "}
                    · Asta kan tage fejl · Om svarene ›
                  </Text>
                </Pressable>
              </View>
            </>
          )}
        </KeyboardAvoidingView>
        {footer === "resume" && (
          <Touch
            onPress={back}
            style={{
              alignItems: "center",
              justifyContent: "center",
              minHeight: 50,
              backgroundColor: C.sage,
            }}
          >
            <Text style={styles.link}>Tilbage til øvelsen</Text>
          </Touch>
        )}
        {footer === "tabs" && (
          <BottomNav
            active="Chat"
            go={(item) => {
              if (item !== "Chat") {
                back();
                navigate(item);
              }
            }}
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1, backgroundColor: C.cream },
  wrap: { flex: 1, width: "100%", maxWidth: 680, alignSelf: "center" },
  entry: {
    marginTop: 18,
    backgroundColor: C.sage,
    borderRadius: 21,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 13 },
  top: {
    paddingHorizontal: 20,
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  action: { minHeight: 46, width: 76, justifyContent: "center" },
  link: { fontSize: 15, lineHeight: 21, fontWeight: "600", color: C.green },
  min: { minHeight: 44, justifyContent: "center" },
  context: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    paddingVertical: 8,
    paddingHorizontal: 20,
    backgroundColor: C.sage,
  },
  detail: { padding: 23, gap: 21, paddingBottom: 46 },
  conversation: { paddingHorizontal: 22, paddingVertical: 18, gap: 27 },
  medium: { fontSize: 16, lineHeight: 22, fontWeight: "600", color: C.dark },
  copy: { fontSize: 17, lineHeight: 25, color: C.dark },
  chip: {
    backgroundColor: C.paper,
    borderRadius: 17,
    borderColor: C.line,
    borderWidth: 1,
    paddingHorizontal: 17,
    paddingVertical: 10,
    minHeight: 53,
    justifyContent: "center",
  },
  chevron: { color: C.green, fontSize: 26, lineHeight: 29 },
  hero: { alignSelf: "center", width: "100%", height: 215, borderRadius: 18 },
  bubble: {
    paddingHorizontal: 18,
    paddingVertical: 13,
    backgroundColor: C.green,
    maxWidth: "86%",
    alignSelf: "flex-end",
    borderRadius: 22,
    borderBottomRightRadius: 5,
    marginBottom: 8,
  },
  kicker: {
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.04,
    fontWeight: "600",
    color: C.green,
  },
  error: { fontSize: 15, color: C.error, lineHeight: 22 },
  saved: { padding: 17, borderRadius: 15, backgroundColor: C.sage },
  card: {
    overflow: "hidden",
    paddingRight: 12,
    gap: 13,
    backgroundColor: C.paper,
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: 20,
  },
  bottom: { paddingHorizontal: 17, paddingTop: 6, backgroundColor: C.cream },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 60,
    backgroundColor: C.paper,
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: 30,
    paddingLeft: 18,
    paddingRight: 7,
    paddingVertical: 6,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    paddingRight: 8,
    fontSize: 16,
    maxHeight: 122,
    lineHeight: 22,
    color: C.dark,
    fontFamily: "ASTA-Body",
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.sage,
  },
  mode: { minHeight: 44, justifyContent: "center" },
  caption: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 17,
    textAlign: "center",
  },
});
