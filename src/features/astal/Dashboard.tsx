import { MilestoneMark } from "./JourneyMarks";
import { stackWidgets, weekSpoken, latestDiary } from "./overviewLayout";
import {
  dayActivity,
  saveMemory,
  orderedMemories,
  removeMemory,
  sectionState,
  type DashboardSession,
} from "./dashboardSession";
export type { DashboardSession } from "./dashboardSession";
import { TrainingHistory } from "./TrainingHistory";
import { progressPeriods } from "./progressPeriods";
import {
  historyFilters,
  type HistoryFilter,
  searchHistory,
  searchableEvent,
} from "./historySearch";
import { Journal } from "./Journal";
import { DailyRatings } from "./Day";
import { displayDay, shortDate } from "./displayDay";
import { recentDays, shiftDay } from "./model";
import React, { useState } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  ScrollView,
  Modal,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import { AppText as Text } from "./Typography";
import { C, S, Icon, Touch, Head, Copy, Button } from "./ui";
import { Section } from "./visual";
import {
  INFO,
  homeWidgets,
  goalLabel,
  trainingStatus,
  type HomeWidget,
  type Data,
} from "./model";
import type { LessonId } from "./knowledge";
import { overview } from "../widgets/snapshot";

type Update = (fn: (d: Data) => Data) => Promise<boolean>;
const labels = {
  plan: "Dagens plan",
  week: "Sidste 7 dage",
  milestone: "Næste milepæl",
  diary: "Dagbog",
  latest: "Seneste aktivitet",
};
const colors = {
  plan: C.green,
  week: "#cbd9fa",
  milestone: "#cfebcc",
  diary: "#f5f0d7",
  latest: "#c5e8df",
};
const ink = "#112a20";
const dayLabel = (date: string) =>
  ["S", "M", "T", "O", "T", "F", "L"][
    new Date(date + "T12:00:00Z").getUTCDay()
  ];
