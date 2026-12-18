import { palette } from "../theme";
import { View, Text } from "react-native";
import { Page, Back, Title, T, Card, H2, styles } from "../components/ui";
import { useStore } from "../state/provider";
import { dailyCount, localDate, coursePercent } from "../domain/rules";
import { courses } from "../content";
import { UiVariantProvider } from "../components/ui";
export default function Activity() {
  return (
    <UiVariantProvider variant="warm">
      <ActivityContent />
    </UiVariantProvider>
  );
}
function ActivityContent() {
  const { state } = useStore();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return d;
  });
  return (
    <Page>
      <Back />
      <Title>Små skridt tæller.</Title>
      <T>Dagens aktiviteter: {Math.min(dailyCount(state), 3)}/3</T>
      <T small>
        Tre forskellige artikler eller øvelser er dagens frivillige mål.
        Gentagelser på samme dag tæller én gang.
      </T>
      <Card>
        <H2>De seneste syv dage</H2>
        {days.map((d) => {
          const count = new Set(
            state.activity
              .filter(
                (e) => e.dogId === state.dog.id && e.localDate === localDate(d),
              )
              .map((e) => e.contentId),
          ).size;
          return (
            <View
              key={localDate(d)}
              style={[styles.row, { justifyContent: "space-between" }]}
            >
              <T>
                {d.toLocaleDateString("da-DK", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </T>
              <Text style={{ color: palette.accent, fontWeight: "700" }}>
                {"●".repeat(Math.min(count, 3))}
                {"○".repeat(Math.max(0, 3 - count))} {count}
              </Text>
            </View>
          );
        })}
      </Card>
      <H2>Samlet kursusfremgang</H2>
      {courses.map((c) => (
        <T key={c.id}>
          {c.title}: {coursePercent(c, state.progress.completed)}%
        </T>
      ))}
      <T small>
        Indhold er ikke en prøve for hunden. Tag gerne en pause, også når
        dagsmålet ikke er nået.
      </T>
    </Page>
  );
}
