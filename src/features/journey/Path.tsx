import { Icon } from "../../components/Icon";
import { Press, Reveal, Halo } from "../../components/motion";
import { useState } from "react";
import { Pressable, Text, View, useWindowDimensions } from "react-native";
import Svg, { Path } from "react-native-svg";
import { items } from "../../content";
import { openContent } from "../../components/content";
import { theme as t } from "../../theme";
export function LessonPath({
  ids,
  completed,
  next,
  active = true,
}: {
  ids: string[];
  completed: string[];
  next?: string;
  active?: boolean;
}) {
  const { fontScale } = useWindowDimensions();
  const stride = 176 + Math.max(0, fontScale - 1) * 100;
  const [width, setWidth] = useState(300);
  const points = ids.map((id, i) => ({
    id,
    x: Math.max(
      80,
      Math.min(
        width - 80,
        width * (i % 3 === 0 ? 0.3 : i % 3 === 1 ? 0.7 : 0.4),
      ),
    ),
    y: 64 + i * stride,
  }));
  const d = points
    .map((p, i) =>
      i === 0
        ? `M ${p.x} ${p.y}`
        : `C ${points[i - 1].x} ${p.y - stride / 2}, ${p.x} ${p.y - stride / 2}, ${p.x} ${p.y}`,
    )
    .join(" ");
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ height: ids.length * stride + 28 }}
    >
      <Svg
        width={width}
        height={ids.length * stride}
        style={{ position: "absolute" }}
      >
        <Path
          d={d}
          stroke="#E0DEEE"
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
      {points.map((p, index) => {
        const item = items[p.id],
          done = completed.includes(p.id),
          isNext = p.id === next;
        return (
          <Reveal
            delay={Math.min(index * 70, 210)}
            key={p.id}
            style={{
              position: "absolute",
              left: p.x - 80,
              top: p.y - 38,
              width: 160,
              alignItems: "center",
              gap: 8,
            }}
          >
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              {isNext && <Halo active={active} />}
              <Press
                accessibilityRole="button"
                accessibilityLabel={`${item.title}, ${done ? "gennemført" : isNext ? "næste lektion" : item.kind === "exercise" ? "øvelse" : "artikel"}`}
                onPress={() => openContent(p.id)}
                style={{
                  width: 76,
                  height: 76,
                  borderRadius: 38,
                  shadowColor: t.blue,
                  shadowOffset: { width: 0, height: 5 },
                  shadowRadius: 14,
                  shadowOpacity: isNext ? 0.16 : 0,
                  backgroundColor: done || isNext ? t.blue : "white",
                  borderColor: isNext ? t.blue : done ? t.blue : t.border,
                  borderWidth: 1,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon
                  name={
                    done ? "check" : item.kind === "exercise" ? "play" : "book"
                  }
                  size={28}
                  color={done || isNext ? "white" : t.blue}
                />
              </Press>
            </View>
            <Text
              style={{
                fontWeight: "700",
                fontSize: 15,
                textAlign: "center",
                color: t.text,
              }}
            >
              {item.title}
            </Text>
            <Text style={{ fontSize: 12, color: t.muted }}>
              {done
                ? "Gennemført"
                : isNext
                  ? "Næste lektion"
                  : `${item.minutes} min · ${item.kind === "exercise" ? "Øvelse" : "Artikel"}`}
            </Text>
          </Reveal>
        );
      })}
    </View>
  );
}
