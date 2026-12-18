import React, { useState } from "react";
import { View } from "react-native";
import { Chip, wrap, box } from "./Journal";
import { Touch, Head, S } from "./ui";
import { AppText as Text } from "./Typography";
import { INFO, type Data } from "./model";
import type { LessonId } from "./knowledge";
import { historyEntries } from "./attemptComparison";
import { CompareAttempts } from "./CompareAttempts";
export function TrainingHistory({ data }: { data: Data }) {
  const [open, toggle] = useState(false);
  const [chosen, select] = useState<LessonId>();
  const [location, locate] = useState<string>();
  const entries = React.useMemo(() => historyEntries(data), [data]);
  const ids = [...new Set(entries.map((r) => r.item.id))];
  const id = chosen && ids.includes(chosen) ? chosen : ids[0];
  const places = [
    ...new Set(
      entries
        .filter((r) => r.item.id === id)
        .map((r) => r.item.place || "Hjemme"),
    ),
  ];
  const place = location && places.includes(location) ? location : places[0];
  return (
    <View style={box}>
      <Touch
        label="Træningshistorik"
        expanded={open}
        onPress={() => toggle(!open)}
        style={{ minHeight: 46, justifyContent: "center" }}
      >
        <View style={[S.row, wrap]}>
          <Head size={20}>Træningshistorik</Head>
          <Text style={S.link}>{open ? "Skjul −" : "Vis +"}</Text>
        </View>
        <Text style={S.muted}>
          Sammenlign forsøg på samme sted på tværs af alle uger.
        </Text>
      </Touch>
      {open &&
        (!id ? (
          <Text style={S.muted}>
            Her vises dine gemte forsøg, så snart du har trænet.
          </Text>
        ) : (
          <>
            <Text style={S.label}>Øvelse</Text>
            <View style={wrap}>
              {ids.map((k) => (
                <Chip
                  key={k}
                  label={INFO[k].category}
                  active={k === id}
                  press={() => {
                    if (k !== id) {
                      select(k);
                      locate(undefined);
                    }
                  }}
                />
              ))}
            </View>
            <Text style={S.label}>Sted</Text>
            <View style={wrap}>
              {places.map((p) => (
                <Chip
                  key={p}
                  label={p}
                  active={p === place}
                  press={() => locate(p)}
                />
              ))}
            </View>
            <Text accessibilityLiveRegion="polite" style={S.label}>
              {INFO[id].title} · {place}
            </Text>
            <CompareAttempts
              key={id}
              data={data}
              id={id}
              place={place}
              inline
            />
          </>
        ))}
    </View>
  );
}
