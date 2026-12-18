import { guideIcon } from "../kb/guideTopics";
import { DogAvatar } from "../account/DogPhoto";
import { personalize, type Profile } from "./model";
import { ScrollView, StyleSheet, View } from "react-native";
import { AppText as Text } from "./Typography";
import { Art, C, Copy, Eyebrow, Head, Icon, S, Touch } from "./ui";
import { articles, images, topics, type ArticleId } from "./content";

export function DevelopmentHeader({
  photoUri,
  name,
  owner,
  ageLabel,
  daysHome,
  home,
  onProfile,
}: {
  photoUri: string | null;
  name: string;
  owner: string;
  ageLabel: string;
  daysHome: number | null;
  home: boolean;
  onProfile: () => void;
}) {
  const hour = new Date().getHours();
  const greeting = hour < 11 ? "Godmorgen" : hour < 18 ? "Hej" : "Godaften";

  return (
    <View style={S.row}>
      <View style={{ flex: 1 }}>
        <Head size={28}>
          {greeting}
          {owner ? ", " + owner : ""}
        </Head>
        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: C.dark,
            marginTop: 6,
          }}
        >
          {name} · {ageLabel}
        </Text>
        <Copy style={{ fontSize: 12, lineHeight: 17 }}>
          {!home
            ? "I venter på hjemkomsten"
            : daysHome === null
              ? "Hjemkomst ikke angivet"
              : daysHome === 0
                ? "Første dag hjemme"
                : daysHome === 1
                  ? "I har været sammen i én dag"
                  : `I har været sammen i ${daysHome} dage`}
        </Copy>
      </View>
      <Touch
        label={`${name}s profil`}
        onPress={onProfile}
        style={{
          borderWidth: 1,
          borderColor: C.line,
          backgroundColor: C.paper,
          borderRadius: 30,
        }}
      >
        <DogAvatar uri={photoUri} size={56} />
      </Touch>
    </View>
  );
}

