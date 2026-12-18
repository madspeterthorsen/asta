import { astaArtwork } from "../../components/illustrations/assets";
import { useState } from "react";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { StatusBar } from "expo-status-bar";

const c = {
  paper: "#FCFAF8",
  hero: "#F6F3EF",
  ink: "#10110F",
  grey: "#626360",
  coral: "#FF595F",
  navy: "#16385F",
  blue: "#216DC0",
  green: "#057650",
};
const serif = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia",
});
const profile = astaArtwork.welcome;
const adolescence = astaArtwork.training;
const topics = [
  {
    id: "biting",
    title: "Bideri",
    color: "#F1D0CC",
    ink: c.ink,
    image: astaArtwork.chew,
    questions: [
      "Når hunden bider i hænder",
      "Tyggebehov og gode alternativer",
      "Bider i tøj og fødder",
    ],
  },
  {
    id: "walks",
    title: "Gåture & motion",
    color: "#FFD129",
    ink: c.ink,
    image: astaArtwork.walk,
    questions: [
      "Gode gåture sammen",
      "Hvor meget motion?",
      "Når hunden stopper på turen",
    ],
  },
  {
    id: "alone",
    title: "Alene hjemme",
    color: c.blue,
    ink: "#FFFFFF",
    image: astaArtwork.rest,
    questions: [
      "Tryg ved at være alene",
      "Når hunden bliver urolig",
      "Små skridt mod mere ro",
    ],
  },
  {
    id: "feeding",
    title: "Mad & måltider",
    color: "#CFDCD3",
    ink: c.ink,
    image: astaArtwork.food,
    questions: [
      "Gode rutiner omkring mad",
      "Når appetitten ændrer sig",
      "Ro omkring madskålen",
    ],
  },
  {
    id: "toilet",
    title: "Toiletvaner",
    color: c.green,
    ink: "#FFFFFF",
    image: astaArtwork.sniff,
    questions: [
      "En god toiletrutine",
      "Når der sker uheld",
      "Toiletvaner uden have",
    ],
  },
];

