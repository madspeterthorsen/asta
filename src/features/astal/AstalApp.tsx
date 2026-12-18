import { articleMap } from "../kb/library";
import { GuideRow } from "./GuideRow";
import {
  categoryIcons,
  guideIcon,
  matchesLibrary,
  type Category,
} from "../kb/guideTopics";
import { LibraryPanel, References } from "../kb/LibraryPanel";
import { useLibrarySync } from "../kb/useLibrary";
import { exerciseAction } from "./navigationState";
import { Handover, type HandoverSession } from "./Handover";
import { AdviceShelf } from "./AdviceShelf";
import { ReminderSettings, useReminder } from "./Reminder";
import { Chip, box, Journal } from "./Journal";
import { Daily, FamilyTasks, ScheduleExercise } from "./Day";
import { matches, type Attempt } from "./model";
import { useCatalog } from "./Catalog";
import type { Edition } from "./coaching";
import {
  HomeOverview,
  Practice,
  Week,
  Memories,
  type DashboardSession,
} from "./Dashboard";
import { dailyGoal, goalLabel, nextOrder, shiftDay } from "./model";
import { router, useLocalSearchParams } from "expo-router";
import { AskAsta, AstaChat, type Entry } from "../chat/AstaChat";
import { useDogPhoto, PhotoField } from "../account/DogPhoto";
import { AccountGate, type ActiveDog } from "../account/AccountGate";
import { ProfileWizard, homes } from "../account/Profile";
import { HomeTip, SavedAdvice } from "./HomeSections";
import {
  BottomNav,
  Section,
  Hero,
  Logo,
  CircleButton,
  Rail,
  Feature,
  Journey,
  type Destination,
  possessive,
} from "./visual";
import { DogAvatar } from "../account/DogPhoto";
import { AppText as Text } from "./Typography";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  Modal,
  Platform,
  ScrollView,
  Switch,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useReducedMotion } from "../../components/motion";
import Program from "./Program";
import Lesson, { type LessonId } from "./Lesson";
import {
  Art,
  Button,
  C,
  Copy,
  EditorialRow,
  Eyebrow,
  Head,
  Icon,
  S,
  Touch,
  serif,
} from "./ui";
import {
  INFO,
  today,
  puppyAge,
  startingPlan,
  changeDay,
  recordTraining,
  personalize,
  type Feedback,
} from "./model";
import {
  articles as baseArticles,
  images,
  programs,
  type ArticleId,
} from "./content";

type Tab = "Hjem" | "Udforsk" | "Rejse" | "Fremskridt" | "Profil";

const categories = Object.keys(categoryIcons) as Category[];
const lessonArt = (id: LessonId) => images[id];

export default function AstalApp() {
  return <AccountGate>{(dog) => <DogApp {...dog} />}</AccountGate>;
}

