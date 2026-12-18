import { View } from "react-native";
import { AppText as Text } from "./Typography";
import { Art, C, Copy, Eyebrow, Head, Icon, Touch } from "./ui";
import { images } from "./content";

export function TodayCard({
  name,
  count,
  completed,
  firstWeek,
  onStart,
}: {
  name: string;
  count: number;
  completed: number;
  firstWeek: boolean;
  onStart: () => void;
}) {
  const canStart = completed < count;
  const label = canStart ? "Start dagens plan" : "Se dagens plan";

  return (
    <View
      style={{
        backgroundColor: C.sage,
        borderRadius: 18,
        padding: 16,
        marginTop: 16,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
      }}
    >
      <View style={{ flex: 3 }}>
        <Eyebrow style={{ color: C.green }}>Dagens fokus</Eyebrow>
        <Head size={25} style={{ marginTop: 5 }}>
          {firstWeek ? "En tryg start sammen" : "Små skridt sammen"}
        </Head>
        <Copy style={{ fontSize: 13, lineHeight: 18, marginTop: 6 }}>
          {firstWeek
            ? `Hjælp ${name} med at falde til med små, rolige øvelser.`
            : `Find en kort øvelse, I kan prøve sammen i dag.`}
        </Copy>
        <Touch
          onPress={onStart}
          label={label}
          style={{
            marginTop: 8,
            alignSelf: "flex-start",
            minHeight: 44,
            justifyContent: "center",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 7,
              backgroundColor: C.green,
              borderRadius: 12,
              paddingVertical: 9,
              paddingHorizontal: 10,
            }}
          >
            <Text
              style={{
                color: C.paper,
                fontSize: 12,
                fontWeight: "600",
                flexShrink: 1,
              }}
            >
              {label}
            </Text>
            <Icon name="arrow" size={14} color={C.paper} />
          </View>
        </Touch>
      </View>
      <View style={{ flex: 2 }}>
        <Art source={images.biting} style={{ height: 131 }} />
      </View>
    </View>
  );
}