function NavIcon({ kind, color }: { kind: number; color: string }) {
  const paths = [
    "M3 14 16 2l13 12M6 12v17h7v-9h6v9h7V12",
    "M5 23c0-4 10-1 10-6s10-2 10-7M6 14C-3 4 3-1 7 3c4 4-1 11-1 11ZM25 9C17-1 23-6 27-2c4 4-2 11-2 11Z",
    "M7 3h19v25H7c-5 0-5-5 0-5h19M7 3C2 3 2 5 2 8v18m9-12 7-7m-9 4c-4-4-7 1-3 3-2 4 2 6 4 2l7-7c4 2 6-3 2-4-1-4-6-2-3 1",
    "M5 15h22l3 13H2l3-13Zm7-5-4-5c-3 1-5-3-2-4 1-3 5-1 4 2l4 5m6 3 5-6c3 1 5-3 2-4-1-3-5-1-4 2l-5 6",
    "M27 23A13 13 0 1 0 5 22L2 30l9-4a13 13 0 0 0 16-3ZM9 13c1-2 3-2 4 0m6 0c1-2 3-2 4 0m-13 6c4 4 8 4 12 0",
  ];
  return (
    <Svg
      width={29}
      height={29}
      viewBox={kind === 1 ? "-2 -7 35 39" : "-2 -3 36 36"}
      fill="none"
      {...(Platform.OS === "web"
        ? { "aria-hidden": true }
        : { accessible: false })}
    >
      <Path
        d={paths[kind]}
        stroke={color}
        strokeWidth={1.85}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
function Paw() {
  return (
    <Svg
      width={32}
      height={32}
      viewBox="0 0 40 40"
      {...(Platform.OS === "web"
        ? { "aria-hidden": true }
        : { accessible: false })}
    >
      <Path
        d="M10 32c-6-9 2-13 5-18 3-4 7-4 10 0 3 5 11 9 5 18-3 4-7-1-10-1s-7 5-10 1Z"
        fill="white"
      />
      <Circle cx={6} cy={15} r={4} fill="white" />
      <Circle cx={14} cy={6} r={4} fill="white" />
      <Circle cx={25} cy={6} r={4} fill="white" />
      <Circle cx={34} cy={15} r={4} fill="white" />
    </Svg>
  );
}
function Wave({ width, color }: { width: number; color: string }) {
  return (
    <Svg
      width={width}
      height={38}
      viewBox="0 0 320 38"
      preserveAspectRatio="none"
      {...(Platform.OS === "web"
        ? { "aria-hidden": true }
        : { accessible: false })}
    >
      <Path
        d="M0 20 C20 20 20 5 40 5 S60 33 80 33 S100 8 120 8 S140 32 160 32 S180 7 200 7 S220 32 240 32 S260 7 280 7 S300 20 320 20"
        stroke={color}
        strokeWidth={9}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** The requested home-only visual build. No profile, lesson or secondary screen is opened. */
export default function ReferenceHome() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const pageWidth = Math.min(width, 600);
  const topicWidth = Math.round(pageWidth * 0.66);
  const courseWidth = Math.round(pageWidth * 0.75);
  const phaseWidth = Math.round(pageWidth * 0.85);
  const [picker, setPicker] = useState(false);
  const [pinned, setPinned] = useState<string[]>([]);
  const [phaseInfo, setPhaseInfo] = useState(false);
  const name = "Asta";
  return (
    <SafeAreaView style={s.safe} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <View style={[s.frame, { maxWidth: 600 }]}>
        <ScrollView
          testID="reference-home-scroll"
          stickyHeaderIndices={[1]}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.scrollContent}
        >
          <View style={s.development}>
            <View style={s.titleRow}>
              <Text accessibilityRole="header" style={s.developmentTitle}>
                {name}s{"\n"}udviklingsalder
              </Text>
              <View
                accessibilityLabel="Astas midlertidige profilbillede"
                style={s.profile}
              >
                <Image
                  source={profile}
                  resizeMode="contain"
                  style={s.profileImage}
                />
              </View>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              decelerationRate="fast"
              snapToInterval={phaseWidth}
              contentContainerStyle={s.phaseRail}
            >
              {[
                {
                  title: "Unghundetiden",
                  color: c.blue,
                  start: "5 måneder",
                  end: "2 år",
                },
                { title: "Voksenlivet", color: c.green, start: "", end: "" },
              ].map((phase, i) => (
                <View key={phase.title} style={{ width: phaseWidth }}>
                  <View style={s.phaseTitleRow}>
                    <Text style={[s.phaseTitle, { color: phase.color }]}>
                      {phase.title}
                    </Text>
                    {i === 0 && (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Om Astas udvikling"
                        onPress={() => setPhaseInfo(true)}
                        style={s.infoButton}
                      >
                        <Text
                          style={[
                            s.info,
                            { color: phase.color, borderColor: phase.color },
                          ]}
                        >
                          i
                        </Text>
                      </Pressable>
                    )}
                  </View>
                  <View style={s.wave}>
                    <Wave width={phaseWidth} color={phase.color} />
                  </View>
                  <View style={s.phaseLabels}>
                    <Text style={s.phaseLabel}>{phase.start}</Text>
                    <Text style={s.phaseLabel}>{phase.end}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
          <View style={s.askDock}>
            <View
              style={s.askField}
              accessibilityLabel="Spørg om hverdagen med Asta. Coach kommer senere."
            >
              <View style={s.askAvatar}>
                <Image
                  source={profile}
                  style={s.askImage}
                  resizeMode="contain"
                />
              </View>
              <Text style={s.askText}>Hvad vil du gerne vide?</Text>
            </View>
            <Svg
              width="100%"
              height={16}
              viewBox="0 0 400 16"
              preserveAspectRatio="none"
              style={{ position: "absolute", bottom: -15, left: 0 }}
              {...(Platform.OS === "web"
                ? { "aria-hidden": true }
                : { accessible: false })}
            >
              <Path d="M0 0 Q200 30 400 0 Z" fill={c.hero} />
            </Svg>
          </View>
          <View style={s.body}>
            <Text accessibilityRole="header" style={s.sectionTitle}>
              Udvalgt til {name}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              decelerationRate="fast"
              snapToInterval={courseWidth + 12}
              contentContainerStyle={s.rail}
            >
              <View style={[s.courseCard, { width: courseWidth }]}>
                <Text style={s.courseTitle}>Unghundeliv</Text>
                <View style={s.progressRow}>
                  <View style={s.segments}>
                    {[0, 1, 2].map((i) => (
                      <View
                        key={i}
                        style={[
                          s.segment,
                          i === 0 && { backgroundColor: "#2A7AC5" },
                        ]}
                      />
                    ))}
                  </View>
                  <Paw />
                </View>
                <Text style={s.courseBody}>
                  Små øvelser. Mere kontakt{"\n"}og en god hverdag sammen.
                </Text>
                <View style={s.courseButton}>
                  <Text style={s.courseButtonText}>Se forløbet</Text>
                </View>
              </View>
              <View style={[s.ageCard, { width: courseWidth * 0.77 }]}>
                <View style={s.ageTag}>
                  <Text style={s.ageTagText}>Lige nu</Text>
                </View>
                <Text style={s.ageName}>{name} er</Text>
                <Text style={s.ageNumber}>14</Text>
                <Text style={s.ageUnit}>måneder</Text>
                <Image
                  source={adolescence}
                  style={s.ageArt}
                  resizeMode="contain"
                />
              </View>
            </ScrollView>
            <View style={s.pinnedSection}>
              <Text accessibilityRole="header" style={s.sectionTitle}>
                Jeres emner
              </Text>
              <Text style={s.subtitle}>
                Det, der er vigtigt for dig og {name}
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={s.pinnedRail}
              >
                {pinned.map((id) => {
                  const topic = topics.find((t) => t.id === id)!;
                  return (
                    <Pressable
                      key={id}
                      accessibilityRole="button"
                      accessibilityLabel={`Fjern emnet ${topic.title}`}
                      onPress={() => setPinned(pinned.filter((t) => t !== id))}
                      style={[s.pinnedCard, { backgroundColor: topic.color }]}
                    >
                      <Image
                        source={topic.image}
                        style={s.pinnedArt}
                        resizeMode="contain"
                      />
                      <Text style={[s.pinnedTitle, { color: topic.ink }]}>
                        {topic.title}
                      </Text>
                      <Text style={[s.remove, { color: topic.ink }]}>×</Text>
                    </Pressable>
                  );
                })}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Tilføj emne"
                  onPress={() => setPicker(true)}
                  style={s.addTopic}
                >
                  <Text style={s.plus}>＋</Text>
                  <Text style={s.addLabel}>Tilføj emne</Text>
                </Pressable>
              </ScrollView>
            </View>
            <Text
              accessibilityRole="header"
              style={[s.sectionTitle, s.questionsTitle]}
            >
              Typiske spørgsmål{"\n"}om hunde som {name}
            </Text>
            <ScrollView
              testID="home-topic-carousel"
              horizontal
              showsHorizontalScrollIndicator={false}
              decelerationRate="fast"
              snapToInterval={topicWidth + 12}
              contentContainerStyle={s.rail}
            >
              {topics.map((topic) => (
                <View
                  key={topic.id}
                  testID={`home-topic-${topic.id}`}
                  style={[
                    s.topicCard,
                    { width: topicWidth, backgroundColor: topic.color },
                  ]}
                >
                  <View style={s.topicHeading}>
                    <Text style={[s.topicTitle, { color: topic.ink }]}>
                      {topic.title}
                    </Text>
                    <Image
                      source={topic.image}
                      style={s.topicArt}
                      resizeMode="contain"
                      accessibilityLabel={`Illustration: ${topic.title}`}
                    />
                  </View>
                  <View style={s.questionList}>
                    {topic.questions.map((question) => (
                      <View
                        key={question}
                        style={[
                          s.questionPill,
                          {
                            backgroundColor:
                              topic.ink === "#FFFFFF"
                                ? "#FFFFFF18"
                                : "#FFFFFF25",
                          },
                        ]}
                      >
                        <Text style={[s.questionText, { color: topic.ink }]}>
                          {question}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </ScrollView>
            <View style={s.dailySection}>
              <Text accessibilityRole="header" style={s.sectionTitle}>
                Dagens læsning
              </Text>
              <Text style={s.subtitle}>
                Lær {name}s verden lidt bedre at kende.
              </Text>
              <View style={s.dailyCard}>
                <View style={s.dailyImage}>
                  <Image
                    source={adolescence}
                    style={{ width: "100%", height: "100%" }}
                    resizeMode="contain"
                    accessibilityLabel="Maltipoo med en sommerfugl"
                  />
                </View>
                <View style={s.dailyCopy}>
                  <Text style={s.dailyTitle}>
                    Når verden bliver{"\n"}lidt større
                  </Text>
                  <Text style={s.dailyMeta}>Om livet med en unghund</Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
        <View
          style={[s.tabBar, { paddingBottom: Math.max(insets.bottom, 12) }]}
        >
          {["Hjem", "Min rejse", "Bibliotek", "Trivsel", "Min coach"].map(
            (label, i) => (
              <View
                key={label}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={{ selected: i === 0, disabled: i !== 0 }}
                style={s.tab}
              >
                <NavIcon kind={i} color={i === 0 ? c.coral : c.grey} />
                <Text
                  style={[s.tabLabel, { color: i === 0 ? c.coral : c.grey }]}
                >
                  {label}
                </Text>
              </View>
            ),
          )}
        </View>
      </View>
      <Modal
        visible={picker || phaseInfo}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setPicker(false);
          setPhaseInfo(false);
        }}
      >
        <View style={s.scrim}>
          <View style={s.sheet} accessibilityViewIsModal>
            <View style={s.sheetHeader}>
              <Text accessibilityRole="header" style={s.sheetTitle}>
                {phaseInfo ? "Astas udvikling" : "Vælg jeres emner"}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Luk"
                onPress={() => {
                  setPicker(false);
                  setPhaseInfo(false);
                }}
                style={s.close}
              >
                <Text style={{ fontSize: 28 }}>×</Text>
              </Pressable>
            </View>
            {phaseInfo ? (
              <Text style={s.sheetBody}>
                Asta er cirka 14 måneder. Unghundetiden kan byde på nye behov og
                vaner. Alle hunde udvikler sig forskelligt; tidslinjen er en
                vejledende oversigt.
              </Text>
            ) : (
              topics.map((topic) => (
                <Pressable
                  key={topic.id}
                  accessibilityRole="checkbox"
                  accessibilityLabel={topic.title}
                  accessibilityState={{ checked: pinned.includes(topic.id) }}
                  aria-checked={pinned.includes(topic.id)}
                  onPress={() =>
                    setPinned(
                      pinned.includes(topic.id)
                        ? pinned.filter((id) => id !== topic.id)
                        : [...pinned, topic.id],
                    )
                  }
                  style={s.pickerRow}
                >
                  <Image
                    source={topic.image}
                    resizeMode="contain"
                    style={s.pickerArt}
                  />
                  <Text style={s.pickerLabel}>{topic.title}</Text>
                  <Text style={{ color: c.green, fontSize: 22 }}>
                    {pinned.includes(topic.id) ? "✓" : "＋"}
                  </Text>
                </Pressable>
              ))
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setPicker(false);
                setPhaseInfo(false);
              }}
              style={s.done}
            >
              <Text style={s.doneText}>Færdig</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.hero },
  frame: { flex: 1, width: "100%", alignSelf: "center" },
  scrollContent: { paddingBottom: 34 },
  development: { backgroundColor: c.hero, paddingTop: 34 },
  titleRow: {
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 20,
  },
  developmentTitle: {
    fontFamily: serif,
    fontSize: 25,
    lineHeight: 29,
    fontWeight: "700",
    letterSpacing: -0.75,
    flex: 1,
    color: c.ink,
  },
  profile: {
    width: 52,
    height: 52,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: "#FFF",
    backgroundColor: "#F7E6C7",
    overflow: "hidden",
  },
  profileImage: { width: "100%", height: "100%", transform: [{ scale: 1.05 }] },
  phaseRail: { paddingLeft: 14, paddingTop: 20 },
  phaseTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    height: 36,
    gap: 6,
  },
  phaseTitle: { fontSize: 18, fontWeight: "600", letterSpacing: 0.15 },
  infoButton: { width: 32, height: 36, justifyContent: "center" },
  info: {
    fontFamily: serif,
    fontSize: 15,
    fontWeight: "700",
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.3,
    textAlign: "center",
    lineHeight: 18,
  },
  wave: { marginTop: 26 },
  phaseLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingRight: 3,
    marginTop: 3,
  },
  phaseLabel: { fontSize: 15, lineHeight: 21, color: c.grey },
  askDock: {
    backgroundColor: c.hero,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 18,
    boxShadow: "0px 12px 15px rgba(48,41,34,0.075)",
    zIndex: 2,
  },
  askField: {
    height: 48,
    borderRadius: 12,
    backgroundColor: "#FFF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    gap: 12,
  },
  askAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F6F2EE",
    overflow: "hidden",
  },
  askImage: { width: 32, height: 32 },
  askText: { fontSize: 18, color: "#737571", flexShrink: 1 },
  body: { backgroundColor: c.paper, paddingTop: 28 },
  sectionTitle: {
    fontFamily: serif,
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.6,
    fontWeight: "700",
    color: c.ink,
    marginHorizontal: 20,
  },
  rail: { paddingHorizontal: 20, gap: 12, paddingTop: 22, paddingBottom: 8 },
  courseCard: {
    backgroundColor: c.navy,
    borderRadius: 23,
    padding: 20,
    minHeight: 204,
    boxShadow: "0px 8px 14px rgba(60,44,26,0.045)",
  },
  courseTitle: {
    fontFamily: serif,
    fontSize: 26,
    lineHeight: 29,
    color: "#FFF",
    fontWeight: "700",
    letterSpacing: -0.4,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
  },
  segments: { flexDirection: "row", flex: 1, gap: 5 },
  segment: { height: 4, backgroundColor: "#FFF", flex: 1 },
  courseBody: { fontSize: 14, lineHeight: 19, color: "#FFF", marginTop: 7 },
  courseButton: {
    alignSelf: "flex-start",
    backgroundColor: "#FFF",
    borderRadius: 24,
    paddingHorizontal: 17,
    paddingVertical: 7,
    marginTop: 10,
  },
  courseButtonText: {
    fontFamily: serif,
    fontWeight: "700",
    fontSize: 19,
    lineHeight: 24,
    color: c.navy,
  },
  ageCard: {
    backgroundColor: c.green,
    borderWidth: 2,
    borderColor: c.coral,
    borderRadius: 13,
    alignItems: "center",
    paddingTop: 14,
    overflow: "hidden",
  },
  ageTag: {
    alignSelf: "flex-start",
    marginLeft: 16,
    backgroundColor: "#D2DFD1",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  ageTagText: { fontFamily: serif, fontWeight: "700", fontSize: 15 },
  ageName: {
    fontFamily: serif,
    fontWeight: "700",
    fontSize: 16,
    color: "#FFF",
    marginTop: 10,
  },
  ageNumber: {
    fontFamily: serif,
    fontWeight: "700",
    fontSize: 51,
    lineHeight: 58,
    color: "#FFF",
  },
  ageUnit: {
    fontFamily: serif,
    fontWeight: "700",
    fontSize: 18,
    color: "#FFF",
  },
  ageArt: { height: 72, width: 120, marginTop: 4 },
  pinnedSection: { marginTop: 32 },
  subtitle: {
    fontSize: 16,
    lineHeight: 23,
    color: c.grey,
    marginHorizontal: 20,
    marginTop: 4,
  },
  pinnedRail: { paddingHorizontal: 20, paddingTop: 12, gap: 12 },
  addTopic: {
    width: 205,
    height: 134,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#E99D80",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF",
  },
  plus: { fontSize: 32, fontWeight: "300", lineHeight: 37, color: "#DC8E72" },
  addLabel: { fontSize: 16, lineHeight: 24, color: "#CF886E", marginTop: 6 },
  pinnedCard: {
    width: 180,
    height: 134,
    borderRadius: 15,
    padding: 14,
    justifyContent: "flex-end",
  },
  pinnedArt: { height: 75, width: 90, alignSelf: "center" },
  pinnedTitle: { fontFamily: serif, fontWeight: "700", fontSize: 18 },
  remove: { position: "absolute", right: 10, top: 3, fontSize: 22 },
  questionsTitle: { marginTop: 38 },
  topicCard: {
    borderRadius: 25,
    padding: 13,
    minHeight: 203,
    boxShadow: "0px 9px 14px rgba(60,44,26,0.045)",
  },
  topicHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 46,
    gap: 4,
  },
  topicTitle: {
    fontFamily: serif,
    fontWeight: "700",
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.5,
    flex: 1,
  },
  topicArt: { width: 46, height: 46 },
  questionList: { gap: 11, marginTop: 13, alignItems: "flex-start" },
  questionPill: {
    borderRadius: 22,
    paddingHorizontal: 9,
    paddingVertical: 6,
    maxWidth: "100%",
  },
  questionText: { fontSize: 14, lineHeight: 19 },
  dailySection: { marginTop: 40, marginBottom: 28 },
  dailyCard: {
    marginHorizontal: 20,
    marginTop: 18,
    borderRadius: 26,
    backgroundColor: "#FFF",
    overflow: "hidden",
    boxShadow: "0px 10px 18px rgba(60,44,26,0.065)",
  },
  dailyImage: { height: 180, backgroundColor: "#D5E2CD", paddingTop: 12 },
  dailyCopy: { padding: 22 },
  dailyTitle: {
    fontFamily: serif,
    fontWeight: "700",
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.5,
    color: c.ink,
  },
  dailyMeta: { fontSize: 14, lineHeight: 21, color: c.grey, marginTop: 10 },
  tabBar: {
    backgroundColor: "#FFF",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#D6D6D3",
    flexDirection: "row",
    paddingTop: 12,
  },
  tab: { flex: 1, alignItems: "center", gap: 4, minHeight: 48 },
  tabLabel: { fontSize: 11, lineHeight: 16 },
  scrim: { flex: 1, justifyContent: "flex-end", backgroundColor: "#00000035" },
  sheet: {
    backgroundColor: c.paper,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 22,
    paddingBottom: 36,
    maxWidth: 600,
    width: "100%",
    alignSelf: "center",
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sheetTitle: {
    fontFamily: serif,
    fontSize: 24,
    fontWeight: "700",
    color: c.ink,
  },
  close: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetBody: { fontSize: 17, lineHeight: 26, color: c.grey },
  pickerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 61,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#D8D7D3",
  },
  pickerArt: { width: 44, height: 44 },
  pickerLabel: { fontSize: 17, flex: 1, color: c.ink },
  done: {
    backgroundColor: c.navy,
    borderRadius: 28,
    alignItems: "center",
    padding: 14,
    marginTop: 20,
  },
  doneText: { color: "#FFF", fontSize: 17, fontWeight: "600" },
});