function DogApp({ store, data, error, panel, status, photoKey }: ActiveDog) {
  const update = store.update;
  const catalog = useCatalog();
  const library = useLibrarySync();
  const articles = articleMap(baseArticles, library);
  const reminder = useReminder(photoKey);
  const [edition, setEdition] = useState<Edition>();

  const personal = (str: string) => personalize(str, data.profile);
  const savingLesson = useRef(false);
  const [planOrigin, setOrigin] = useState<Tab>("Rejse");
  const [moreHome, toggleHome] = useState(false);
  const [tab, setTab] = useState<Tab>("Hjem");
  const [lesson, setLesson] = useState<LessonId | null>(null);
  const [program, setProgram] = useState<number | null>(null);
  const [article, setArticle] = useState<ArticleId | null>(null);
  const [chat, setChat] = useState<Entry | null>(null);
  const [plan, setPlan] = useState(false),
    [finding, setFinding] = useState(false);
  const dashboard = useRef<DashboardSession>({}).current;
  const planDashboard = useRef<DashboardSession>({}).current;
  const handover = useRef<HandoverSession>({}).current;
  const [quick, setQuick] = useState<"Dagbog" | "Ny tur" | "Pasning" | null>(
    null,
  );
  const fullBleed =
    !quick &&
    !plan &&
    !finding &&
    !article &&
    !lesson &&
    program === null &&
    tab !== "Profil";
  const [editing, setEditing] = useState(false);
  const [query, setQuery] = useState("");
  const [group, selectGroup] = useState<TrainingSection>();
  const [category, setCategory] = useState("Alle");
  const [planDay, setPlanDay] = useState<"I dag" | "I morgen" | "Historik">(
    "I dag",
  );
  const [notice, setNotice] = useState("");
  const [, refreshDate] = useState(0);
  const { width, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scroll = useRef<ScrollView>(null);
  const positions = useRef(new Map<string, number>()).current;
  const page =
    quick ??
    (article
      ? "article:" + article
      : program !== null
        ? "program:" + program
        : plan
          ? "plan"
          : finding
            ? "search"
            : tab);
  const shade = useRef(new Animated.Value(0)).current;
  React.useLayoutEffect(() => {
    if (lesson) return;
    const y = positions.get(page) ?? 0;
    shade.setValue(Math.min(1, y / 90));
    const frame = requestAnimationFrame(() =>
      scroll.current?.scrollTo({ y, animated: false }),
    );
    return () => cancelAnimationFrame(frame);
  }, [page, lesson]);
  const reduced = useReducedMotion();
  const entrance = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const t = setInterval(() => refreshDate((x) => x + 1), 60000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(t);
  }, [notice]);
  const date = today();
  useEffect(() => {
    if (data.planDate !== date || data.diary.date !== date)
      void update((old) => changeDay(old, date));
  }, [date, data.planDate, data.diary.date, update]);
  const photo = useDogPhoto(photoKey);
  const name = data.profile.name;
  const {
    weeks: age,
    daysHome,
    label: ageLabel,
  } = puppyAge(data.profile, date);

  const adaptations = new Set<LessonId>();
  for (const entry of data.completed) {
    if (entry.feedback === "hard") adaptations.add(entry.id);
    else adaptations.delete(entry.id);
  }
  const gentle = (id: LessonId) => adaptations.has(id);
  const duration = (id: LessonId) => (gentle(id) ? 1 : INFO[id].minutes);
  const todays = data.completed.filter((x) => x.date === date);
  const completed = (id: LessonId) => todays.some((x) => x.id === id);
  const dayIds =
    !data.profile.home || data.off === date
      ? []
      : data.order.filter((id) => !data.postponed.includes(id));
  const next = dayIds.find((id) => !completed(id));
  const tomorrowIds = data.profile.home
    ? nextOrder(data, shiftDay(date, 1))
    : [];
  const search = query.trim().toLowerCase();
  // The unfiltered view is a short selection. Typing searches the entire library.
  const training = category === "Træning" && !search;
  useEffect(() => {
    if (!training) selectGroup(undefined);
  }, [training]);
  const curated = category === "Alle" && !search;
  const filteredPrograms = curated
    ? []
    : programs.filter(
        (p) =>
          (
            p.title +
            " " +
            p.sub +
            " " +
            INFO[p.lesson].category +
            " " +
            INFO[p.lesson].title +
            " " +
            INFO[p.lesson].area
          )
            .toLowerCase()
            .includes(search) &&
          (category === "Alle" ||
            category === "Træning" ||
            (category === "Socialisering" && p.lesson === "socialization") ||
            (category === "Gåture" && ["recall", "leash"].includes(p.lesson)) ||
            (category === "Søvn & ro" && p.lesson === "settle") ||
            (category === "Hverdagen" &&
              ["toilet", "alone"].includes(p.lesson))),
      );
  const filteredArticles = curated
    ? []
    : (
        Object.entries(articles) as [ArticleId, (typeof articles)[ArticleId]][]
      ).filter(
        ([, a]) =>
          (a.title + " " + a.intro)
            .replaceAll("Asta", name)
            .toLowerCase()
            .includes(search) &&
          (category === "Alle" ||
            category === a.category ||
            (category === "Sund udvikling" && a.category === "Søvn & ro")),
      );

  const hard = data.completed
    .slice()
    .reverse()
    .find((x) => adaptations.has(x.id));
  const activeDays = new Set(data.completed.map((x) => x.date)).size;
  const minutes = data.completed.reduce((sum, x) => sum + x.minutes, 0);
  useEffect(() => {
    entrance.setValue(reduced ? 1 : 0);
    Animated.timing(entrance, {
      toValue: 1,
      duration: reduced ? 0 : 220,
      useNativeDriver: true,
    }).start();
  }, [page, reduced]);
  const back = () => {
    if (lesson) setLesson(null);
    else if (quick) setQuick(null);
    else if (article) setArticle(null);
    else if (program !== null) setProgram(null);
    else if (plan) {
      setPlan(false);
      setNotice("");
      setTab(planOrigin);
    } else if (finding) {
      setFinding(false);
      setQuery("");
      setCategory("Alle");
    } else setTab("Hjem");
  };
  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (lesson) return false;
      if (
        quick ||
        plan ||
        finding ||
        article ||
        program !== null ||
        tab !== "Hjem"
      ) {
        back();
        return true;
      }
      return false;
    });
    return () => listener.remove();
  }, [lesson, article, program, tab, plan, finding, planOrigin, quick]);
  const selectTab = (value: Tab) => {
    if (lesson) return;
    if (page === value) {
      positions.delete(value);
      scroll.current?.scrollTo({ y: 0, animated: !reduced });
    }
    setQuick(null);
    setTab(value);
    setPlan(false);
    if (value !== "Udforsk" || finding) {
      setQuery("");
      setCategory("Alle");
      positions.delete("search");
    }
    setFinding(false);
    setProgram(null);
    setArticle(null);
    setNotice("");
  };
  const finish = async (feedback: Feedback, details?: Attempt) => {
    if (!lesson || savingLesson.current) return;
    savingLesson.current = true;
    const ok = await update((old) =>
      recordTraining(old, lesson, feedback, today(), details),
    );
    savingLesson.current = false;
    if (!ok) return;
    setLesson(null);
    setEdition(undefined);
    setNotice(
      "Gemt · " +
        INFO[lesson].category +
        " · " +
        (feedback === "hard"
          ? "Prøv et lettere forsøg næste gang."
          : feedback === "easy" && (details?.level ?? 0) < 2
            ? "En ny variation er klar."
            : "Gentag i samme tempo."),
    );
  };
  const openArticle = (id: ArticleId) => {
    setArticle(id);
  };
  const trainingRow = (id: LessonId, index: number) => {
    const done = completed(id);
    const info = INFO[id];
    return (
      <View
        key={id}
        style={{
          marginTop: 8,
          borderWidth: 1,
          borderColor: C.line,
          backgroundColor: C.paper,
          borderRadius: 14,
          padding: 5,
        }}
      >
        <Touch onPress={() => setLesson(id)} label={`Åbn ${info.category}`}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 10,
                backgroundColor: C.panel,
                justifyContent: "center",
              }}
            >
              <Art source={lessonArt(id)} style={{ height: 52 }} />
            </View>
            <View style={{ flex: 1 }}>
              <Eyebrow>{info.category}</Eyebrow>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  lineHeight: 18,
                  color: C.dark,
                }}
              >
                {personal(info.title)}
              </Text>
              <Text style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
                {done
                  ? "Gennemført i dag"
                  : `${duration(id)} min.${gentle(id) ? " · Gentag i roligt tempo" : ""}`}
              </Text>
            </View>
            <View
              style={{
                width: 26,
                height: 26,
                marginRight: 6,
                borderRadius: 13,
                backgroundColor: done ? C.sage : C.green,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon
                name={done ? "check" : "arrow"}
                size={15}
                color={done ? C.green : C.paper}
              />
            </View>
          </View>
        </Touch>
        {!done && (
          <View
            style={{
              flexDirection: "row",
              gap: 12,
              paddingLeft: 65,
              flexWrap: "wrap",
              marginTop: 8,
            }}
          >
            {index > 0 && (
              <Touch
                style={{ minHeight: 46, justifyContent: "center" }}
                label={`Flyt ${info.category} op`}
                onPress={() =>
                  update((old) => {
                    const order = [...old.order];
                    const i = order.indexOf(id);
                    const previous = order.indexOf(dayIds[index - 1]);
                    if (previous >= 0)
                      [order[previous], order[i]] = [order[i], order[previous]];
                    return { ...old, order };
                  })
                }
              >
                <Text
                  style={{ fontSize: 12, color: C.green, paddingVertical: 12 }}
                >
                  Flyt op ↑
                </Text>
              </Touch>
            )}
            <Touch
              style={{ minHeight: 46, justifyContent: "center" }}
              label={`Udsæt ${info.category}`}
              onPress={() => {
                void update((old) => ({
                  ...old,
                  postponed: [...new Set([...old.postponed, id])],
                })).then((ok) => {
                  if (ok) setNotice("Flyttet til i morgen. Der er ingen hast.");
                });
              }}
            >
              <Text
                style={{ fontSize: 12, color: C.muted, paddingVertical: 12 }}
              >
                Til i morgen
              </Text>
            </Touch>
          </View>
        )}
      </View>
    );
  };
  const navigate = (item: Destination) =>
    item === "Chat"
      ? setChat({})
      : chat && item === tab
        ? setChat(null)
        : selectTab(item);
  const openWeek = () => {
    selectTab("Fremskridt");
    positions.delete("Fremskridt");
  };
  const openPlan = () => {
    positions.delete("plan");
    setOrigin(plan ? planOrigin : tab);
    selectTab("Rejse");
    setPlanDay(
      data.profile.home && !dayIds.length && data.off !== date
        ? "I morgen"
        : "I dag",
    );
    setPlan(true);
  };
  const { widget } = useLocalSearchParams<{ widget?: string }>();
  useEffect(() => {
    if (widget === "plan" || widget === "week") {
      if (widget === "plan") openPlan();
      else openWeek();
      router.setParams({ widget: undefined });
    }
  }, [widget]);

  const start = () =>
    !data.profile.home
      ? openArticle("firstNight")
      : next
        ? setLesson(next)
        : openPlan();
  const recommendations = [
    {
      topic: "Ro",
      label: "Søvn og ro",
      image: images.alone,
      action: () => openArticle("rest"),
    },
    {
      topic: "Kontakt",
      label: "Indkald",
      image: images.recall,
      action: () => setLesson("recall"),
    },
    {
      topic: "Gåture",
      label: "På tur",
      image: images.walks,
      action: () => openArticle("walks"),
    },
    {
      topic: "Hvalpebid",
      label: "Små tænder",
      image: images.biting,
      action: () => openArticle("biting"),
    },
    {
      topic: "Mad",
      label: "Måltider",
      image: images.feeding,
      action: () => openArticle("feeding"),
    },
    {
      topic: "Renlighed",
      label: "Tisseture",
      image: images.toilet,
      action: () => openArticle("toilet"),
    },
    {
      topic: "Alene hjemme",
      label: "Alene hjemme",
      image: images.alone,
      action: () => openArticle("alone"),
    },
    {
      topic: "Socialisering",
      label: "Nye møder",
      image: images.hero,
      action: () => openArticle("socialization"),
    },
  ];
  const guides: Record<LessonId, ArticleId> = {
    settle: "rest",
    name: "arrival",
    alone: "alone",
    meal: "feeding",
    bitework: "biting",
    leash: "walks",
    recall: "walks",
    toilet: "toilet",
    handling: "rest",
    socialization: "socialization",
  };
  const priority = (topic: string) => {
    const choice = data.profile.topics.indexOf(topic);
    if (choice !== -1) return choice;
    if (!data.profile.home || (age !== null && age < 12))
      return ["Ro", "Renlighed", "Kontakt"].includes(topic) ? 10 : 11;
    return age !== null &&
      age >= 16 &&
      ["Gåture", "Socialisering", "Kontakt"].includes(topic)
      ? 10
      : 11;
  };
  recommendations.sort((a, b) => priority(a.topic) - priority(b.topic));
  const featured =
    completed("leash") && !completed("settle") ? "settle" : "leash";
  const allLessons: LessonId[] = [
    "leash",
    "settle",
    "name",
    "bitework",
    "meal",
    "alone",
    "recall",
    "toilet",
    "handling",
    "socialization",
  ];
  const hits = curated
    ? []
    : allLessons.filter(
        (id) =>
          matches(id, search) &&
          (category === "Alle" ||
            category === "Træning" ||
            (category === "Gåture" && ["recall", "leash"].includes(id)) ||
            (category === "Socialisering" && id === "socialization") ||
            (category === "Søvn & ro" && id === "settle") ||
            (category === "Hverdagen" &&
              ["meal", "bitework", "alone", "toilet"].includes(id))),
      );
  const extra = curated
    ? []
    : catalog.filter(
        (e) =>
          hits.includes(e.lesson) ||
          (category === "Alle" &&
            (e.title + " " + e.body).toLowerCase().includes(search)),
      );
  const showSearch = () => {
    setCategory("Alle");
    positions.delete("search");
    setFinding(true);
  };
  const libraryPanel = (mode: TrainingSection | "all") => (
    <LibraryPanel
      mode={mode}
      data={data}
      update={update}
      start={setLesson}
      search={search}
      category={category}
      featured={curated}
      articles={articles}
      openArticle={openArticle}
    />
  );
  const programsList = training ? (
    filteredPrograms.map((p) => (
      <GuideRow
        key={p.title}
        slug={p.lesson}
        title={p.title}
        category={personal(p.sub)}
        onPress={() => setProgram(programs.indexOf(p))}
      />
    ))
  ) : (
    <>
      {filteredPrograms.length > 0 && (
        <>
          <Head size={28}>Lær noget sammen</Head>
          <View style={{ marginTop: 20 }}>
            {filteredPrograms.map((p) => (
              <Touch
                key={p.title}
                onPress={() => setProgram(programs.indexOf(p))}
                label={`Forløb: ${p.title}`}
                style={{
                  marginBottom: 14,
                  backgroundColor: C.panel,
                  borderRadius: 22,
                  padding: 18,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Eyebrow>Træningsforløb</Eyebrow>
                    <Head size={23} style={{ marginTop: 8 }}>
                      {p.title}
                    </Head>
                    <Copy style={{ fontSize: 16, marginTop: 6 }}>
                      {personal(p.sub)}
                    </Copy>
                    <Text style={[S.link, { marginTop: 14 }]}>
                      Se forløbet →
                    </Text>
                  </View>
                  <Art
                    source={p.image}
                    style={{
                      width: width < 360 ? 64 : 88,
                      height: 110,
                    }}
                  />
                </View>
              </Touch>
            ))}
          </View>
        </>
      )}
    </>
  );
  const articlesList = (
    <>
      {!curated && (
        <View style={{ marginTop: 18 }}>
          {!training && filteredArticles.length > 0 && (
            <Head size={26} style={{ marginBottom: 14 }}>
              Lidt klogere på hvalpelivet
            </Head>
          )}
          {filteredArticles.map(([id, a]) => (
            <GuideRow
              key={id}
              slug={id}
              category={a.category}
              title={personal(a.title)}
              onPress={() => openArticle(id)}
            />
          ))}
          {!hits.length &&
            !extra.length &&
            !library.some((r) => matchesLibrary(r, search, category)) &&
            filteredArticles.length === 0 &&
            filteredPrograms.length === 0 && (
              <View style={{ marginTop: 24 }}>
                <Art
                  source={images.name}
                  style={{ height: 96 }}
                  label="Asta undersøger nysgerrigt"
                />
                <Copy>
                  Ingen resultater i denne kategori. Prøv en anden søgning eller
                  ryd filtrene.
                </Copy>
              </View>
            )}
        </View>
      )}
    </>
  );
  return (
    <SafeAreaView
      edges={fullBleed ? ["left", "right"] : ["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: C.cream }}
    >
      <StatusBar style="light" />
      <View
        style={{ flex: 1, width: "100%", maxWidth: 680, alignSelf: "center" }}
      >
        {status}
        {!!error && (
          <Text
            accessibilityRole="alert"
            style={{ padding: 16, color: C.error }}
          >
            {error}
          </Text>
        )}
        {lesson ? (
          <Lesson
            key={lesson}
            id={lesson}
            data={data}
            update={update}
            edition={edition}
            onBack={() => {
              setEdition(undefined);
              setLesson(null);
            }}
            onComplete={finish}
            onAsk={(step) =>
              setChat({
                source: { topic: lesson, step: step < 0 ? undefined : step },
              })
            }
            dogName={name}
            gentle={gentle(lesson)}
            gender={data.profile.gender}
          />
        ) : (
          <>
            <ScrollView
              key={page}
              ref={scroll}
              scrollEventThrottle={16}
              onScroll={(event) => {
                const y = Math.max(0, event.nativeEvent.contentOffset.y);
                positions.set(page, y);
                shade.setValue(Math.min(1, y / 90));
              }}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 24,
                paddingTop: fullBleed ? 0 : 8,
                paddingBottom: 36,
              }}
              automaticallyAdjustKeyboardInsets
              keyboardShouldPersistTaps="handled"
            >
              <Animated.View key={tab} style={{ opacity: entrance }}>
                {!fullBleed && (
                  <Touch
                    label="Tilbage"
                    onPress={back}
                    style={{
                      minHeight: 44,
                      justifyContent: "center",
                      alignSelf: "flex-start",
                      marginBottom: finding ? 4 : 18,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <Icon name="back" size={19} />
                      <Text style={[S.link, { fontSize: 16 }]}>Tilbage</Text>
                    </View>
                  </Touch>
                )}

                {quick === "Pasning" ? (
                  <Handover
                    data={data}
                    localKey={photoKey}
                    session={handover}
                  />
                ) : quick ? (
                  <Journal
                    data={data}
                    update={update}
                    startWalk={quick === "Ny tur"}
                  />
                ) : article ? (
                  <>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <Icon name={guideIcon(article)} size={20} />
                      <Eyebrow style={{ flex: 1 }}>
                        Til dig og {name} ·{" "}
                        {Math.max(
                          1,
                          Math.ceil(
                            JSON.stringify(articles[article].sections).split(
                              " ",
                            ).length / 180,
                          ),
                        )}{" "}
                        min. læsning
                      </Eyebrow>
                    </View>
                    <Head size={34} style={{ marginTop: 12 }}>
                      {personal(articles[article].title)}
                    </Head>
                    <Copy
                      style={{ marginTop: 18, fontSize: 17, lineHeight: 26 }}
                    >
                      {personal(articles[article].intro)}
                    </Copy>
                    <View
                      style={{
                        backgroundColor: C.panel,
                        borderRadius: 26,
                        marginTop: 26,
                      }}
                    >
                      <Art
                        source={articles[article].image}
                        style={{ height: 220 }}
                      />
                    </View>
                    <AskAsta
                      compact
                      open={() => setChat({ source: { topic: article } })}
                    />
                    {articles[article].sections.map(([title, body]) => (
                      <View key={title} style={{ marginTop: 30 }}>
                        <Head size={23}>{personal(title)}</Head>
                        <Copy
                          style={{
                            marginTop: 12,
                            color: C.dark,
                            lineHeight: 26,
                          }}
                        >
                          {personal(body)}
                        </Copy>
                      </View>
                    ))}
                    <View style={{ marginTop: 30 }}>
                      <Button
                        secondary
                        label={
                          data.saved.includes(article)
                            ? "Gemt til senere ✓"
                            : "Gem til senere"
                        }
                        onPress={() =>
                          update((old) => ({
                            ...old,
                            saved: old.saved.includes(article)
                              ? old.saved.filter((x) => x !== article)
                              : [...old.saved, article],
                          }))
                        }
                      />
                    </View>
                    <Copy style={{ fontSize: 12, marginTop: 18 }}>
                      ASTA · små skridt i en ny hverdag
                    </Copy>
                    <References slug={"guide-" + article} />
                  </>
                ) : program !== null ? (
                  <Program
                    data={data}
                    index={program}
                    onLesson={setLesson}
                    onBiting={() => openArticle("biting")}
                    completed={(id) => data.completed.some((c) => c.id === id)}
                    duration={duration}
                    personal={personal}
                  />
                ) : tab === "Hjem" ? (
                  <>
                    <Hero
                      height={288}
                      source={
                        !data.profile.home
                          ? images.alone
                          : next
                            ? lessonArt(next)
                            : images.hero
                      }
                    >
                      <View style={S.row}>
                        <Logo />
                        <View style={S.row}>
                          <CircleButton
                            label="Dagens plan"
                            icon="plan"
                            action={openPlan}
                          />
                          <Touch
                            label="Profil"
                            onPress={() => selectTab("Profil")}
                            style={{
                              borderRadius: 24,
                              borderColor: "#ffffff88",
                              borderWidth: 1,
                            }}
                          >
                            <DogAvatar uri={photo.uri} size={43} />
                          </Touch>
                        </View>
                      </View>
                      <Feature
                        home
                        tag={
                          !data.profile.home
                            ? "Inden hjemkomsten"
                            : next
                              ? exerciseAction(
                                  !!data.drafts?.[next],
                                  duration(next),
                                )
                              : "Dagens plan"
                        }
                        title={
                          !data.profile.home
                            ? "Den første nat"
                            : next
                              ? INFO[next].category
                              : dayIds.length
                                ? "Godt gået!"
                                : "En rolig dag"
                        }
                        icon={next ? "play" : "arrow"}
                        action={start}
                      />
                    </Hero>
                    {data.profile.home && (
                      <View
                        style={{
                          flexDirection: fontScale > 1.3 ? "column" : "row",
                          gap: 8,
                          marginTop: 16,
                        }}
                      >
                        {(["Dagbog", "Ny tur", "Pasning"] as const).map(
                          (name, i) => (
                            <Touch
                              key={name}
                              label={
                                name === "Pasning"
                                  ? "Pasning · Til hundepasseren"
                                  : name
                              }
                              onPress={() => {
                                positions.delete(name);
                                setQuick(name);
                              }}
                              style={{
                                flex: 1,
                                minHeight: 72,
                                justifyContent: "center",
                                paddingVertical: 10,
                                borderRadius: 18,
                                backgroundColor: C.panel,
                              }}
                            >
                              <View style={{ alignItems: "center", gap: 6 }}>
                                <Icon
                                  name={["book", "paw", "friends"][i]}
                                  size={23}
                                  color={["#ffdaaf", C.green, "#bbd9fa"][i]}
                                />
                                <Text
                                  style={{
                                    fontWeight: "600",
                                    fontSize: 14,
                                    textAlign: "center",
                                  }}
                                >
                                  {name}
                                </Text>
                              </View>
                            </Touch>
                          ),
                        )}
                      </View>
                    )}

                    {reminder.due && reminder.item && (
                      <View style={box}>
                        <Text style={S.label}>
                          {reminder.item.topic} · kl. {reminder.item.time}
                        </Text>
                        <Chip label="Set for i dag" press={reminder.dismiss} />
                      </View>
                    )}
                    <Daily
                      progress={openWeek}
                      plan={openPlan}
                      localKey={photoKey}
                      data={data}
                      update={update}
                      lesson={setLesson}
                      first={() => openArticle("arrival")}
                      help={() => {
                        selectTab("Udforsk");
                        setFinding(true);
                      }}
                    />
                    <AdviceShelf data={data} update={update} />
                    <HomeOverview
                      compact
                      openJournal={() => {
                        positions.delete("Dagbog");
                        setQuick("Dagbog");
                      }}
                      data={data}
                      date={date}
                      update={update}
                      plan={openPlan}
                      progress={openWeek}
                      journey={() => selectTab("Rejse")}
                    />
                    <Touch
                      expanded={moreHome}
                      onPress={() => toggleHome(!moreHome)}
                      style={{
                        marginTop: 16,
                        padding: 16,
                        borderRadius: 18,
                        backgroundColor: C.panel,
                      }}
                    >
                      <View style={S.row}>
                        <Text style={[S.label, { flex: 1, fontWeight: "600" }]}>
                          {moreHome
                            ? "Skjul inspiration"
                            : "Flere råd og øvelser"}
                        </Text>
                        <Icon name={moreHome ? "close" : "plus"} size={20} />
                      </View>
                    </Touch>
                    {moreHome && (
                      <>
                        <Section
                          title={
                            "Til " +
                            name +
                            (age !== null
                              ? " på " + age + (age === 1 ? " uge" : " uger")
                              : "")
                          }
                          action={() => selectTab("Udforsk")}
                        />
                        <Rail items={recommendations} />
                        <View style={{ marginTop: 18 }}>
                          {hard && (
                            <Touch
                              onPress={() => setLesson(hard.id)}
                              style={{
                                marginTop: 8,
                                minHeight: 44,
                                justifyContent: "center",
                              }}
                            >
                              <Text style={S.link}>
                                Prøv et mindre skridt i{" "}
                                {INFO[hard.id].category.toLowerCase()} →
                              </Text>
                            </Touch>
                          )}
                        </View>
                        {data.profile.home && (
                          <HomeTip
                            profile={data.profile}
                            id={
                              daysHome === 0
                                ? "firstNight"
                                : guides[
                                    next ??
                                      todays.at(-1)?.id ??
                                      data.order[0] ??
                                      "settle"
                                  ]
                            }
                            onArticle={openArticle}
                          />
                        )}
                        {data.saved.length > 0 && (
                          <SavedAdvice
                            profile={data.profile}
                            saved={data.saved.filter((id): id is ArticleId =>
                              Object.hasOwn(articles, id),
                            )}
                            onArticle={openArticle}
                            onExplore={() => selectTab("Udforsk")}
                          />
                        )}
                      </>
                    )}
                  </>
                ) : tab === "Udforsk" ? (
                  <>
                    {!finding ? (
                      <>
                        <Hero height={415} source={images[featured]}>
                          <View style={S.row}>
                            <Head size={42}>Udforsk</Head>
                            <CircleButton
                              icon="search"
                              label="Søg"
                              action={showSearch}
                            />
                          </View>
                          <Feature
                            tag={
                              (featured === "leash" ? "Gåture" : "Søvn & ro") +
                              " · " +
                              duration(featured) +
                              " min."
                            }
                            title={INFO[featured].category}
                            action={() => setLesson(featured)}
                            detail={
                              featured === "leash"
                                ? "Øv jer i at følges ad med løs snor."
                                : "Hjælp " +
                                  name +
                                  " med at finde ro på tæppet."
                            }
                          />
                        </Hero>
                        <View
                          style={{
                            borderTopWidth: 1,
                            borderColor: C.line,
                            paddingTop: 14,
                            marginTop: 10,
                          }}
                        >
                          <Section
                            title="Flere øvelser"
                            action={() => {
                              showSearch();
                              setCategory("Træning");
                            }}
                          />
                          <Rail
                            items={allLessons
                              .filter((id) => id !== featured)
                              .map((id) => ({
                                label:
                                  id === "alone"
                                    ? "Alene hjemme"
                                    : INFO[id].category,
                                sub: duration(id) + " min.",
                                image: images[id],
                                action: () => setLesson(id),
                              }))}
                          />
                        </View>
                      </>
                    ) : (
                      !training && <Head size={36}>Find øvelser og råd</Head>
                    )}
                    <View
                      style={{
                        marginTop: training ? 8 : 26,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                        backgroundColor: C.paper,
                        borderRadius: 16,
                        paddingHorizontal: 15,
                      }}
                    >
                      <Icon name="search" size={20} />
                      <TextInput
                        key={finding ? "search" : "browse"}
                        autoFocus={finding && !training}
                        accessibilityLabel="Søg i Udforsk"
                        placeholder={
                          category === "Træning"
                            ? "Søg i træning"
                            : "Hvad vil du vide?"
                        }
                        placeholderTextColor={C.muted}
                        value={query}
                        onChangeText={setQuery}
                        style={{
                          flex: 1,
                          minHeight: 52,
                          color: C.dark,
                          fontSize: 15,
                        }}
                      />
                      {(query !== "" || category !== "Alle") && (
                        <Touch
                          label="Ryd søgning og filtre"
                          style={{
                            minWidth: 44,
                            minHeight: 48,
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                          onPress={() => {
                            setCategory("Alle");
                            setQuery("");
                          }}
                        >
                          <Icon name="close" size={18} />
                        </Touch>
                      )}
                    </View>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ gap: 8, paddingVertical: 20 }}
                      style={{ marginRight: -24 }}
                    >
                      {categories.map((cat) => {
                        const first = cat === "Udvalgte";
                        const selected = first
                          ? category === "Alle"
                          : category === cat;
                        const label = first && search ? "Alle emner" : cat;
                        const color = selected ? C.paper : C.green;
                        return (
                          <Touch
                            key={cat}
                            selected={selected}
                            onPress={() => {
                              if (cat === "Træning" && !finding && !search) {
                                positions.delete("search");
                                setFinding(true);
                              }
                              setCategory(first ? "Alle" : cat);
                            }}
                            label={"Kategori: " + label}
                            style={{
                              borderRadius: 24,
                              backgroundColor: selected ? C.green : C.sage,
                            }}
                          >
                            <View
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 7,
                                paddingHorizontal: 14,
                                minHeight: 44,
                              }}
                            >
                              <Icon
                                name={
                                  first && search
                                    ? "search"
                                    : categoryIcons[cat]
                                }
                                size={17}
                                color={color}
                              />
                              <Text
                                style={{
                                  fontSize: 15,
                                  fontWeight: "600",
                                  color,
                                }}
                              >
                                {label}
                              </Text>
                            </View>
                          </Touch>
                        );
                      })}
                    </ScrollView>
                    {training ? (
                      <TrainingMenu
                        open={group}
                        select={selectGroup}
                        start={setLesson}
                        duration={duration}
                        renderSection={(section) => (
                          <>
                            {libraryPanel(section)}
                            {section === "guides" && articlesList}
                            {section === "exercises" && (
                              <>
                                {hits
                                  .filter(
                                    (id) => id !== "leash" && id !== "settle",
                                  )
                                  .map((id) => (
                                    <GuideRow
                                      key={id}
                                      slug={id}
                                      category={duration(id) + " min."}
                                      title={INFO[id].category}
                                      onPress={() => setLesson(id)}
                                    />
                                  ))}
                                {extra.map((e) => (
                                  <GuideRow
                                    key={e.slug}
                                    slug={e.lesson}
                                    title={e.title}
                                    category={INFO[e.lesson].category}
                                    onPress={() => {
                                      setEdition(e);
                                      setLesson(e.lesson);
                                    }}
                                  />
                                ))}
                              </>
                            )}
                            {section === "programs" && programsList}
                          </>
                        )}
                      />
                    ) : (
                      <>
                        {libraryPanel("all")}
                        {extra.map((e) => (
                          <EditorialRow
                            key={e.slug}
                            title={e.title}
                            detail={"Variation · " + INFO[e.lesson].category}
                            image={images[e.lesson]}
                            onPress={() => {
                              setEdition(e);
                              setLesson(e.lesson);
                            }}
                          />
                        ))}
                        {hits.map((id) => (
                          <EditorialRow
                            key={id}
                            title={INFO[id].category}
                            detail={duration(id) + " min."}
                            image={images[id]}
                            onPress={() => setLesson(id)}
                          />
                        ))}
                        {programsList}
                        {articlesList}
                      </>
                    )}
                  </>
                ) : tab === "Rejse" ? (
                  <>
                    {!plan ? (
                      <Journey
                        home={data.profile.home}
                        daysHome={daysHome}
                        name={name}
                        age={age}
                        days={activeDays}
                        count={data.completed.length}
                        photo={photo.uri}
                        plan={openPlan}
                        progress={() => selectTab("Fremskridt")}
                        edit={() => setEditing(true)}
                        read={openArticle}
                      >
                        <Memories
                          session={dashboard}
                          data={data}
                          date={date}
                          update={update}
                        />
                      </Journey>
                    ) : (
                      <>
                        <Head size={32}>Træningsplan</Head>
                        <Copy style={{ marginTop: 8 }}>
                          {goalLabel(dailyGoal(data.profile))} om dagen
                        </Copy>
                        <View
                          style={{
                            flexDirection: "row",
                            backgroundColor: C.sage,
                            borderRadius: 16,
                            padding: 4,
                            marginTop: 26,
                          }}
                        >
                          {(["I dag", "I morgen", "Historik"] as const).map(
                            (day) => (
                              <Touch
                                key={day}
                                onPress={() => {
                                  setPlanDay(day);
                                  setNotice("");
                                }}
                                selected={planDay === day}
                                label={`Vis ${day.toLowerCase()}`}
                                style={{
                                  flex: 1,
                                  backgroundColor:
                                    planDay === day ? C.paper : "transparent",
                                  borderRadius: 13,
                                }}
                              >
                                <Text
                                  style={{
                                    paddingVertical: 14,
                                    textAlign: "center",
                                    fontSize: 16,
                                    color: planDay === day ? C.green : C.muted,
                                    fontWeight: planDay === day ? "600" : "400",
                                  }}
                                >
                                  {day}
                                </Text>
                              </Touch>
                            ),
                          )}
                        </View>
                        {data.profile.home &&
                          data.profile.family &&
                          planDay !== "Historik" && (
                            <FamilyTasks
                              key={photoKey + ":" + data.planDate}
                              data={data}
                              localKey={photoKey}
                              initialTomorrow={planDay === "I morgen"}
                            />
                          )}
                        {planDay === "I dag" ? (
                          <>
                            <View style={{ marginTop: 30 }}>
                              <Head size={25}>
                                {!data.profile.home
                                  ? "Inden hjemkomst"
                                  : next
                                    ? "Dagens øvelser"
                                    : dayIds.length
                                      ? "Dagens plan er klaret"
                                      : "En rolig dag"}
                              </Head>
                              {dayIds.map((id, i) => trainingRow(id, i))}
                              {!data.profile.home && (
                                <Copy>
                                  Jeres træningsplan er klar, når I er hjemme.
                                </Copy>
                              )}
                              {data.profile.home && dayIds.length === 0 && (
                                <Copy style={{ marginTop: 25 }}>
                                  I har fri i dag. Se planen for i morgen.
                                </Copy>
                              )}
                            </View>
                          </>
                        ) : planDay === "I morgen" ? (
                          <View style={{ marginTop: 26 }}>
                            {!data.profile.home ? (
                              <Copy>
                                Jeres træningsplan er klar, når I er hjemme.
                              </Copy>
                            ) : (
                              <Eyebrow>Morgendagens øvelser</Eyebrow>
                            )}
                            {tomorrowIds.map((id) => (
                              <View key={id}>
                                <View
                                  style={[
                                    S.row,
                                    {
                                      paddingVertical: 16,
                                      borderBottomWidth: 1,
                                      borderColor: C.line,
                                    },
                                  ]}
                                >
                                  <Icon name="plan" size={20} />
                                  <Text
                                    style={{
                                      flex: 1,
                                      fontSize: 17,
                                      fontWeight: "600",
                                    }}
                                  >
                                    {INFO[id].category}
                                  </Text>
                                  <Text style={S.muted}>
                                    {duration(id)} min.
                                  </Text>
                                </View>
                                {data.postponed.includes(id) && (
                                  <Touch
                                    onPress={() =>
                                      update((old) => ({
                                        ...old,
                                        postponed: old.postponed.filter(
                                          (x) => x !== id,
                                        ),
                                      }))
                                    }
                                    label={`Flyt ${INFO[id].category} tilbage`}
                                    style={{ paddingVertical: 14 }}
                                  >
                                    <Text style={S.link}>
                                      Flyt tilbage til i dag ↑
                                    </Text>
                                  </Touch>
                                )}
                              </View>
                            ))}
                          </View>
                        ) : (
                          <Week
                            session={planDashboard}
                            data={data}
                            date={date}
                            update={update}
                            lesson={setLesson}
                          />
                        )}
                        {planDay === "I morgen" && data.profile.home && (
                          <ScheduleExercise data={data} update={update} />
                        )}
                        {planDay !== "Historik" && (
                          <View style={{ marginTop: 28 }}>
                            <Button
                              secondary
                              label="Find flere øvelser"
                              onPress={() => {
                                selectTab("Udforsk");
                                showSearch();
                                setCategory("Træning");
                              }}
                            />
                          </View>
                        )}
                      </>
                    )}
                  </>
                ) : tab === "Fremskridt" ? (
                  <>
                    <Hero height={244} source={images.hero}>
                      <View style={S.row}>
                        <Head size={37}>Fremskridt</Head>
                        <CircleButton
                          label="Se plan"
                          icon="plan"
                          action={openPlan}
                        />
                      </View>
                      <Text
                        style={{
                          fontWeight: "600",
                          color: C.green,
                          fontSize: 17,
                        }}
                      >
                        Din træning med {name}
                      </Text>
                    </Hero>
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        paddingVertical: 26,
                        borderTopWidth: 1,
                        borderBottomWidth: 1,
                        borderColor: C.line,
                      }}
                    >
                      {[
                        [
                          activeDays,
                          activeDays === 1 ? "træningsdag" : "træningsdage",
                        ],
                        [
                          data.completed.length,
                          data.completed.length === 1 ? "øvelse" : "øvelser",
                        ],
                        [minutes, "min. anslået"],
                      ].map(([n, label]) => (
                        <View key={label} style={{ flex: 1 }}>
                          <Text
                            style={{
                              fontFamily: serif,
                              fontSize: 38,
                              color: C.green,
                            }}
                          >
                            {n}
                          </Text>
                          <Text
                            style={{
                              fontSize: 15,
                              color: C.muted,
                              marginTop: 7,
                            }}
                          >
                            {label}
                          </Text>
                        </View>
                      ))}
                    </View>
                    <Week
                      session={dashboard}
                      data={data}
                      date={date}
                      update={update}
                      lesson={setLesson}
                    />
                    <Practice data={data} lesson={setLesson} />
                  </>
                ) : (
                  <>
                    <View style={{ alignItems: "center", paddingTop: 12 }}>
                      <PhotoField photo={photo} />
                      <Head size={38} style={{ marginTop: 18 }}>
                        {name}
                      </Head>
                      <Copy style={{ marginTop: 8 }}>
                        {ageLabel}
                        {data.profile.breed ? " · " + data.profile.breed : ""}
                      </Copy>
                      <Touch
                        onPress={() => {
                          setEditing(true);
                        }}
                        style={{
                          marginTop: 16,
                          paddingVertical: 13,
                          paddingHorizontal: 22,
                          borderRadius: 22,
                          borderWidth: 1,
                          borderColor: C.green,
                        }}
                      >
                        <Text style={S.link}>Rediger profil</Text>
                      </Touch>
                    </View>
                    <ReminderSettings {...reminder} />
                    <View style={box}>
                      <Head size={23}>Træningsvideoer</Head>
                      <View style={S.row}>
                        <Text style={S.label}>Undertekster</Text>
                        <Switch
                          accessibilityLabel="Undertekster"
                          value={data.subtitles ?? false}
                          onValueChange={(subtitles) =>
                            void update((old) => ({ ...old, subtitles }))
                          }
                        />
                      </View>
                      <View style={S.row}>
                        <Text style={S.label}>Lyd</Text>
                        <Switch
                          accessibilityLabel="Lyd i træningsvideoer"
                          value={!data.silent}
                          onValueChange={(sound) =>
                            void update((old) => ({ ...old, silent: !sound }))
                          }
                        />
                      </View>
                      <Text style={S.muted}>
                        Vi husker også dine valg, når du ændrer dem i videoen.
                      </Text>
                    </View>
                    {data.profile.family && (
                      <View style={box}>
                        <Head size={23}>Hvem har været ude?</Head>
                        <Copy>
                          I kan skrive jeres navne ved hver registrering i
                          dagbogen på denne enhed. Se de seneste ture og
                          måltider på Hjem.
                        </Copy>
                        <Button
                          secondary
                          label="Se dagbogen"
                          onPress={() => {
                            positions.delete("Dagbog");
                            setQuick("Dagbog");
                          }}
                        />
                      </View>
                    )}
                    {panel}
                    <View style={{ marginTop: 16 }}>
                      <Head size={27}>Lidt om {name}</Head>
                      {[
                        ["Ejer", data.profile.owner],
                        ["Race", data.profile.breed],
                        ["Fødselsdato", data.profile.birth],
                        ["Køn", data.profile.gender],
                        [
                          "Vægt",
                          data.profile.weight
                            ? `${data.profile.weight} kg`
                            : "Ikke angivet",
                        ],
                        [
                          data.profile.home
                            ? "Kom hjem"
                            : "Forventet hjemkomst",
                          data.profile.home
                            ? data.profile.arrival
                            : data.profile.expectedArrival,
                        ],
                        ["Erfaring", data.profile.experience],
                        [
                          "Hjemme hos jer",
                          data.profile.household
                            .map((k) => homes[k])
                            .join(" · "),
                        ],
                        ["Træner", data.profile.family ? "Vi er flere" : "Mig"],
                        ["Fokus", data.profile.topics.join(" · ")],
                        ["Daglig plan", goalLabel(dailyGoal(data.profile))],
                      ].map(([label, value]) => (
                        <View
                          key={label}
                          style={[
                            S.row,
                            {
                              paddingVertical: 18,
                              borderBottomWidth: 1,
                              borderColor: C.line,
                            },
                          ]}
                        >
                          <Text style={S.muted}>{label}</Text>
                          <Text
                            style={[S.label, { flex: 1, textAlign: "right" }]}
                          >
                            {value || "Ikke angivet"}
                          </Text>
                        </View>
                      ))}
                    </View>
                    <Touch
                      onPress={() => selectTab("Rejse")}
                      style={{
                        marginTop: 28,
                        padding: 22,
                        backgroundColor: C.sage,
                        borderRadius: 22,
                      }}
                    >
                      <View style={S.row}>
                        <Head size={24}>{possessive(name)} udvikling</Head>
                        <Icon name="arrow" />
                      </View>
                      <Copy style={{ marginTop: 10 }}>
                        En hel verden ligger foran jer.
                      </Copy>
                    </Touch>
                    <AdviceShelf profile data={data} update={update} />
                    <View style={{ marginTop: 34 }}>
                      <Head size={27}>Dine gemte råd</Head>
                      {data.saved.length ? (
                        data.saved
                          .filter((id) => Object.hasOwn(articles, id))
                          .map((id) => (
                            <GuideRow
                              key={id}
                              slug={id}
                              category={articles[id as ArticleId].category}
                              title={personal(articles[id as ArticleId].title)}
                              onPress={() => openArticle(id as ArticleId)}
                            />
                          ))
                      ) : (
                        <Copy style={{ marginTop: 12 }}>
                          Gem en artikel, så finder du den her.
                        </Copy>
                      )}
                    </View>
                  </>
                )}
              </Animated.View>
            </ScrollView>
            {fullBleed && insets.top > 0 && (
              <Animated.View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: insets.top,
                  opacity: shade,
                  backgroundColor: C.cream,
                }}
              />
            )}
            {!!notice && !article && (
              <View
                pointerEvents="none"
                accessibilityLiveRegion="polite"
                style={{
                  position: "absolute",
                  bottom: insets.bottom + 78,
                  left: 20,
                  right: 20,
                  paddingVertical: 14,
                  paddingHorizontal: 18,
                  borderRadius: 18,
                  backgroundColor: C.green,
                }}
              >
                <Text style={{ fontSize: 14, color: C.cream }}>{notice}</Text>
              </View>
            )}
            <BottomNav active={tab} go={navigate} />
          </>
        )}
      </View>
      <AstaChat
        returnToLesson={!!lesson}
        navigate={navigate}
        key={photoKey}
        store={store}
        entry={chat}
        close={() => setChat(null)}
        data={data}
        error={error}
      />
      <Modal
        visible={editing}
        animationType={reduced ? "none" : "slide"}
        onRequestClose={() => setEditing(false)}
      >
        {editing && (
          <ProfileWizard
            editing
            profile={data.profile}
            error={error}
            onCancel={() => setEditing(false)}
            onSave={async (profile) => {
              const ok = await update((old) => {
                const refocus =
                  dailyGoal(old.profile) !== dailyGoal(profile) ||
                  (!old.profile.home && profile.home) ||
                  old.profile.topics.join("|") !== profile.topics.join("|");
                return {
                  ...old,
                  profile,
                  ...(refocus
                    ? { order: startingPlan(profile), postponed: [] }
                    : {}),
                };
              });
              if (ok) setEditing(false);
              return ok;
            }}
          />
        )}
      </Modal>
    </SafeAreaView>
  );
}

