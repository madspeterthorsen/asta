import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { router } from "expo-router";
import { items } from "../../content";
import { Icon } from "../../components/Icon";

const paper = "#F5F1E8",
  ink = "#262922",
  accent = "#9A513B",
  line = "#D9D6C9";
/** Text stays in normal layout; measured stations keep the SVG aligned at large font sizes. */
export function DesignPath({
  ids,
  completed,
  next,
  current,
}: {
  ids: string[];
  completed: string[];
  next?: string;
  current?: string;
}) {
  const [centers, setCenters] = useState<Record<string, number>>({});
  const [height, setHeight] = useState(0);
  const points = ids.map((id, i) => ({
    id,
    x: i % 2 ? 52 : 24,
    y: centers[id],
  }));
  const ready = points.every((p) => p.y !== undefined);
  const d = ready
    ? points
        .map((point, i) => {
          if (!i) return `M ${point.x} ${point.y}`;
          const previous = points[i - 1];
          const mid = (previous.y + point.y) / 2;
          return `C ${previous.x} ${mid}, ${point.x} ${mid}, ${point.x} ${point.y}`;
        })
        .join(" ")
    : "";
  return (
    <View onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
      {ready && height > 0 && (
        <Svg
          {...(Platform.OS !== "web" ? { accessible: false } : {})}
          aria-hidden
          width={80}
          height={height}
          style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}
        >
          <Path
            d={d}
            fill="none"
            stroke={line}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </Svg>
      )}
      {ids.map((id, i) => {
        const item = items[id];
        const done = completed.includes(id);
        const doneLabel = item.kind === "article" ? "Læst" : "Gennemført";
        const paused = id === current;
        const upcoming = !current && id === next;
        const selected = paused || upcoming;
        const type = item.kind === "exercise" ? "Øvelse" : "Artikel";
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={`${item.title}, ${done ? doneLabel.toLocaleLowerCase("da") : upcoming ? "næste lektion" : item.kind === "exercise" ? "øvelse" : "artikel"}`}
            onPress={() =>
              router.push({
                pathname: "/content/[id]",
                params: { id, design: "warm" },
              })
            }
            onLayout={(e) => {
              const { y, height: rowHeight } = e.nativeEvent.layout;
              const center = y + rowHeight / 2;
              setCenters((old) =>
                old[id] === center ? old : { ...old, [id]: center },
              );
            }}
            style={({ pressed }) => [s.row, pressed && { opacity: 0.65 }]}
          >
            <View style={s.gutter}>
              <View
                style={[
                  s.station,
                  { marginLeft: i % 2 ? 28 : 0 },
                  selected && s.selected,
                  done && !selected && s.done,
                ]}
              >
                <Icon
                  name={
                    done && !paused
                      ? "check"
                      : item.kind === "exercise"
                        ? "paw"
                        : "book"
                  }
                  size={20}
                  color={selected ? paper : done ? accent : ink}
                />
              </View>
            </View>
            <View style={s.copy}>
              {selected && (
                <Text style={s.status}>
                  {paused ? "Jeres plads er gemt" : "Næste lektion"}
                </Text>
              )}
              <Text style={[s.title, selected && { fontWeight: "600" }]}>
                {item.title}
              </Text>
              <Text style={s.meta}>
                {type} · {item.minutes} min{done ? ` · ${doneLabel}` : ""}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
const s = StyleSheet.create({
  row: {
    minHeight: 116,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 20,
    gap: 10,
  },
  gutter: { width: 80 },
  station: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: line,
    backgroundColor: paper,
    alignItems: "center",
    justifyContent: "center",
  },
  selected: { backgroundColor: ink, borderColor: ink },
  done: { borderColor: accent },
  copy: { flex: 1, gap: 5 },
  title: { fontSize: 16, lineHeight: 24, color: ink },
  meta: { fontSize: 12, lineHeight: 19, color: "#626459" },
  status: { fontSize: 12, lineHeight: 19, color: accent, fontWeight: "600" },
});