export function HomeJourney({
  name,
  months,
  onPress,
}: {
  name: string;
  months: number;
  onPress: () => void;
}) {
  const milestones = [
    { age: "3 måneder", label: "Hvalp" },
    { age: "6 måneder", label: "Unghund" },
    { age: "1 år", label: "Ung voksen" },
    { age: "Voksen", label: "Videre sammen" },
  ];
  const current = months >= 24 ? 3 : months >= 12 ? 2 : months >= 6 ? 1 : 0;

  return (
    <View style={{ marginTop: 16 }}>
      <View style={S.row}>
        <Head size={21}>{name}s rejse</Head>
        <Touch
          onPress={onPress}
          label={`Se ${name}s rejse`}
          style={homeStyles.shortcut}
        >
          <Text style={S.link}>Se detaljer ›</Text>
        </Touch>
      </View>
      <View
        style={{ flexDirection: "row" }}
        accessibilityLabel={`Jeres rejse. Her er I nu: ${milestones[current].label}`}
      >
        <View
          style={{
            position: "absolute",
            left: "12.5%",
            right: "12.5%",
            top: 6,
            height: 1,
            backgroundColor: C.line,
          }}
        >
          <View
            style={{
              width: `${(current / 3) * 100}%`,
              height: 2,
              backgroundColor: C.green,
            }}
          />
        </View>
        {milestones.map(({ age, label }, index) => (
          <View
            key={age}
            style={{ flex: 1, alignItems: "center", paddingHorizontal: 2 }}
          >
            <View
              style={{
                width: 13,
                height: 13,
                borderRadius: 7,
                borderWidth: 1,
                borderColor: C.green,
                backgroundColor: current >= index ? C.green : C.cream,
              }}
            />
            <Text
              style={{
                fontSize: 11,
                color: C.dark,
                textAlign: "center",
                marginTop: 5,
              }}
            >
              {age}
            </Text>
            <Text
              style={{
                fontSize: 10,
                color: C.muted,
                textAlign: "center",
                marginTop: 2,
              }}
            >
              {label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function TopicCards({
  onArticle,
  onExplore,
}: {
  onArticle: (id: ArticleId) => void;
  onExplore: () => void;
}) {
  return (
    <View style={homeStyles.section}>
      <View style={S.row}>
        <Head size={22}>Udforsk emner</Head>
        <Touch
          onPress={onExplore}
          label="Se alle emner"
          style={homeStyles.shortcut}
        >
          <Text style={S.link}>Se alle ›</Text>
        </Touch>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
      >
        {topics.map(({ id, title, sub }) => (
          <Touch
            key={id}
            label={title}
            onPress={() => onArticle(id)}
            style={{
              width: 107,
              borderWidth: 1,
              borderColor: C.line,
              borderRadius: 13,
              backgroundColor: C.panel,
            }}
          >
            <View style={{ padding: 8 }}>
              <Art source={images[id]} style={{ height: 55 }} />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "600",
                  color: C.dark,
                  marginTop: 6,
                }}
              >
                {title}
              </Text>
              <Text style={{ fontSize: 11, color: C.muted, marginTop: 3 }}>
                {sub}
              </Text>
            </View>
          </Touch>
        ))}
      </ScrollView>
    </View>
  );
}

export function HomeTip({
  id,
  profile,
  onArticle,
}: {
  id: ArticleId;
  profile: Profile;
  onArticle: (id: ArticleId) => void;
}) {
  const article = articles[id];
  const tip = {
    title: personalize(article.title, profile),
    detail: personalize(article.intro, profile),
    image: article.image,
    id,
  };
  return (
    <Touch
      label={`Læs rådet: ${tip.title}`}
      onPress={() => onArticle(tip.id)}
      style={[
        homeStyles.section,
        {
          borderRadius: 16,
          backgroundColor: C.panel,
          borderWidth: 1,
          borderColor: C.line,
        },
      ]}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          padding: 13,
          gap: 8,
        }}
      >
        <View style={{ flex: 1 }}>
          <Eyebrow>Et råd til jer</Eyebrow>
          <Head size={21} style={{ marginTop: 4 }}>
            {tip.title}
          </Head>
          <Copy style={{ marginTop: 4, fontSize: 12, lineHeight: 17 }}>
            {tip.detail}
          </Copy>
          <Text style={[S.link, { marginTop: 8 }]}>Læs rådet →</Text>
        </View>
        <Art source={tip.image} style={{ width: "38%", height: 92 }} />
      </View>
    </Touch>
  );
}

const homeStyles = StyleSheet.create({
  section: { marginTop: 20 },
  shortcut: { minHeight: 44, justifyContent: "center" },
});

export function SavedAdvice({
  profile,
  saved,
  onArticle,
  onExplore,
}: {
  profile: Profile;
  saved: ArticleId[];
  onArticle: (id: ArticleId) => void;
  onExplore: () => void;
}) {
  return (
    <View style={S.section}>
      <Head size={28}>Dine gemte råd</Head>
      <Copy style={{ marginTop: 7 }}>Til det, I arbejder på lige nu.</Copy>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12, paddingTop: 18 }}
        style={{ marginRight: -24 }}
      >
        {saved.map((id) => (
          <Touch
            key={id}
            onPress={() => onArticle(id)}
            style={{
              width: 205,
              padding: 18,
              backgroundColor: "#1b3428",
              borderRadius: 20,
            }}
          >
            <Icon name={guideIcon(id)} size={22} />
            <Head size={20} style={{ marginTop: 8 }}>
              {personalize(articles[id].title, profile)}
            </Head>
          </Touch>
        ))}
        <Touch
          label="Find råd at gemme"
          onPress={onExplore}
          style={{
            width: 200,
            minHeight: 90,
            borderWidth: 1,

            borderColor: "#35483e",
            borderRadius: 17,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "transparent",
          }}
        >
          <Text style={{ color: "#e4f8bc", fontSize: 30 }}>+</Text>
          <Text style={{ color: "#e4f8bc", fontSize: 16, marginTop: 5 }}>
            Find et emne
          </Text>
        </Touch>
      </ScrollView>
    </View>
  );
}