const trainingGroups = [
  ["exercises", "Flere øvelser", "target"],
  ["guides", "Træningsguides", "book"],
  ["programs", "Træningsforløb", "plan"],
] as const;
type TrainingSection = (typeof trainingGroups)[number][0];

function TrainingMenu({
  open,
  select,
  start,
  duration,
  renderSection,
}: {
  open?: TrainingSection;
  select: (section?: TrainingSection) => void;
  start: (id: LessonId) => void;
  duration: (id: LessonId) => number;
  renderSection: (id: TrainingSection) => React.ReactNode;
}) {
  return (
    <View style={{ gap: 12 }}>
      <Head size={30} style={{ marginBottom: 2 }}>
        Træn med video
      </Head>
      {(["leash", "settle"] as const).map((id) => (
        <Touch
          key={id}
          label={
            "Start " +
            INFO[id].category +
            ", video, " +
            duration(id) +
            " minutter"
          }
          onPress={() => start(id)}
        >
          <View
            style={[
              S.row,
              {
                backgroundColor: C.panel,
                borderRadius: 22,
                padding: 10,
                paddingRight: 16,
                gap: 14,
              },
            ]}
          >
            <Art
              source={
                id === "leash"
                  ? require("../../../assets/training/leash/kontakt.jpg")
                  : require("../../../assets/training/mat/pote.jpg")
              }
              style={{ height: 80, width: 72, borderRadius: 15 }}
            />
            <View style={{ flex: 1, gap: 6 }}>
              <Head size={22}>{INFO[id].category}</Head>
              <Text style={{ fontSize: 16, color: C.muted }}>
                {duration(id)} min.
              </Text>
            </View>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: C.green,
              }}
            >
              <Icon name="play" size={20} color={C.cream} />
            </View>
          </View>
        </Touch>
      ))}
      <View style={{ marginTop: 8 }}>
        {trainingGroups.map(([key, title, icon]) => {
          const active = key === open;
          return (
            <View key={key} style={{ borderTopWidth: 1, borderColor: C.line }}>
              <Touch
                expanded={active}
                label={title}
                onPress={() => select(active ? undefined : key)}
              >
                <View style={[S.row, { minHeight: 60, paddingHorizontal: 5 }]}>
                  <Icon name={icon} size={23} color={C.green} />
                  <Text style={{ fontSize: 18, fontWeight: "600", flex: 1 }}>
                    {title}
                  </Text>
                  <View
                    style={{
                      transform: [{ rotate: active ? "-90deg" : "90deg" }],
                    }}
                  >
                    <Icon name="chevron" size={19} />
                  </View>
                </View>
              </Touch>
              {active && (
                <View style={{ paddingBottom: 14 }}>{renderSection(key)}</View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}