const dateText = (d: string) => d.split("-").reverse().join(".");
const asDays = (n: number) => n + (n === 1 ? " dag" : " dage");
const milestones = [1, 3, 7, 14, 21, 30, 50, 75, 100];
function milestone(count: number) {
  return milestones.find((m) => m > count) ?? (Math.floor(count / 25) + 1) * 25;
}
function Ring({ value, total }: { value: number; total: number }) {
  return (
    <View style={styles.center}>
      <Svg width={60} height={60} viewBox="0 0 60 60">
        <Circle
          cx={30}
          cy={30}
          r={26}
          fill="none"
          stroke="#17352424"
          strokeWidth={5}
        />
        {!!value && (
          <Circle
            cx={30}
            cy={30}
            r={26}
            fill="none"
            stroke={ink}
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray={[(163.36 * value) / total, 164]}
            transform="rotate(-90 30 30)"
          />
        )}
      </Svg>
      <Text
        style={{
          position: "absolute",
          fontSize: total > 99 ? 11 : total > 9 ? 14 : 17,
          fontWeight: "600",
          color: ink,
        }}
      >
        {value}/{total}
      </Text>
    </View>
  );
}
const defaults: HomeWidget[] = ["plan", "week", "diary"];
type Props = {
  data: Data;
  date: string;
  update: Update;
  plan: () => void;
  progress: () => void;
  journey: () => void;
  compact?: boolean;
  openJournal?: () => void;
};
export function HomeOverview({
  data,
  date,
  plan,
  progress,
  journey,
  compact = false,
  openJournal,
  update,
}: Props) {
  const { days, active, planned, count, minutes, next } = overview(data, date);
  const [editing, edit] = useState(false);
  const selected = data.profile.widgets ?? defaults;
  const { width, fontScale } = useWindowDimensions();
  const stacked = stackWidgets(width, fontScale);
  const diary = selected.includes("diary");
  const latest = latestDiary(data);
  const openDiary = openJournal ?? progress;
  const [draft, setDraft] = useState<HomeWidget[]>(selected);
  const insets = useSafeAreaInsets();
  const [saving, save] = useState(false);
  const trained = new Set(data.completed.map((c) => c.date)).size;
  const target = milestone(trained);
  const shown = selected.filter(
    (w) =>
      w !== "diary" &&
      !(compact && diary && w === "latest") &&
      (data.profile.home || w !== "plan"),
  );
  return (
    <View style={{ marginBottom: 10 }}>
      <Section
        title="Mit overblik"
        action={() => {
          setDraft(selected);
          edit(true);
        }}
        link="Tilpas"
      />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {shown.map((w, index) => {
          if (w === "latest") {
            return (
              <Touch
                key={w}
                onPress={openDiary}
                label={"Seneste aktivitet. " + latest + ". Åbn dagbog"}
                style={{ flexGrow: 1, width: stacked ? "100%" : "48%" }}
              >
                <View
                  style={[
                    styles.block,
                    { backgroundColor: colors.latest, gap: 12 },
                  ]}
                >
                  <Text style={styles.ink}>Seneste aktivitet ↗</Text>
                  <Text style={[styles.ink, { fontSize: 16 }]}>{latest}</Text>
                </View>
              </Touch>
            );
          }
          const isPlan = w === "plan",
            isWeek = w === "week";
          const value = isPlan ? count : trained,
            total = isPlan ? planned.length : target;
          const subtitle = isPlan
            ? !total
              ? "Se i morgen"
              : count === total
                ? "Planen er klaret"
                : next
                  ? "Næste · " + INFO[next].category
                  : "Se planen"
            : isWeek
              ? active
                ? asDays(active) + " · ca. " + minutes + " min."
                : "Se jeres uge"
              : asDays(target) + " med træning";
          return (
            <Touch
              key={w}
              onPress={isPlan ? plan : isWeek ? progress : journey}
              label={
                labels[w] +
                ", " +
                (isWeek
                  ? subtitle.replace(/\.$/, "") + ". " + weekSpoken(data, days)
                  : isPlan
                    ? dateText(date) +
                      ". " +
                      (total ? count + " af " + total + " gennemført. " : "") +
                      subtitle
                    : trained + " af " + target + " træningsdage")
              }
              style={{
                width:
                  stacked || (shown.length % 2 && index === shown.length - 1)
                    ? "100%"
                    : "48%",
                flexGrow: 1,
              }}
            >
              <View style={[styles.block, { backgroundColor: colors[w] }]}>
                <View style={[S.row, { gap: 3 }]}>
                  <Text style={[styles.ink, { flex: 1, fontSize: 14 }]}>
                    {labels[w]}
                  </Text>
                  <View style={{ transform: [{ rotate: "-45deg" }] }}>
                    <Icon name="arrow" size={17} color={ink} />
                  </View>
                </View>
                {isWeek ? (
                  <View style={[S.row, { gap: 4, minHeight: 63 }]}>
                    {days.map((d, i) => (
                      <View
                        key={d.date}
                        style={{
                          flex: 1,
                          alignItems: "center",
                          justifyContent: "flex-end",
                          minHeight: 60,
                          gap: 5,
                        }}
                      >
                        <View
                          style={{
                            height: d.entries.length
                              ? 6 +
                                (31 * d.entries.length) /
                                  Math.max(
                                    1,
                                    ...days.map((day) => day.entries.length),
                                  )
                              : 3,
                            width: "76%",
                            maxWidth: 22,
                            borderRadius: 6,
                            backgroundColor: d.entries.length
                              ? ink
                              : "#112a2036",
                          }}
                        />
                        <Text
                          style={{
                            fontSize: stacked ? 13 : 11,
                            color: ink,
                            fontWeight: i === 6 ? "600" : "400",
                          }}
                        >
                          {dayLabel(d.date)}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : stacked && total > 0 ? (
                  <Text style={[styles.ink, { fontSize: 21 }]}>
                    {value} af {total} {isPlan ? "gennemført" : "træningsdage"}
                  </Text>
                ) : (
                  <View style={[S.row, { minHeight: 63, gap: 8 }]}>
                    {total ? (
                      <Ring value={value} total={total} />
                    ) : (
                      <Icon name="moon" size={42} color={ink} />
                    )}
                    {isPlan ? (
                      <View style={{ flex: 1, gap: 5, alignItems: "flex-end" }}>
                        {planned.map((id) => (
                          <View
                            key={id}
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <View
                              style={{
                                width: 7,
                                height: 7,
                                borderRadius: 4,
                                borderColor: ink,
                                borderWidth: 1,
                                backgroundColor: trainingStatus(data, id).today
                                  ? ink
                                  : "transparent",
                              }}
                            />
                            <View
                              style={{
                                height: 2,
                                width: 21,
                                backgroundColor: ink,
                                opacity: 0.6,
                              }}
                            />
                          </View>
                        ))}
                      </View>
                    ) : (
                      <Icon name="medal" color={ink} size={28} />
                    )}
                  </View>
                )}
                <Text style={[styles.ink, { fontSize: 13 }]}>{subtitle}</Text>
              </View>
            </Touch>
          );
        })}
      </View>
      {diary &&
        (compact ? (
          <Touch
            onPress={openDiary}
            label={"Seneste registrering. " + latest + ". Åbn dagbog"}
            style={{
              marginTop: 10,
              padding: 16,
              backgroundColor: C.panel,
              borderRadius: 20,
            }}
          >
            <View style={{ gap: 6 }}>
              <Text style={S.muted}>Seneste registrering</Text>
              <Text style={{ fontSize: 15 }}>{latest}</Text>
              <Text style={S.link}>Åbn dagbog →</Text>
            </View>
          </Touch>
        ) : (
          <Journal data={data} update={update} />
        ))}
      {!shown.length && !selected.includes("diary") && (
        <Copy>
          {selected.length
            ? "Planen vises, når I er hjemme."
            : "Vælg widgets under Tilpas."}
        </Copy>
      )}
      <Modal
        visible={editing}
        animationType="slide"
        transparent
        onRequestClose={() => edit(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#040f0aa3",
            paddingTop: insets.top + 24,
            justifyContent: "flex-end",
          }}
        >
          <Pressable
            onPress={() => edit(false)}
            accessibilityLabel="Annuller"
            style={{ flex: 1 }}
          />
          <View
            style={{
              backgroundColor: C.cream,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: 24,
              paddingBottom: Math.max(insets.bottom, 20),
              maxHeight: "95%",
            }}
          >
            <View style={S.row}>
              <Head size={28} style={{ flex: 1 }}>
                Tilpas forsiden
              </Head>
              <Touch
                onPress={() => edit(false)}
                label="Luk"
                style={{ padding: 10 }}
              >
                <Icon name="close" />
              </Touch>
            </View>
            <Copy>Vælg de widgets, du vil se under dagens øvelse.</Copy>
            <ScrollView style={{ marginVertical: 18 }}>
              {homeWidgets.map((w) => {
                const on = draft.includes(w);
                return (
                  <Touch
                    key={w}
                    label={labels[w]}
                    selected={on}
                    onPress={() =>
                      setDraft(
                        on ? draft.filter((x) => x !== w) : [...draft, w],
                      )
                    }
                  >
                    <View
                      style={[
                        S.row,
                        {
                          paddingVertical: 15,
                          borderBottomWidth: 1,
                          borderColor: C.line,
                        },
                      ]}
                    >
                      <View
                        style={[styles.badge, { backgroundColor: colors[w] }]}
                      >
                        <Icon
                          name={
                            {
                              plan: "plan",
                              week: "progress",
                              milestone: "medal",
                              diary: "book",
                              latest: "moon",
                            }[w]
                          }
                          color={ink}
                          size={22}
                        />
                      </View>
                      <Text
                        style={{ flex: 1, fontWeight: "600", fontSize: 16 }}
                      >
                        {labels[w]}
                      </Text>
                      <View
                        style={[
                          styles.center,
                          {
                            width: 27,
                            height: 27,
                            borderRadius: 14,
                            backgroundColor: on ? C.green : C.sage,
                          },
                        ]}
                      >
                        <Icon
                          name={on ? "check" : "plus"}
                          size={18}
                          color={on ? ink : C.dark}
                        />
                      </View>
                    </View>
                  </Touch>
                );
              })}
            </ScrollView>
            <Button
              label="Gem overblik"
              disabled={saving}
              onPress={async () => {
                save(true);
                const ok = await update((d) => ({
                  ...d,
                  profile: { ...d.profile, widgets: draft },
                }));
                save(false);
                if (ok) edit(false);
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
const areas = [
  ["Kontakt", "eye", "#e4f8bc"],
  ["Hvalpebid", "heart", "#ffce9d"],
  ["Mad", "food", "#e4f8bc"],
  ["Ro", "moon", "#bbd5fe"],
  ["Gåture", "paw", "#ffce9d"],
  ["Alene hjemme", "home", "#e3d2fa"],
  ["Toiletvaner", "water", "#b8e4de"],
  ["Socialisering", "friends", "#ffc9b7"],
] as const;
export function Practice({
  data,
  lesson,
}: {
  data: Data;
  lesson: (id: LessonId) => void;
}) {
  const [open, expand] = useState("");
  return (
    <View style={{ marginTop: 20 }}>
      <Head size={28}>Det øver I jer på</Head>
      <View style={{ gap: 10, marginTop: 16 }}>
        {[0, 2, 4, 6].map((idx) => (
          <View key={idx} style={{ gap: 10 }}>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {areas.slice(idx, idx + 2).map(([area, icon, tint]) => {
                const attempts = data.completed.filter(
                  (c) => INFO[c.id].area === area,
                );
                const selected = open === area;
                return (
                  <Touch
                    key={area}
                    label={area + ", " + goalLabel(attempts.length)}
                    style={{ flex: 1 }}
                    selected={selected}
                    onPress={() => expand(selected ? "" : area)}
                  >
                    <View
                      style={{
                        padding: 14,
                        borderRadius: 21,
                        borderWidth: 1,
                        borderColor: selected ? tint : C.line,
                        backgroundColor: selected ? C.sage : C.paper,
                        gap: 4,
                      }}
                    >
                      <View style={[S.row, { marginBottom: 7 }]}>
                        <View
                          style={[
                            styles.badge,
                            { backgroundColor: tint + "1c" },
                          ]}
                        >
                          <Icon name={icon} size={25} color={tint} />
                        </View>
                        <View
                          style={{
                            transform: [
                              { rotate: selected ? "-90deg" : "90deg" },
                            ],
                          }}
                        >
                          <Icon name="chevron" size={17} color={tint} />
                        </View>
                      </View>
                      <Text style={{ fontWeight: "600", fontSize: 16 }}>
                        {area}
                      </Text>
                      <Text style={{ fontSize: 15, color: tint }}>
                        {attempts.length
                          ? goalLabel(attempts.length)
                          : "Se øvelser"}
                      </Text>
                    </View>
                  </Touch>
                );
              })}
            </View>
            {areas.slice(idx, idx + 2).some(([a]) => a === open) && (
              <View
                style={{
                  borderRadius: 18,
                  backgroundColor: C.sage,
                  paddingHorizontal: 14,
                }}
              >
                {(Object.keys(INFO) as LessonId[])
                  .filter((id) => INFO[id].area === open)
                  .map((id) => {
                    const status = trainingStatus(data, id);
                    return (
                      <Touch
                        key={id}
                        label={"Start " + INFO[id].category}
                        onPress={() => lesson(id)}
                      >
                        <View style={[S.row, { paddingVertical: 14 }]}>
                          <View style={{ flex: 1 }}>
                            <Text style={{ fontSize: 16, fontWeight: "600" }}>
                              {INFO[id].category}
                            </Text>
                            <Copy style={{ fontSize: 13 }}>
                              {status.gentle
                                ? "1 min. · Lettere udgave"
                                : INFO[id].minutes + " min."}
                              {status.last
                                ? " · Sidst " + dateText(status.last.date)
                                : ""}
                            </Copy>
                          </View>
                          <Icon name="play" size={18} />
                        </View>
                      </Touch>
                    );
                  })}
              </View>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

function ProgressPeriods({ data, end }: { data: Data; end: string }) {
  const [open, toggle] = useState(false);
  const periods = React.useMemo(() => progressPeriods(data, end), [data, end]);
  return (
    <View
      style={{
        marginTop: 16,
        paddingHorizontal: 14,
        paddingVertical: 6,
        backgroundColor: C.panel,
        borderRadius: 18,
        gap: 6,
      }}
    >
      <Touch
        label="90 dages træning"
        expanded={open}
        onPress={() => toggle(!open)}
        style={{ minHeight: 46, justifyContent: "center" }}
      >
        <View style={[S.row, { flexWrap: "wrap", gap: 6 }]}>
          <Head size={18}>90 dages træning</Head>
          <Text style={S.link}>{open ? "Skjul −" : "Vis +"}</Text>
        </View>
      </Touch>
      {open && (
        <>
          <Text style={S.muted}>
            {data.profile.home && data.profile.arrival
              ? "Hjemkomst " + dateText(data.profile.arrival) + ". "
              : ""}
            Kun dage med gennemførte øvelser tæller som træningsdage.
          </Text>
          {!periods.length && (
            <Text style={S.muted}>
              Den valgte periode ligger før hjemkomsten.
            </Text>
          )}
          {periods.map((r) => (
            <View
              key={r.from}
              style={{
                paddingVertical: 10,
                gap: 4,
                borderTopWidth: 1,
                borderColor: C.line,
              }}
            >
              <Text style={{ color: C.green, fontWeight: "600" }}>
                {r.from === r.to
                  ? dateText(r.from)
                  : dateText(r.from) + " – " + dateText(r.to)}
              </Text>
              <Text style={{ color: C.dark, lineHeight: 21 }}>
                {r.done
                  ? r.done +
                    " gennemført på " +
                    r.days +
                    (r.days === 1 ? " dag" : " dage")
                  : r.stopped || r.drafts
                    ? "Ingen gennemførte øvelser"
                    : "Ingen registrerede forsøg"}
              </Text>
              {!!r.rated && (
                <Text style={S.muted}>
                  {r.easy} af {r.rated} vurderet som let
                </Text>
              )}
              {!!(r.stopped + r.drafts) && (
                <Text style={S.muted}>
                  {r.stopped} afbrudt · {r.drafts}{" "}
                  {r.drafts === 1 ? "kladde" : "kladder"}
                </Text>
              )}
            </View>
          ))}
        </>
      )}
    </View>
  );
}
export function Week({
  data,
  date,
  update,
  lesson,
  session: external,
}: {
  data: Data;
  date: string;
  update: Update;
  lesson: (id: LessonId) => void;
  session?: DashboardSession;
}) {
  const [local] = useState<DashboardSession>({});
  const session = external ?? local;
  const week = React.useMemo(() => sectionState(session, "week"), [session]);
  const { choice, offset } = React.useSyncExternalStore(
    week.subscribe,
    week.read,
    week.read,
  );
  const end = shiftDay(date, -7 * offset);
  const days = recentDays(data, end);
  const [details, expand] = useState(false);
  const rows = days.map((row) => ({
    ...row,
    activity: dayActivity(data, row.date, row.entries.length),
  }));
  const day =
    rows.find((row) => row.date === choice) ??
    rows
      .slice()
      .reverse()
      .find(({ activity: a }) => a.completed || a.drafts || a.stopped) ??
    rows[6];
  const move = (weeks: number) => week.patch({ offset: weeks, choice: null });
  const unfinished = [
    ...Object.values(data.drafts ?? {}).filter((x) => x?.date === day.date),
  ];
  const stopped = (data.stopped ?? []).filter((x) => x.date === day.date);
  return (
    <View style={{ marginTop: 24, gap: 12 }}>
      <View style={S.row}>
        <Head size={26}>{offset ? "Tidligere træning" : "Seneste 7 dage"}</Head>
        {!!offset && (
          <Touch
            style={styles.step}
            label="Tilbage til denne uge"
            onPress={() => move(0)}
          >
            <Icon name="plan" size={23} />
          </Touch>
        )}
      </View>
      <View
        style={[
          S.row,
          { backgroundColor: C.paper, borderRadius: 18, paddingHorizontal: 5 },
        ]}
      >
        <Touch
          label="Forrige 7 dage"
          onPress={() => move(offset + 1)}
          style={styles.step}
        >
          <View style={{ transform: [{ rotate: "180deg" }] }}>
            <Icon name="chevron" size={20} />
          </View>
        </Touch>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            flex: 1,
            textAlign: "center",
          }}
        >
          {shortDate(rows[0].date, date)} – {shortDate(end, date)}
        </Text>
        <Touch
          label="Næste 7 dage"
          disabled={!offset}
          onPress={() => move(offset - 1)}
          style={styles.step}
        >
          <Icon name="chevron" size={20} />
        </Touch>
      </View>
      <View style={[S.row, { gap: 4 }]}>
        {rows.map((row) => {
          const on = day === row;
          const { completed, stopped, drafts, summary } = row.activity;
          return (
            <Touch
              key={row.date}
              selected={on}
              label={"Vis " + dateText(row.date) + ", " + summary}
              style={{ flex: 1 }}
              onPress={() => week.patch({ choice: row.date })}
            >
              <View
                style={[
                  styles.center,
                  {
                    backgroundColor: on ? C.green : C.paper,
                    borderRadius: 24,
                    gap: 5,
                    paddingVertical: 11,
                  },
                ]}
              >
                <Text style={{ fontSize: 15, color: on ? ink : C.muted }}>
                  {dayLabel(row.date)}
                </Text>
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: "600",
                    color: on ? ink : C.dark,
                  }}
                >
                  {Number(row.date.slice(-2))}
                </Text>
                <View
                  style={{
                    height: 7,
                    width: 7,
                    borderRadius: 4,
                    backgroundColor:
                      completed || drafts || stopped
                        ? on
                          ? ink
                          : C.green
                        : "transparent",
                  }}
                />
              </View>
            </Touch>
          );
        })}
      </View>
      <Text
        accessibilityLiveRegion="polite"
        style={{ fontSize: 18, fontWeight: "600", marginTop: 8 }}
      >
        {displayDay(day.date, date)}
      </Text>
      {!day.entries.length && !unfinished.length && !stopped.length && (
        <Copy>Ingen træning denne dag.</Copy>
      )}
      {unfinished.map(
        (draft) =>
          draft && (
            <Button
              key={draft.id}
              label={"Fortsæt " + INFO[draft.id].category}
              onPress={() => lesson(draft.id)}
            />
          ),
      )}
      <DailyRatings key={day.date} data={data} update={update} day={day.date} />
      {stopped.map((item, i) => (
        <Touch
          key={i}
          onPress={() => lesson(item.id)}
          style={{ backgroundColor: C.panel, padding: 16, borderRadius: 18 }}
        >
          <View style={S.row}>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={{ fontSize: 18, fontWeight: "600" }}>
                {INFO[item.id].category}
              </Text>
              <Copy>Afbrudt{item.note ? " · " + item.note : ""}</Copy>
            </View>
            <Text style={{ color: C.green, fontSize: 16 }}>Prøv igen</Text>
          </View>
        </Touch>
      ))}
      <Touch expanded={details} onPress={() => expand(!details)}>
        <View
          style={[
            S.row,
            { minHeight: 54, borderTopWidth: 1, borderColor: C.line },
          ]}
        >
          <Text style={{ fontSize: 17, color: C.green, fontWeight: "600" }}>
            Søg og sammenlign
          </Text>
          <View
            style={{ transform: [{ rotate: details ? "-90deg" : "90deg" }] }}
          >
            <Icon name="chevron" size={18} />
          </View>
        </View>
      </Touch>
      {details && (
        <View>
          <HistorySearch data={data} session={session} slot="progressSearch" />
          <TrainingHistory data={data} />
          <ProgressPeriods data={data} end={end} />
        </View>
      )}
    </View>
  );
}
function HistorySearch({
  data,
  session,
  slot,
}: {
  data: Data;
  session: DashboardSession;
  slot: "progressSearch" | "journeySearch";
}) {
  const search = React.useMemo(
    () => sectionState(session, slot),
    [session, slot],
  );
  const { query, filter, author, limit, oldest } = React.useSyncExternalStore(
    search.subscribe,
    search.read,
    search.read,
  );
  const authors = React.useMemo(
    () =>
      Array.from(
        new Set(
          data.events?.flatMap((e) =>
            e.kind === "note" && e.by?.trim() ? [e.by.trim()] : [],
          ),
        ),
      ),
    [data.events],
  );
  const results = React.useMemo(() => {
    if (query === null) return [];
    const rows = searchHistory(data, query, filter, author);
    return oldest ? rows.reverse() : rows;
  }, [data, query, filter, author, oldest]);
  function choose(f: HistoryFilter) {
    search.patch({ filter: f, author: "", limit: 4 });
  }
  function chip(
    label: string,
    active: boolean,
    press: () => void,
    key: string,
  ) {
    return (
      <Touch
        key={key}
        selected={active}
        onPress={press}
        style={{
          backgroundColor: active ? C.green : C.cream,
          borderRadius: 22,
          minHeight: 44,
          maxWidth: "100%",
          justifyContent: "center",
          paddingHorizontal: 13,
        }}
      >
        <Text style={[S.label, { color: active ? C.cream : C.dark }]}>
          {label}
        </Text>
      </Touch>
    );
  }
  if (
    !data.moments?.length &&
    !data.completed.length &&
    !data.stopped?.length &&
    !Object.values(data.drafts ?? {}).some(Boolean) &&
    !data.events?.some(searchableEvent)
  )
    return null;
  if (query === null)
    return (
      <Touch
        style={{ paddingVertical: 14 }}
        onPress={() => {
          search.patch({
            filter: "all",
            author: "",
            limit: 4,
            oldest: false,
            query: "",
          });
        }}
      >
        <Text style={S.link}>Søg i minder, noter, ture og træning</Text>
      </Touch>
    );
  return (
    <View
      style={{
        backgroundColor: C.panel,
        borderRadius: 22,
        padding: 16,
        gap: 12,
        marginVertical: 12,
      }}
    >
      <View style={S.row}>
        <View style={{ flex: 1 }}>
          <Head size={20}>Hele historikken</Head>
        </View>
        <Touch
          label="Luk søgning"
          style={{ padding: 10 }}
          onPress={() => search.patch({ query: null })}
        >
          <Icon name="close" size={20} />
        </Touch>
      </View>
      <TextInput
        accessibilityLabel="Søg i minder, noter, ture og træning"
        placeholder="Fx Otto eller 16. jan."
        placeholderTextColor={C.muted}
        style={S.input}
        value={query}
        maxLength={100}
        onChangeText={(v) => {
          search.patch({ query: v, limit: 4 });
        }}
      />
      {!!query && (
        <Touch
          onPress={() => {
            search.patch({ query: "", limit: 4 });
          }}
          style={{ minHeight: 44, justifyContent: "center" }}
        >
          <Text style={S.link}>Ryd søgeord</Text>
        </Touch>
      )}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {(Object.keys(historyFilters) as HistoryFilter[]).map((k) =>
          chip(historyFilters[k], filter === k, () => choose(k), k),
        )}
      </View>
      {filter === "note" && authors.length > 0 && (
        <>
          <Text style={S.muted}>Registreret af</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {["", ...authors].map((a) =>
              chip(
                a || "Alle personer",
                a === author,
                () => {
                  search.patch({ author: a, limit: 4 });
                },
                a,
              ),
            )}
          </View>
        </>
      )}
      {filter === "easy" && (
        <Text style={S.muted}>
          Kun gennemførte øvelser, som I vurderede til “Let”.
        </Text>
      )}
      <Text accessibilityLiveRegion="polite" style={S.muted}>
        {results.length
          ? results.length +
            " fund · " +
            (oldest ? "ældste" : "nyeste") +
            " først"
          : query.trim()
            ? "Ingen fund. Prøv færre ord eller skift filter."
            : filter === "easy"
              ? "Ingen øvelser vurderet som “Let” endnu."
              : "Ingen fund med dette filter."}
      </Text>
      {!results.length && filter !== "all" && (
        <Touch onPress={() => choose("all")} style={{ paddingVertical: 14 }}>
          <Text style={S.link}>Søg i alle typer</Text>
        </Touch>
      )}
      {results.length > 1 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {["Ældste", "Nyeste"].map((label, i) => (
            <Touch
              key={label}
              selected={oldest === (i === 0)}
              onPress={() => {
                search.patch({ oldest: i === 0, limit: 4 });
              }}
              style={{
                flexGrow: 1,
                padding: 10,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: oldest === (i === 0) ? C.green : C.line,
              }}
            >
              <Text style={S.muted}>{label} først</Text>
              <Text style={S.label}>
                {dateText(
                  results[oldest === (i === 0) ? 0 : results.length - 1].date,
                )}
              </Text>
            </Touch>
          ))}
        </View>
      )}
      {results.slice(0, limit).map((r, i) => (
        <View
          key={i}
          style={{
            borderTopWidth: 1,
            borderColor: C.line,
            paddingTop: 10,
            gap: 4,
          }}
        >
          {(i === 0 || results[i - 1].date !== r.date) && (
            <Head size={17}>{dateText(r.date)}</Head>
          )}
          <Text style={S.muted}>
            {r.time ? "Kl. " + r.time : "Uden klokkeslæt"} · {r.label}
          </Text>
          {!!r.title && r.title !== r.label && (
            <Text style={S.label}>{r.title}</Text>
          )}
          {r.kind === "note" && !!r.author && (
            <Text style={S.muted}>Registreret af {r.author}</Text>
          )}
          {!!r.status && (
            <Text style={S.muted}>
              {r.status}
              {r.rating ? " · Vurdering: " + r.rating : ""}
            </Text>
          )}
          {!!r.note && <Copy>{r.note}</Copy>}
        </View>
      ))}
      {results.length > limit && (
        <Touch
          style={{ paddingVertical: 12 }}
          onPress={() => search.patch({ limit: limit + 6 })}
        >
          <Text style={S.link}>Vis flere fund</Text>
        </Touch>
      )}
    </View>
  );
}

export function Memories({
  data,
  date,
  update,
  session: external,
}: {
  data: Data;
  date: string;
  update: Update;
  session?: DashboardSession;
}) {
  const [local] = useState<DashboardSession>({});
  const session = external ?? local;
  const memory = React.useMemo(
    () => sectionState(session, "memory"),
    [session],
  );
  const {
    note,
    dateInput = "",
    edit,
    busy,
    all,
    feedback,
  } = React.useSyncExternalStore(memory.subscribe, memory.read, memory.read);
  const [remove, confirm] = useState<
    NonNullable<Data["moments"]>[number] | null
  >(null);
  const [deleting, setDeleting] = useState(false);
  async function discard(m: NonNullable<Data["moments"]>[number]) {
    if (deleting || busy) return;
    setDeleting(true);
    let removed = false;
    try {
      const ok = await update((old) => {
        const next = removeMemory(old, m);
        removed = old !== next;
        return next;
      });
      if (ok) {
        memory.patch({
          feedback: removed
            ? "Minde slettet."
            : "Listen er ændret. Tjek dine minder.",
        });
        confirm(null);
        return;
      }
    } catch {
    } finally {
      setDeleting(false);
    }
    memory.patch({ feedback: "Kunne ikke slette. Prøv igen." });
  }
  const moments = orderedMemories(data.moments),
    count = new Set(data.completed.map((x) => x.date)).size;
  const target = milestone(count);

  return (
    <View style={{ marginTop: 12 }}>
      <View
        style={[
          S.row,
          { padding: 18, backgroundColor: C.panel, borderRadius: 22 },
        ]}
      >
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={{ color: C.green, fontWeight: "600", fontSize: 14 }}>
            Næste milepæl
          </Text>
          <Head size={25}>
            {target === 1 ? "Første træningsdag" : target + " dage med træning"}
          </Head>
          <Copy style={{ fontSize: 14, lineHeight: 20 }}>
            {count
              ? "I har trænet " + asDays(count) + " indtil nu."
              : "Gennemfør en øvelse for at nå milepælen."}
          </Copy>
        </View>
        <MilestoneMark count={count} target={target} />
      </View>
      <View style={{ height: 18 }} />
      <Section
        title="Jeres minder"
        action={() => {
          if (!busy && !deleting) {
            confirm(null);
            memory.patch({ edit: !edit, feedback: "" });
          }
        }}
        link={edit ? "Luk" : note || dateInput ? "Fortsæt" : "Tilføj"}
      />
      {!!feedback && (
        <Text accessibilityLiveRegion="polite" style={S.muted}>
          {feedback}
        </Text>
      )}
      {!edit && (!!note || !!dateInput) && (
        <Text style={S.muted}>Ugemt minde · Fortsæt for at gemme.</Text>
      )}
      {!edit && (
        <HistorySearch data={data} session={session} slot="journeySearch" />
      )}
      {edit && (
        <View style={{ gap: 10, marginBottom: 14 }}>
          <TextInput
            accessibilityLabel="Nyt minde"
            placeholder="Fx første tur i skoven"
            placeholderTextColor={C.muted}
            maxLength={100}
            value={note}
            editable={!busy}
            onChangeText={(value) =>
              memory.patch({ note: value, feedback: "" })
            }
            style={S.input}
            autoFocus={!note}
          />
          <Text style={S.label}>Dato · valgfrit</Text>
          <TextInput
            accessibilityLabel="Dato for mindet, dag måned år"
            value={dateInput}
            placeholder={"I dag · " + dateText(date)}
            placeholderTextColor={C.muted}
            style={S.input}
            maxLength={10}
            editable={!busy}
            onChangeText={(dateInput) =>
              memory.patch({ dateInput, feedback: "" })
            }
          />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {["I dag", "I går"].map((label, i) => (
              <Touch
                key={label}
                disabled={busy}
                style={{
                  padding: 14,
                  minHeight: 44,
                  borderRadius: 18,
                  backgroundColor: C.sage,
                }}
                onPress={() =>
                  memory.patch({
                    dateInput: dateText(shiftDay(date, -i)),
                    feedback: "",
                  })
                }
              >
                <Text style={S.link}>{label}</Text>
              </Touch>
            ))}
          </View>
          <Button
            disabled={!note.trim() || busy || deleting}
            label={busy ? "Gemmer…" : "Gem minde"}
            onPress={() => void saveMemory(session, date, update)}
          />
        </View>
      )}
      {!moments.length && !edit && (
        <Copy>Gem en oplevelse med {data.profile.name}, som du vil huske.</Copy>
      )}
      {moments.slice(0, all ? undefined : 3).map((m, i) => (
        <View
          key={i}
          style={[
            S.row,
            { paddingVertical: 12, borderBottomWidth: 1, borderColor: C.line },
          ]}
        >
          <Icon name="heart" size={21} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16 }}>{m.title}</Text>
            <Copy style={{ fontSize: 13 }}>{dateText(m.date)}</Copy>
          </View>
          {remove === m ? (
            <>
              <Touch
                label="Behold mindet"
                disabled={deleting}
                onPress={() => confirm(null)}
                style={{ padding: 8, minHeight: 44, justifyContent: "center" }}
              >
                <Text style={S.link}>Behold</Text>
              </Touch>
              <Touch
                disabled={busy || deleting}
                onPress={() => {
                  void discard(m);
                }}
                style={{ padding: 8, minHeight: 44, justifyContent: "center" }}
              >
                <Text style={{ color: C.error }}>Slet</Text>
              </Touch>
            </>
          ) : (
            <Touch
              label={"Fjern minde · " + dateText(m.date) + " · " + m.title}
              disabled={busy || deleting}
              style={{
                padding: 10,
                minWidth: 44,
                minHeight: 44,
                alignItems: "center",
                justifyContent: "center",
              }}
              onPress={() => confirm(m)}
            >
              <Icon name="close" color={C.muted} size={17} />
            </Touch>
          )}
        </View>
      ))}
      {moments.length > 3 && (
        <Touch
          style={{ paddingVertical: 15 }}
          onPress={() => memory.patch({ all: !all })}
        >
          <Text style={S.link}>{all ? "Se færre" : "Se alle minder"}</Text>
        </Touch>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  step: {
    alignItems: "center",
    justifyContent: "center",
    width: 44,
    height: 44,
  },
  badge: {
    height: 42,
    width: 42,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  ink: { color: ink, fontWeight: "600", fontSize: 15 },
  block: {
    padding: 14,
    borderRadius: 22,
    minHeight: 147,
    justifyContent: "space-between",
    gap: 7,
  },
});
