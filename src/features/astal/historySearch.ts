import { walkHistory, walkKey } from "./walkHistory";
import {
  INFO,
  ratings,
  type Data,
  type Attempt,
  type Completion,
} from "./model";

import { historyMatcher } from "./historyTerms";
export const historyFilters = {
  all: "Alle",
  moment: "Minder",
  easy: "Vurderet Let",
  training: "Træning",
  note: "Noter",
  walk: "Gåture",
};
export type HistoryFilter = keyof typeof historyFilters;

function trainingRow(
  a: Attempt | Completion,
  status: "Gennemført" | "Afbrudt" | "Kladde",
) {
  return {
    kind: "training" as const,
    date: a.date,
    time: a.at?.slice(11, 16) ?? "",
    label: [INFO[a.id].category, a.place].filter(Boolean).join(" · "),
    title: INFO[a.id].title,
    status,
    rating: "feedback" in a && a.feedback ? ratings[a.feedback] : "",
    note: [a.edition, a.variation, a.note].filter(Boolean).join(" · "),
  };
}
export function searchableEvent(e: NonNullable<Data["events"]>[number]) {
  return (
    e.kind === "note" || (e.kind === "toilet" && e.detail !== "Uheld inde")
  );
}
export function searchHistory(
  data: Data,
  query: string,
  filter: "search" | HistoryFilter = "search",
  author = "",
) {
  if (!query.trim() && filter === "search") return [];
  const matches = historyMatcher(query);
  const { walks, groups } = walkHistory(data.events);
  const rows = [
    ...(data.moments ?? []).map((m) => ({
      kind: "moment" as const,
      date: m.date,
      time: "",
      label: "Minde",
      note: m.title,
      status: "",
      rating: "",
      title: "",
    })),
    ...(data.events ?? [])
      .filter((e) => e.kind === "note")
      .map((e) => ({
        kind: "note" as const,
        author: e.by?.trim() || "",
        date: e.at.slice(0, 10),
        time: e.at.slice(11, 16),
        label: "Dagbogsnote",
        note: e.detail,
        status: "",
        rating: "",
        title: "",
      })),
    ...walks.map((first) => {
      const events = groups.get(walkKey(first)) ?? [first];
      const date = first.at.slice(0, 10);
      return {
        date,
        kind: "walk" as const,
        dates: events.map((e) => e.at.slice(0, 10)),
        time: first.at.slice(11, 16),
        label: "Gåtur",
        status: "",
        rating: "",
        title: "",
        timestamps: events.map((e) => e.at).join(" "),
        note: events
          .map((e, i) => {
            const day = e.at.slice(0, 10);
            const time =
              day === date
                ? e.at.slice(11, 16)
                : day.split("-").reverse().join(".") +
                  " kl. " +
                  e.at.slice(11, 16);
            return [
              i ? time : "",
              e.route,
              e.detail === "Begge dele" ? "Tisset og afføring" : e.detail,
              e.by,
            ]
              .filter(Boolean)
              .join(" · ");
          })
          .join("\n"),
      };
    }),
    ...data.completed.map((c) => trainingRow(c, "Gennemført")),
    ...(data.stopped ?? []).map((a) => trainingRow(a, "Afbrudt")),
    ...Object.values(data.drafts ?? {}).flatMap((a) =>
      a ? [trainingRow(a, "Kladde")] : [],
    ),
  ];
  return rows
    .filter((r) => {
      if (filter === "easy") {
        if (r.status !== "Gennemført" || r.rating !== ratings.easy)
          return false;
      } else if (filter !== "all" && filter !== "search" && r.kind !== filter)
        return false;
      if (
        filter === "note" &&
        author &&
        (r.kind !== "note" || r.author !== author)
      )
        return false;
      return matches(
        [
          historyFilters[r.kind],
          r.label,
          r.kind === "note" ? r.author : "",
          r.title,
          r.status,
          r.rating,
          r.note,
          r.time,
          "timestamps" in r ? r.timestamps : "",
          r.date,
          r.date.split("-").reverse().join("."),
        ].join(" "),
        r.kind === "walk" ? r.dates : [r.date],
      );
    })
    .sort(
      (a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time),
    );
}
