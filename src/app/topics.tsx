import { UiVariantProvider } from "../components/ui";
import { Page, Back, Title, T, Choice } from "../components/ui";
import { topics } from "../content";
import { useStore } from "../state/provider";
export default function Topics() {
  return (
    <UiVariantProvider variant="warm">
      <TopicsContent />
    </UiVariantProvider>
  );
}
function TopicsContent() {
  const { state, save } = useStore();
  return (
    <Page>
      <Back />
      <Title>Dine emner</Title>
      <T>
        Fastgør det, der fylder lige nu. Valgene gemmes på tværs af Hjem og
        Bibliotek.
      </T>
      {topics.map((topic) => (
        <Choice
          key={topic}
          label={topic}
          selected={state.preferences.topics.includes(topic)}
          onPress={() =>
            void save((s) => ({
              ...s,
              preferences: {
                ...s.preferences,
                topics: s.preferences.topics.includes(topic)
                  ? s.preferences.topics.filter((t) => t !== topic)
                  : [...s.preferences.topics, topic],
              },
            }))
          }
        />
      ))}
    </Page>
  );
}
