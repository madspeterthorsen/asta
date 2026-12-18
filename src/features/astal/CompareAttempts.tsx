import React, { useState } from "react";
import { View } from "react-native";
import { attemptComparison, contrastNotes } from "./attemptComparison";
import { attemptFilters, ratingDate } from "./attemptFilters";
import { Chip, Field, wrap } from "./Journal";
import { AppText as Text } from "./Typography";
import { C, S, Touch } from "./ui";
import { ratings, type Data } from "./model";
import type { LessonId } from "./knowledge";
const date = (v: string) => v.slice(0, 10).split("-").reverse().join(".");
const body = { color: C.dark, fontSize: 15, lineHeight: 21 };
const card = { backgroundColor: C.sage, padding: 12, borderRadius: 16, gap: 6 };

export function CompareAttempts({
  data,
  id,
  place,
  variation,
  inline = false,
}: {
  data: Data;
  id: LessonId;
  place: string;
  variation?: string;
  inline?: boolean;
}) {
  const [open, toggle] = useState(false),
    [query, search] = useState(""),
    [chosen, choose] = useState<string>(),
    [same, filter] = useState(false),
    [limit, more] = useState(3),
    [pair, compare] = useState(false),
    [success, showEasy] = useState(false);
  const [left, setLeft] = useState(id === "alone" ? "med nøgler" : ""),
    [right, setRight] = useState(id === "alone" ? "uden nøgler" : "");
  const all = React.useMemo(
    () => attemptComparison(data, id, place),
    [data, id, place],
  );
  const { selected, missing, description } = attemptFilters(
    all.variants,
    query,
    inline ? chosen : same ? variation : undefined,
  );
  function resetFilters() {
    choose(undefined);
    filter(false);
    search("");
    more(3);
    showEasy(false);
  }
  const stats = React.useMemo(
    () =>
      selected !== undefined || query
        ? attemptComparison(data, id, place, query, selected)
        : all,
    [all, query, selected],
  );
  const { entries, recent, lastEasy, rated } = stats;
  const contrast = pair
    ? contrastNotes(
        entries.flatMap((e) => (e.status === "Gennemført" ? [e.item] : [])),
        left,
        right,
      )
    : null;
  if (
    !inline &&
    !open &&
    !all.entries.length &&
    !data.completed.some((c) => c.id === id) &&
    !data.drafts?.[id] &&
    !data.stopped?.some((a) => a.id === id)
  )
    return null;
  const first = stats.firstRated,
    last = stats.lastRated;
  return (
    <View style={{ gap: 12 }}>
      {!inline && (
        <View style={wrap}>
          <Chip
            label={open ? "Skjul sammenligning" : "Sammenlign forsøg"}
            active={open}
            press={() => toggle(!open)}
          />
        </View>
      )}
      {(inline || open) && (
        <>
          {!inline && <Text style={S.label}>Samme øvelse · {place}</Text>}
          {!all.entries.length ? (
            <Text style={S.muted}>
              Ingen forsøg her endnu. Vælg et andet sted for at se tidligere
              forsøg.
            </Text>
          ) : (
            <>
              {inline && (all.variants.length > 0 || selected) ? (
                <View style={wrap}>
                  <Chip
                    label="Alle varianter"
                    active={!selected}
                    press={() => {
                      choose(undefined);
                      more(3);
                    }}
                  />
                  {all.variants.map((v, i) => (
                    <Chip
                      key={v}
                      label={
                        v.length > 29
                          ? i + 1 + " · " + v.slice(0, 24).trim() + "…"
                          : v
                      }
                      active={selected === v}
                      press={() => {
                        choose(v);
                        more(3);
                      }}
                    />
                  ))}
                </View>
              ) : (
                !inline &&
                !!variation && (
                  <View style={wrap}>
                    <Chip
                      label="Alle varianter"
                      active={!same}
                      press={() => filter(false)}
                    />
                    <Chip
                      label="Valgt variant"
                      active={same}
                      press={() => filter(true)}
                    />
                  </View>
                )
              )}
              <Field
                label={
                  id === "alone"
                    ? "Søg fx med nøgler"
                    : "Søg i noter og varianter"
                }
                value={query}
                onChange={(s) => {
                  search(s);
                  more(3);
                }}
              />
              {!!description && (
                <View style={card}>
                  <Text style={body}>{description}</Text>
                  <Touch
                    onPress={resetFilters}
                    style={{ minHeight: 44, justifyContent: "center" }}
                  >
                    <Text style={S.link}>Nulstil filtre</Text>
                  </Touch>
                </View>
              )}
              {!entries.length ? (
                <Text accessibilityLiveRegion="polite" style={S.muted}>
                  {missing
                    ? "Ingen forsøg med den valgte variant her. Vælg et andet sted eller alle varianter."
                    : "Ingen fund. Prøv en anden variant eller et kortere søgeord."}
                </Text>
              ) : (
                <>
                  <View style={card}>
                    <Text accessibilityLiveRegion="polite" style={body}>
                      {stats.count} gennemført · {stats.stopped} afbrudt
                      {stats.draft ? " · 1 kladde" : ""}
                    </Text>
                    {rated >= 2 && first?.feedback && last?.feedback ? (
                      <>
                        <Text style={S.link}>Første og seneste vurdering</Text>
                        <Text style={body}>
                          {ratingDate(first, last.date)} ·{" "}
                          {ratings[first.feedback]}
                          {"\n"}
                          {ratingDate(last, first.date)} ·{" "}
                          {ratings[last.feedback]}
                        </Text>
                      </>
                    ) : (
                      <Text style={S.muted}>
                        Der skal to vurderinger til for at sammenligne.
                      </Text>
                    )}
                    {!!recent.length && (
                      <Text style={S.muted}>
                        Seneste{" "}
                        {recent.length === 1
                          ? "vurdering"
                          : recent.length + " vurderinger"}{" "}
                        · {recent.map((c) => ratings[c.feedback!]).join(" → ")}
                      </Text>
                    )}
                    {!!rated && (
                      <Text style={S.muted}>
                        {stats.easy} af {rated} vurderet som let
                      </Text>
                    )}
                    {lastEasy && (
                      <>
                        <Touch
                          expanded={success}
                          onPress={() => showEasy(!success)}
                          style={{ minHeight: 44, justifyContent: "center" }}
                        >
                          <Text style={S.link}>
                            Senest let · {date(lastEasy.date)}{" "}
                            {success ? "−" : "+"}
                          </Text>
                        </Touch>
                        {success && (
                          <Text style={body}>
                            {[
                              lastEasy.at?.slice(11),
                              lastEasy.variation,
                              lastEasy.note,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "Ingen note"}
                          </Text>
                        )}
                      </>
                    )}
                  </View>
                  <View style={wrap}>
                    <Chip
                      label={
                        pair
                          ? "Luk sammenligning af situationer"
                          : "Sammenlign to situationer"
                      }
                      active={pair}
                      press={() => compare(!pair)}
                    />
                  </View>
                  {pair && (
                    <View style={{ gap: 8 }}>
                      <Text style={S.muted}>
                        Skriv to udtryk fra dine noter. Kun vurderede forsøg i
                        det viste udvalg tæller.
                      </Text>
                      <Field
                        label="Første udtryk"
                        value={left}
                        onChange={setLeft}
                        max={60}
                      />
                      <Field
                        label="Andet udtryk"
                        value={right}
                        onChange={setRight}
                        max={60}
                      />
                      {contrast ? (
                        <>
                          <View style={wrap}>
                            {contrast.groups.map((g, i) => (
                              <View
                                key={i}
                                style={[card, { flexGrow: 1, flexBasis: 106 }]}
                              >
                                <Text style={S.link}>{i ? right : left}</Text>
                                <Text style={body}>
                                  {g.count
                                    ? g.easy + " af " + g.count + " let"
                                    : "Ingen vurderinger"}
                                </Text>
                              </View>
                            ))}
                          </View>
                          {!!contrast.ambiguous && (
                            <Text style={S.muted}>
                              Udeladt med begge udtryk · {contrast.ambiguous}
                            </Text>
                          )}
                        </>
                      ) : (
                        <Text style={S.muted}>Vælg to forskellige udtryk.</Text>
                      )}
                    </View>
                  )}
                  <Text style={S.label}>
                    {description ? "Filtrerede forsøg" : "Alle forsøg"} · nyeste
                    først
                  </Text>
                  {entries
                    .slice(0, limit)
                    .map(({ item, status, number, dayNumber }) => (
                      <View
                        key={number}
                        style={{
                          borderTopWidth: 1,
                          borderColor: C.line,
                          paddingTop: 10,
                          gap: 4,
                        }}
                      >
                        <Text style={S.link}>
                          {dayNumber ? "Forsøg " + dayNumber + " · " : ""}
                          {status}
                          {"feedback" in item
                            ? " · " +
                              (item.feedback
                                ? ratings[item.feedback]
                                : "Ikke vurderet")
                            : ""}
                        </Text>
                        <Text style={S.muted}>
                          {[
                            date(item.date),
                            item.at?.slice(11, 16),
                            item.edition,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </Text>
                        {item.firstDraftAt && (
                          <Text style={S.muted}>
                            Første kladde · {date(item.firstDraftAt)} kl.{" "}
                            {item.firstDraftAt.slice(11)}
                          </Text>
                        )}
                        {!!item.variation && (
                          <Text style={S.muted}>{item.variation}</Text>
                        )}
                        {!!item.note && <Text style={body}>{item.note}</Text>}
                      </View>
                    ))}
                  {entries.length > limit && (
                    <Chip
                      label={
                        "Vis flere forsøg (" + (entries.length - limit) + ")"
                      }
                      press={() => more(limit + 10)}
                    />
                  )}
                </>
              )}
            </>
          )}
        </>
      )}
    </View>
  );
}
