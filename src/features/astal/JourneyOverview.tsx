import React, { useEffect, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { AppText as Text } from "./Typography";
import { Art, C, Copy, Head, Icon, Touch } from "./ui";
import { astaArtwork } from "../../components/illustrations/assets";
import { journeyPhases, journeyStage, journeyPosition } from "./journeyPhases";
export { journeyStage, journeyPosition } from "./journeyPhases";
export function JourneyOverview({
  name,
  age,
  compact = false,
  onPress,
}: {
  name: string;
  age: number;
  compact?: boolean;
  onPress?: () => void;
}) {
  const current = journeyStage(age);
  const currentIndex = journeyPhases.findIndex((p) => p.id === current.id);
  const [selected, setSelected] = useState(currentIndex);
  const rail = useRef<ScrollView>(null);
  useEffect(() => {
    setSelected(currentIndex);
    rail.current?.scrollTo({
      x: Math.max(0, currentIndex - 1) * 138,
      animated: false,
    });
  }, [currentIndex]);
  const shown = journeyPhases[compact ? currentIndex : selected];
  const now = shown.id === current.id;
  const panel = (
    <View style={{ padding: 18, borderRadius: 23, backgroundColor: C.panel }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            letterSpacing: 1.1,
            color: "#334B3D",
            fontWeight: "600",
          }}
        >
          {now
            ? "HER ER I NU"
            : selected < currentIndex
              ? "TIDLIGERE KAPITEL"
              : "ET KIG FREM"}
        </Text>
        <Text style={{ fontSize: 11, color: "#334B3D" }}>
          {compact
            ? `${name} · ${age} uger`
            : `KAPITEL ${selected + 1} / ${journeyPhases.length}`}
        </Text>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          marginTop: 12,
        }}
      >
        <View style={{ flex: 1 }}>
          <Head size={compact ? 23 : 27} style={{ color: "#233C31" }}>
            {shown.label}
          </Head>
          <Text
            style={{
              fontSize: 11,
              lineHeight: 16,
              color: "#52604B",
              marginTop: 7,
            }}
          >
            {shown.range}
          </Text>
        </View>
        <Art
          source={astaArtwork[shown.art]}
          style={{ width: compact ? 76 : 94, height: compact ? 80 : 100 }}
        />
      </View>
      <Copy
        style={{
          fontSize: compact ? 13 : 14,
          lineHeight: 20,
          marginTop: 10,
          color: "#384C3E",
        }}
      >
        {compact ? shown.title : shown.body}
      </Copy>
      {compact ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginTop: 18,
          }}
          accessibilityLabel={`Kapitel ${currentIndex + 1} af ${journeyPhases.length}: ${current.label}`}
        >
          {journeyPhases.map((p, i) => (
            <View
              key={p.id}
              style={{
                flex: i === currentIndex ? 2 : 1,
                height: 6,
                borderRadius: 3,
                backgroundColor:
                  i <= currentIndex ? C.green : "rgba(35,60,49,0.17)",
              }}
            />
          ))}
          <Icon name="arrow" size={18} />
        </View>
      ) : (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 6,
            marginTop: 16,
          }}
        >
          {shown.focus.map((f) => (
            <Text
              key={f}
              style={{
                fontSize: 11,
                color: "#334B3D",
                backgroundColor: "rgba(255,255,255,0.4)",
                paddingHorizontal: 10,
                paddingVertical: 7,
                borderRadius: 14,
              }}
            >
              {f}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
  if (compact)
    return (
      <Touch label={`Se ${name}s udvikling`} onPress={onPress ?? (() => {})}>
        {panel}
      </Touch>
    );
  return (
    <View style={{ marginVertical: 23 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          marginBottom: 14,
        }}
      >
        <Head size={24}>
          {name} · {age} uger
        </Head>
        <Text style={{ fontSize: 12, color: C.green }}>Jeres kapitler</Text>
      </View>
      <ScrollView
        ref={rail}
        horizontal
        showsHorizontalScrollIndicator={false}
        onContentSizeChange={() =>
          rail.current?.scrollTo({
            x: Math.max(0, currentIndex - 1) * 138,
            animated: false,
          })
        }
        contentContainerStyle={{ gap: 10, paddingBottom: 16 }}
      >
        {journeyPhases.map((p, i) => (
          <Touch
            key={p.id}
            label={`Vis fase: ${p.label}`}
            selected={selected === i}
            onPress={() => setSelected(i)}
            style={{
              width: 128,
              minHeight: 100,
              borderRadius: 17,
              padding: 12,
              borderWidth: 2,
              borderColor: selected === i ? C.green : "transparent",
              backgroundColor: selected === i ? C.sage : C.cream,
            }}
          >
            <Text style={{ fontSize: 10, color: "#405647" }}>
              {i === currentIndex ? "LIGE NU" : `0${i + 1}`}
            </Text>
            <Text
              style={{
                fontSize: 14,
                lineHeight: 18,
                fontWeight: "600",
                color: "#233C31",
                marginTop: 9,
              }}
            >
              {p.short}
            </Text>
          </Touch>
        ))}
      </ScrollView>
      {panel}
      {!now && (
        <Touch
          label="Tilbage til nuværende fase"
          onPress={() => setSelected(currentIndex)}
          style={{ paddingVertical: 14 }}
        >
          <Text style={{ fontSize: 13, color: C.green }}>
            ← Tilbage til {name}s fase
          </Text>
        </Touch>
      )}
      <Copy style={{ fontSize: 11, lineHeight: 16, marginTop: 13 }}>
        Alder er en guide, ikke en deadline. Især pubertet og voksenliv varierer
        med race og individ. Kapitlerne følger fødselsdatoen; socialisering og
        læring fortsætter hele livet.
      </Copy>
    </View>
  );
}
