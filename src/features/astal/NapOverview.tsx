import React, { useState } from "react";
import { View } from "react-native";
import { AppText as Text } from "./Typography";
import { C, S, Touch, Head } from "./ui";
import { napWeek } from "./napWeek";
import { shiftDay, type EventItem } from "./model";

const date = (s: string) => s.slice(8, 10) + "." + s.slice(5, 7);
const stamp = (s: string) => date(s) + " kl. " + s.slice(11);
const count = (n: number) => (n === 1 ? "1 lur" : n + " lure");

export function NapOverview({
  events,
  end,
  edit,
  compact,
}: {
  events?: EventItem[];
  end: string;
  edit: (e: EventItem) => void;
  compact: boolean;
}) {
  const [expanded, toggle] = useState(false);
  const week = React.useMemo(() => napWeek(events, end), [events, end]);
  const prior = React.useMemo(
    () => napWeek(events, shiftDay(end, -7)),
    [events, end],
  );
  const { naps, open, accidents, matches, matchedNaps } = week;
  const empty = !naps.length && !open.length && !accidents.length;
  const detail = (e: EventItem, text: string) => (
    <Touch
      key={e.key}
      label={"Ret " + text}
      onPress={() => edit(e)}
      style={{
        minHeight: 46,
        justifyContent: "center",
        borderTopWidth: 1,
        borderColor: C.line,
      }}
    >
      <Text style={{ color: C.dark, fontSize: 14, lineHeight: 21 }}>
        {text} ›
      </Text>
    </Touch>
  );
  const show = !compact || expanded;
  return (
    <View
      style={{ backgroundColor: C.sage, borderRadius: 20, padding: 16, gap: 9 }}
    >
      <Touch
        label="Lure og uheld"
        expanded={expanded}
        onPress={() => toggle(!expanded)}
        style={{ gap: 6 }}
      >
        <View style={[S.row, { flexWrap: "wrap", gap: 4 }]}>
          <Head size={19}>Lure og uheld</Head>
          <Text style={S.link}>{expanded ? "Skjul −" : "Vis mere +"}</Text>
        </View>
        <Text style={S.muted}>
          {date(week.start)} – {date(end)}
          {compact ? "  ·  Sidste 7 dage" : ""}
        </Text>
        {empty ? (
          <Text style={S.muted}>Ingen lure eller uheld registreret.</Text>
        ) : (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            <Text style={{ color: "#bed8ff", fontSize: 16, fontWeight: "600" }}>
              {naps.length === 1
                ? "1 afsluttet lur"
                : naps.length + " afsluttede lure"}
            </Text>
            <Text style={{ color: "#ffb8a7", fontSize: 16, fontWeight: "600" }}>
              {accidents.length} uheld
            </Text>
          </View>
        )}
      </Touch>
      {show && !empty && (
        <Text style={{ color: C.dark, lineHeight: 21, fontSize: 15 }}>
          {matches.length
            ? matches.length +
              " af " +
              accidents.length +
              " uheld skete inden for 30 min. efter " +
              count(matchedNaps) +
              "."
            : !accidents.length
              ? "Ingen uheld registreret."
              : !naps.length
                ? "Ingen registreret opvågning i de 30 min. før et uheld."
                : "Ingen uheld inden for 30 min. efter de registrerede opvågninger."}
        </Text>
      )}
      {!expanded &&
        open.map((e) =>
          detail(
            e,
            "Sluttid mangler · " + stamp(e.at) + (e.by ? " · " + e.by : ""),
          ),
        )}
      {expanded && (
        <View style={{ gap: 6 }}>
          <Text style={S.muted}>
            Lure tæller den dag, hvalpen vågner. Kun lure med sluttid indgår i
            optællingen. Uheld tæller på den dag, de sker.
          </Text>
          <View
            style={{
              backgroundColor: C.paper,
              borderRadius: 14,
              padding: 12,
              gap: 6,
            }}
          >
            <Text style={{ color: C.green, fontWeight: "600" }}>
              Sammenlign uger
            </Text>
            {[week, prior].map((w) => {
              const active = w.days.filter(
                (row) =>
                  row.naps.length || row.open.length || row.accidents.length,
              ).length;
              return (
                <View key={w.start} style={{ gap: 3 }}>
                  <Text style={{ color: C.dark }}>
                    {date(w.start)} – {date(w.end)}
                  </Text>
                  <Text style={S.muted}>
                    {active
                      ? count(w.naps.length) +
                        " med sluttid · " +
                        w.accidents.length +
                        " uheld · " +
                        w.matches.length +
                        " efter lur"
                      : "Ingen registreringer"}
                  </Text>
                  {!!active && (
                    <Text style={S.muted}>
                      Lur eller uheld registreret på {active} af 7 dage
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
          {empty ? (
            <Text style={S.muted}>
              Vælg Start lur, når hvalpen falder i søvn, og Afslut lur, når den
              vågner. Registrér uheld under Toilet → Uheld inde.
            </Text>
          ) : (
            <Text style={S.muted}>
              Tryk på en registrering for at rette den.
            </Text>
          )}
          {!empty &&
            week.days.map((row) => (
              <View key={row.date} style={{ gap: 4, paddingTop: 10 }}>
                <Text
                  style={{ color: C.green, fontWeight: "600", fontSize: 14 }}
                >
                  {date(row.date)} ·{" "}
                  {row.naps.length || row.accidents.length || row.open.length
                    ? (row.naps.length === 1
                        ? "1 afsluttet lur"
                        : row.naps.length + " afsluttede lure") +
                      " · " +
                      row.accidents.length +
                      " uheld"
                    : "Ingen registreringer"}
                </Text>
                {row.open.map((e) =>
                  detail(
                    e,
                    "Sluttid mangler · " +
                      stamp(e.at) +
                      (e.by ? " · " + e.by : ""),
                  ),
                )}
                {row.accidents.map(({ item, nap }) =>
                  detail(
                    item,
                    "Uheld " +
                      stamp(item.at) +
                      (nap ? "\nVågnede " + stamp(nap.end!) : ""),
                  ),
                )}
                {row.naps.map((n) =>
                  detail(
                    n,
                    "Lur " +
                      stamp(n.at) +
                      " – " +
                      (n.at.slice(0, 10) === n.end!.slice(0, 10)
                        ? n.end!.slice(11)
                        : stamp(n.end!)),
                  ),
                )}
              </View>
            ))}
        </View>
      )}
    </View>
  );
}
