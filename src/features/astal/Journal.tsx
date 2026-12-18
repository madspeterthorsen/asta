import { walkHeading, initialToiletDetail } from "./navigationState";
import { saveJournalChange, walkMessage } from "./journalChange";
import { walkKey, walkHistory } from "./walkHistory";
import { NapOverview } from "./NapOverview";
import React, { useState } from "react";
import Svg, { Path } from "react-native-svg";
import {
  useWindowDimensions,
  Modal,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  View,
  TextInput,
} from "react-native";
import { AppText as Text } from "./Typography";
import { displayDay, shortDate } from "./displayDay";
import { Button, C, S, Touch, Head, Copy, Icon } from "./ui";
import {
  shiftDay,
  newest,
  nowStamp,
  validEvent,
  recentStamp,
  napConflict,
  type EventItem,
  type Data,
} from "./model";
export type Update = (fn: (d: Data) => Data) => Promise<boolean>;
export const box = {
  backgroundColor: C.panel,
  borderRadius: 22,
  padding: 16,
  gap: 12,
  marginTop: 16,
};
export const wrap = {
  flexDirection: "row" as const,
  flexWrap: "wrap" as const,
  gap: 7,
};
export function Chip({
  label,
  active,
  press,
}: {
  label: string;
  active?: boolean;
  press: () => void;
}) {
  return (
    <Touch
      onPress={press}
      label={label}
      selected={active}
      style={{
        minHeight: 44,
        maxWidth: "100%",
        justifyContent: "center",
        paddingHorizontal: 14,
        paddingVertical: 11,
        borderRadius: 22,
        backgroundColor: active ? C.green : C.sage,
      }}
    >
      <Text style={{ color: active ? C.paper : C.dark, fontSize: 16 }}>
        {label}
      </Text>
    </Touch>
  );
}
export function Field({
  value,
  onChange,
  label,
  max = 160,
}: {
  value: string;
  onChange: (s: string) => void;
  label: string;
  max?: number;
}) {
  return (
    <TextInput
      accessibilityLabel={label}
      style={S.input}
      placeholderTextColor={C.muted}
      placeholder={label}
      value={value}
      maxLength={max}
      autoCapitalize="none"
      onChangeText={onChange}
    />
  );
}
const actions = {
  toilet: ["Toilet", "water"],
  food: ["Måltid", "food"],
  nap: ["Lur", "moon"],
  note: ["Note", "book"],
} as const;
const tones = {
  food: "#ffce99",
  toilet: "#dff6ab",
  nap: "#bed8ff",
  note: "#e6d3ff",
};
const glyphs = {
  food: "M2 11h20l-1.6 6a3 3 0 0 1-3 2H6.6a3 3 0 0 1-3-2L2 11Zm2-1a3 3 0 0 1 4-3 4.2 4.2 0 0 1 8 0 3 3 0 0 1 4 3M7 14h4",
  toilet:
    "M12 2C10 6 4.8 10.1 4.8 14.6a7.2 7.2 0 0 0 14.4 0C19.2 10.1 14 6 12 2ZM8.1 14.5q0 3.2 3.5 3.9",
  nap: "M20.7 14.4A9.1 9.1 0 1 1 9.6 3.3a8.6 8.6 0 0 0 11.1 11.1ZM17 2v6m-3-3h6m.7 4v2m-1-1h2",
  note: "M18 12v6a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h6M9 15l1-4 8-8q2-2 3 0t-1 3l-8 8-3 1Zm7-10 3 3",
  edit: "m9 6 6 6-6 6",
  plus: "M12 5v14M5 12h14",
  walk: "M8 13q4-6 8 0l3 4q2 5-4 3l-3-1-3 1q-6 2-4-3ZM4 8a1.6 2.2 0 1 1-.01 0M9 3a1.6 2.2 0 1 1-.01 0M15 3a1.6 2.2 0 1 1-.01 0M20 8a1.6 2.2 0 1 1-.01 0",
};
function Mark({
  kind,
  color,
  size = 24,
}: {
  kind: keyof typeof glyphs;
  color: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={glyphs[kind]}
        stroke={color}
        fill="none"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
function TimelineRow({
  e,
  date,
  shared,
  onEdit,
}: {
  e: EventItem;
  date: string;
  shared?: boolean;
  onEdit: () => void;
}) {
  const kind = e.kind,
    walk = kind === "toilet",
    running = kind === "nap" && !e.end;
  const color = walk && e.detail === "Uheld inde" ? "#ffb8a7" : tones[kind];
  const minutes = e.end
    ? Math.round((Date.parse(e.end) - Date.parse(e.at)) / 60000)
    : 0;
  const elapsed =
    minutes >= 60
      ? Math.floor(minutes / 60) + " t " + (minutes % 60) + " min."
      : minutes + " min.";
  const title = walk
    ? e.detail === "Tur"
      ? "Tur ude"
      : e.detail === "Begge dele"
        ? "Tisset og afføring"
        : e.detail || "Tur ude"
    : running
      ? "Sover nu"
      : actions[kind][0];
  const info = [
    walk ? (e.detail === "Uheld inde" ? "Indenfor" : "Udendørs") : e.detail,
    walk && !shared && e.detail !== "Uheld inde" ? e.route : "",
    e.end ? elapsed : "",
    e.by,
  ]
    .filter(Boolean)
    .join(" · ");
  const content = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 13,
      }}
    >
      <View
        style={{
          backgroundColor: color + "21",
          width: 44,
          height: 44,
          borderRadius: 22,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Mark
          kind={walk && e.detail === "Tur" ? "walk" : kind}
          color={color}
          size={23}
        />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: running ? color : C.dark,
          }}
        >
          {title}
        </Text>
        {!!info && (
          <Text
            style={[S.muted, { fontSize: 16, lineHeight: 22 }]}
            numberOfLines={3}
          >
            {info}
          </Text>
        )}
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <Text
          style={{ color: C.dark, fontSize: 15, fontVariant: ["tabular-nums"] }}
        >
          {e.at.slice(11)}
        </Text>
        {e.end && (
          <Text style={[S.muted, { fontSize: 16, lineHeight: 22 }]}>
            til {e.end.slice(11)}
            {e.end.slice(0, 10) !== date ? " +1" : ""}
          </Text>
        )}
      </View>
      {!shared && <Mark kind="edit" size={16} color={C.muted} />}
    </View>
  );
  return shared ? (
    content
  ) : (
    <Touch
      label={
        "Ret " +
        eventLine(e) +
        (walk && e.route && e.detail !== "Uheld inde" ? " · " + e.route : "")
      }
      onPress={onEdit}
    >
      {content}
    </Touch>
  );
}
function WalkHistory({
  events,
  edit,
  addWalk,
}: {
  events?: EventItem[];
  edit: (e: EventItem) => void;
  addWalk: (target?: EventItem) => void;
}) {
  const [open, toggle] = useState(false);
  const [query, search] = useState("");
  const [limit, more] = useState(6);
  const { walks, counts, groups, numberByKey } = React.useMemo(
    () => walkHistory(events, open ? query : ""),
    [events, query, open],
  );
  return (
    <View
      style={{
        backgroundColor: C.sage,
        borderRadius: 20,
        padding: 16,
        gap: 10,
      }}
    >
      <Touch
        label="Gåture"
        expanded={open}
        onPress={() => toggle(!open)}
        style={{ gap: 6, minHeight: 48, justifyContent: "center" }}
      >
        <View style={[S.row, { flexWrap: "wrap", gap: 6 }]}>
          <Head size={19}>Gåture</Head>
          <Text style={[S.link, { fontSize: 16 }]}>
            {open ? "Skjul −" : "Vis mere +"}
          </Text>
        </View>
        <Text style={[S.muted, { fontSize: 16, lineHeight: 22 }]}>
          {walks.length === 0
            ? query.trim() && open
              ? "Ingen ture matcher søgningen."
              : "Ingen ture registreret endnu."
            : (walks.length === 1 ? "1 tur" : walks.length + " ture") +
              " på " +
              counts.size +
              (counts.size === 1 ? " dag" : " dage") +
              (open && query.trim() ? " i søgningen" : " i alt")}
        </Text>
      </Touch>
      {open && (
        <>
          <Text style={[S.muted, { fontSize: 16, lineHeight: 22 }]}>
            Føj tis og afføring til samme tur. Turen tæller på startdatoen. Tryk
            på en registrering for at rette den.
          </Text>
          <View style={wrap}>
            <Chip label="Ny tur" press={() => addWalk()} />
            {!!query && <Chip label="Ryd søgning" press={() => search("")} />}
          </View>
          <Field
            label="Søg rute, ledsager eller dato"
            value={query}
            onChange={(v) => {
              search(v);
              more(6);
            }}
          />
          {walks.slice(0, limit).map((e, i) => {
            const date = e.at.slice(0, 10);
            const n = counts.get(date);
            return (
              <View
                key={e.key}
                style={{ borderTopWidth: 1, borderColor: C.line }}
              >
                {(!i || !walks[i - 1].at.startsWith(date)) && (
                  <Text
                    style={{
                      color: C.green,
                      fontWeight: "600",
                      fontSize: 16,
                      marginTop: 12,
                    }}
                  >
                    {date.split("-").reverse().join(".")} ·{" "}
                    {n === 1 ? "1 tur" : n + " ture"}
                  </Text>
                )}
                <View style={[S.row, wrap, { marginTop: 10 }]}>
                  <Text style={[S.label, { fontSize: 16 }]}>
                    Tur {numberByKey.get(walkKey(e))}
                  </Text>
                  <Touch
                    label={
                      "Føj til tur " +
                      numberByKey.get(walkKey(e)) +
                      " · " +
                      stamp(e.at)
                    }
                    onPress={() => addWalk(e)}
                    style={{ minHeight: 44, justifyContent: "center" }}
                  >
                    <Text style={[S.link, { fontSize: 16 }]}>
                      + Føj til tur
                    </Text>
                  </Touch>
                </View>
                {groups.get(walkKey(e))?.map((row) => (
                  <View key={row.key}>
                    {!row.at.startsWith(date) && (
                      <Text style={[S.muted, { fontSize: 16, lineHeight: 22 }]}>
                        {row.at.slice(0, 10).split("-").reverse().join(".")}
                      </Text>
                    )}
                    <TimelineRow e={row} date={date} onEdit={() => edit(row)} />
                  </View>
                ))}
              </View>
            );
          })}
          {walks.length > limit && (
            <Chip label="Vis flere ture" press={() => more(limit + 10)} />
          )}
        </>
      )}
    </View>
  );
}
const stamp = (at: string) =>
  at.slice(8, 10) + "." + at.slice(5, 7) + " kl. " + at.slice(11);
export const eventLine = (e: EventItem) =>
  actions[e.kind][0] +
  (e.detail ? " · " + e.detail : "") +
  " · " +
  stamp(e.at) +
  (e.kind === "nap"
    ? e.end
      ? " – " +
        (e.end.slice(0, 10) === e.at.slice(0, 10)
          ? e.end.slice(11)
          : stamp(e.end))
      : " · sluttid mangler"
    : "");
export function Journal({
  data,
  update,
  shared,
  add,
  startWalk = false,
}: {
  startWalk?: boolean;
  data: Data;
  update?: Update;
  shared?: boolean;
  add?: (e: EventItem) => Promise<boolean>;
}) {
  const { fontScale, width } = useWindowDimensions();
  const today = data.planDate;
  const [selected, selectDay] = useState<string>();
  const [history, showHistory] = useState(false);
  const day = shared || history ? undefined : (selected ?? today);
  const [filter, choose] = useState<EventItem["kind"]>(),
    [expanded, expand] = useState(false);
  const [author, person] = useState(data.profile.owner || "");
  const [lastChange, undo] = useState<{
      item: EventItem;
      expected?: EventItem;
      index?: number;
      remove: boolean;
      message: string;
    }>(),
    [adjust, change] = useState(false);
  const [edit, set] = useState<EventItem | null>(null),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [limit, more] = useState(3);
  const lock = React.useRef(false);
  const originalRef = React.useRef<EventItem | undefined>(undefined);
  const [confirmDelete, confirm] = useState(false);
  const [separate, acceptSeparate] = useState("");
  const [attached, attach] = useState<EventItem>();
  const trips = React.useMemo(() => walkHistory(data.events), [data.events]);
  const events = newest(data.events),
    nap = events.find((e) => e.kind === "nap" && !e.end),
    list = day
      ? events.filter((e) => e.at.startsWith(day) || e.end?.startsWith(day))
      : events;
  const visible =
    filter && expanded ? list.filter((e) => e.kind === filter) : list;
  const old = (data.baseline ?? [...data.diaryHistory, data.diary]).find(
    (r) => r.date === (day ?? data.diary.date),
  );
  const goTo = (date?: string, archive = false) => {
    choose(undefined);
    expand(false);
    more(3);
    selectDay(date === today ? undefined : date);
    showHistory(archive);
    undo(undefined);
    fail("");
  };
  const resetEdit = (item?: EventItem) => {
    originalRef.current = item;
    confirm(false);
    acceptSeparate("");
    attach(undefined);
    fail("");
  };
  const cancel = () => {
    if (!lock.current) {
      resetEdit();
      set(null);
    }
  };
  const finish = (item: EventItem) => {
    resetEdit(events.find((e) => e.key === item.key));
    fail("");
    const now = nowStamp();
    change(item.at.slice(0, 10) !== now.slice(0, 10));
    set({ ...item, end: now });
  };
  const revise = (item: EventItem) => {
    if (item.kind === "nap" && !item.end) return finish(item);
    fail("");
    resetEdit(item);
    change(true);
    set(item);
  };
  const begin = (kind: EventItem["kind"], walk?: "newWalk" | EventItem) => {
    const target = walk === "newWalk" ? undefined : walk;
    resetEdit();
    attach(target);
    fail("");
    change(false);
    const now = nowStamp();
    const pastDay = !!day && day !== today;
    if (kind === "nap" && nap && !pastDay) return finish(nap);
    const oldTrip =
      target && Date.parse(now) - Date.parse(target.at) > 2 * 3600000;
    if (oldTrip || (day && day !== today)) change(true);
    set({
      walkId: target ? walkKey(target) : undefined,
      ...(kind === "nap" && pastDay ? { end: day + "T" } : {}),
      key: Date.now().toString(36) + Math.random().toString(36).slice(2),
      at: oldTrip
        ? target.at.slice(0, 11)
        : kind === "nap" && pastDay
          ? day + "T"
          : (day ?? now.slice(0, 10)) + now.slice(10),
      kind,
      by: !shared && data.profile.family ? author : undefined,
      detail:
        kind === "toilet"
          ? initialToiletDetail(
              target ? "addToWalk" : walk === "newWalk" ? "newWalk" : "journal",
            )
          : "",
    });
  };
  const started = React.useRef(false);
  React.useEffect(() => {
    if (startWalk && !started.current) {
      started.current = true;
      begin("toilet", "newWalk");
    }
  }, [startWalk]);
  const outdoor =
    edit?.kind === "toilet" &&
    (!!edit.detail || !!attached) &&
    edit.detail !== "Uheld inde" &&
    !shared;
  const siblings = outdoor
    ? (trips.groups.get(walkKey(edit)) ?? []).filter((r) => r.key !== edit.key)
    : [];
  const targets = outdoor
    ? trips.walks
        .filter(
          (t) =>
            walkKey(t) !== walkKey(edit) &&
            t.key !== edit.key &&
            Math.abs(Date.parse(t.at) - Date.parse(edit.at)) <= 7200000,
        )
        .slice(0, 5)
    : [];
  const duplicate =
    outdoor &&
    !originalRef.current &&
    !attached &&
    targets.find((t) =>
      trips.groups.get(walkKey(t))?.some((r) => r.at === edit.at),
    );
  async function save(e: EventItem, remove = false, reverting = false) {
    if (lock.current) return;
    if (!remove && !reverting && e.kind === "toilet" && !e.detail)
      return fail("Vælg, hvad du vil registrere.");
    if (!reverting && !remove && duplicate && separate !== e.at)
      return fail("Vælg en ny tur eller føj til en eksisterende tur.");
    if (
      !remove &&
      !reverting &&
      e.kind === "toilet" &&
      e.detail === "Uheld inde"
    )
      e = { ...e, walkId: undefined };
    if (!remove && !reverting && e.kind === "toilet" && e.route !== undefined)
      e = {
        ...e,
        route:
          shared || e.detail === "Uheld inde"
            ? undefined
            : e.route.trim() || undefined,
      };
    const original = reverting ? lastChange?.expected : originalRef.current;
    if (remove && original) e = original;
    if (!remove && e.kind === "note" && !e.detail.trim())
      return fail("Skriv en note, før du gemmer.");
    if (!remove && (e.at > nowStamp() || (e.end && e.end > nowStamp())))
      return fail("Vælg et tidspunkt, der er gået.");
    if (!remove && validEvent(e) && napConflict(e, events))
      return fail(
        "Der er allerede en lur i det tidsrum. Ret start eller slut, så lurene ikke overlapper.",
      );
    if (
      !remove &&
      ((e.kind === "nap" && !e.end && nap && nap.key !== e.key) ||
        !validEvent(e) ||
        e.at > nowStamp() ||
        (e.end && e.end > nowStamp()) ||
        (e.kind === "note" && !e.detail.trim()))
    )
      return fail("Tjek dato og tid. En lur skal slutte efter den er startet.");
    lock.current = true;
    wait(true);
    try {
      const result = add
        ? (await add(e))
          ? "saved"
          : "failed"
        : update
          ? await saveJournalChange(
              update,
              e,
              original,
              remove,
              !reverting && !remove && outdoor ? attached : undefined,
              reverting ? lastChange?.index : undefined,
            )
          : "failed";
      if (result === "stale")
        return fail(
          "Registreringen er ændret siden sidst. Luk og åbn den igen.",
        );
      if (result === "saved") {
        if (!shared && !remove && !reverting && !history)
          goTo((e.end ?? e.at).slice(0, 10));
        choose(undefined);
        undo(
          shared || reverting
            ? undefined
            : {
                item: original ?? e,
                remove: !original,
                expected: remove ? undefined : e,
                index: remove
                  ? data.events?.findIndex((row) => row.key === e.key)
                  : undefined,
                message:
                  e.kind === "toilet"
                    ? walkMessage(e, original, remove)
                    : remove
                      ? "Fjernet"
                      : original
                        ? "Ændring gemt"
                        : "Gemt",
              },
        );
        more(3);
        set(null);
        fail("");
      } else fail("Kunne ikke gemme endnu. Prøv igen.");
    } catch {
      fail("Kunne ikke gemme endnu. Prøv igen.");
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  return (
    <View style={{ marginTop: 16, gap: 16 }}>
      <View style={[S.row, wrap]}>
        <Head size={shared ? 26 : 34} style={{ flexShrink: 1 }}>
          {shared ? "Fælles dagbog" : history ? "Historik" : "Dagbog"}
        </Head>
        {!shared && (
          <Touch
            onPress={() => goTo(undefined, !history)}
            style={{
              paddingHorizontal: 14,
              justifyContent: "center",
              minHeight: 44,
              borderRadius: 22,
              backgroundColor: C.sage,
            }}
          >
            <View style={[S.row, { gap: 7 }]}>
              <Icon name={history ? "back" : "clock"} size={18} />
              <Text style={{ fontWeight: "600", fontSize: 16, color: C.green }}>
                {history ? "Dagbog" : "Historik"}
              </Text>
            </View>
          </Touch>
        )}
      </View>
      {day && (
        <View
          style={[
            S.row,
            { backgroundColor: C.paper, borderRadius: 20, padding: 4 },
          ]}
        >
          <Touch
            label="Forrige dag"
            onPress={() => goTo(shiftDay(day, -1))}
            style={{
              width: 48,
              minHeight: 48,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Icon name="back" size={22} />
          </Touch>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text style={{ fontWeight: "600", fontSize: 18 }}>
              {displayDay(day, today)}
              {day >= shiftDay(today, -1) ? " · " + shortDate(day, today) : ""}
            </Text>
          </View>
          <Touch
            label="Næste dag"
            disabled={day >= today}
            onPress={() => goTo(shiftDay(day, 1))}
            style={{
              width: 48,
              minHeight: 48,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Icon name="chevron" size={22} />
          </Touch>
        </View>
      )}
      {day && day !== today && (
        <Chip label="Tilbage til i dag" press={() => goTo()} />
      )}
      {!history && (
        <View style={[wrap, { gap: 12 }]}>
          {(Object.keys(actions) as EventItem["kind"][])
            .filter((k) => !shared || k !== "nap")
            .map((k) => {
              const label =
                k === "nap"
                  ? nap && day === today
                    ? "Afslut lur"
                    : day !== today
                      ? "Tilføj lur"
                      : "Start lur"
                  : k === "note"
                    ? "Skriv note"
                    : actions[k][0];
              return (
                <Touch
                  key={k}
                  label={label}
                  onPress={() => begin(k)}
                  style={{
                    flexGrow: 1,
                    flexBasis: fontScale > 1.45 || width < 325 ? "100%" : "45%",
                    minHeight: 94,
                    padding: 16,
                    borderRadius: 21,
                    backgroundColor: tones[k],
                  }}
                >
                  <View style={[S.row, { marginBottom: 12 }]}>
                    <Mark kind={k} color={C.cream} size={29} />
                    <Mark
                      kind={
                        k === "nap" && nap && day === today ? "edit" : "plus"
                      }
                      color={C.cream}
                      size={22}
                    />
                  </View>
                  <Text
                    style={{ fontSize: 19, fontWeight: "600", color: C.cream }}
                  >
                    {label}
                  </Text>
                </Touch>
              );
            })}
        </View>
      )}
      {nap && !shared && !history && !list.includes(nap) && (
        <Touch onPress={() => finish(nap)}>
          <Copy>Lur startet {stamp(nap.at)} · Afslut lur</Copy>
        </Touch>
      )}
      {edit && (
        <Modal transparent animationType="slide" onRequestClose={cancel}>
          <KeyboardAvoidingView
            style={{
              flex: 1,
              justifyContent: "flex-end",
              backgroundColor: "#040f0aa3",
            }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <Pressable
              style={{ flex: 1 }}
              accessibilityLabel="Luk"
              onPress={cancel}
            />
            <ScrollView
              keyboardShouldPersistTaps="handled"
              style={{
                maxHeight: "86%",
                flexGrow: 0,
                borderTopLeftRadius: 30,
                borderTopRightRadius: 30,
                backgroundColor: C.cream,
              }}
              contentContainerStyle={{
                padding: 24,
                gap: 16,
                paddingBottom: 42,
              }}
            >
              <View
                style={{
                  width: 38,
                  height: 4,
                  alignSelf: "center",
                  borderRadius: 3,
                  backgroundColor: C.line,
                }}
              />
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
              >
                <Mark kind={edit.kind} color={tones[edit.kind]} size={28} />
                <Head size={26} style={{ flexShrink: 1 }}>
                  {edit.kind === "nap"
                    ? originalRef.current?.end
                      ? "Ret lur"
                      : edit.end
                        ? originalRef.current
                          ? "Afslut lur"
                          : "Tilføj lur"
                        : "Start lur"
                    : edit.kind === "toilet" && !shared
                      ? walkHeading(
                          !!attached,
                          !!originalRef.current,
                          edit.detail,
                        )
                      : actions[edit.kind][0]}
                </Head>
              </View>
              {!shared && data.profile.family && (
                <Field
                  label="Hvem registrerer? (valgfrit)"
                  max={32}
                  value={edit.by ?? ""}
                  onChange={(by) => {
                    person(by);
                    set({ ...edit, by });
                  }}
                />
              )}
              {edit.kind === "toilet" && !edit.detail && (
                <Text
                  accessibilityLiveRegion="polite"
                  style={[S.label, { fontSize: 16 }]}
                >
                  Vælg, hvad du vil registrere.
                </Text>
              )}
              {edit.kind === "toilet" ? (
                <View style={wrap}>
                  {[
                    "Tur",
                    "Tisset",
                    "Afføring",
                    "Begge dele",
                    "Uheld inde",
                  ].map((v) => (
                    <Chip
                      key={v}
                      label={v}
                      active={v === edit.detail}
                      press={() => {
                        fail("");
                        set({ ...edit, detail: v });
                      }}
                    />
                  ))}
                </View>
              ) : (
                <Field
                  label={
                    edit.kind === "note" ? "Skriv en note" : "Note (valgfri)"
                  }
                  value={edit.detail}
                  onChange={(detail) => set({ ...edit, detail })}
                />
              )}
              {outdoor && (
                <View style={{ gap: 6 }}>
                  <Text style={[S.muted, { fontSize: 16, lineHeight: 22 }]}>
                    Rute eller ledsager (valgfrit)
                  </Text>
                  <Field
                    label="Fx parken med Birk"
                    max={80}
                    value={edit.route ?? ""}
                    onChange={(route) => set({ ...edit, route })}
                  />
                </View>
              )}
              {outdoor &&
                (siblings.length > 0 || targets.length > 0 || attached) && (
                  <View
                    style={{
                      gap: 8,
                      backgroundColor: C.paper,
                      padding: 12,
                      borderRadius: 18,
                    }}
                  >
                    <Text style={[S.label, { fontSize: 16 }]}>
                      {attached
                        ? "Føj til tur · " + stamp(attached.at)
                        : siblings.length
                          ? "Del af tur · " +
                            stamp(trips.groups.get(walkKey(edit))![0].at)
                          : "Er det samme tur?"}
                    </Text>
                    {duplicate && (
                      <Text style={{ color: C.error }}>
                        Der er allerede en registrering kl. {edit.at.slice(11)}
                        {duplicate.by ? " af " + duplicate.by : ""}.
                      </Text>
                    )}
                    <View style={wrap}>
                      <Chip
                        label={originalRef.current ? "Separat tur" : "Ny tur"}
                        active={
                          !attached &&
                          !siblings.length &&
                          (!duplicate || separate === edit.at)
                        }
                        press={() => {
                          const split = trips.groups
                            .get(edit.key)
                            ?.some((r) => r.key !== edit.key);
                          set({
                            ...edit,
                            walkId: split
                              ? "tur-" + Date.now().toString(36)
                              : undefined,
                          });
                          attach(undefined);
                          acceptSeparate(edit.at);
                          fail("");
                        }}
                      />
                      {targets.map((t) => (
                        <Chip
                          key={t.key}
                          label={
                            "Føj til tur " +
                            trips.numberByKey.get(walkKey(t)) +
                            " · " +
                            stamp(t.at) +
                            (t.route ? " · " + t.route : "")
                          }
                          press={() => {
                            set({ ...edit, walkId: walkKey(t) });
                            attach(t);
                            fail("");
                          }}
                        />
                      ))}
                    </View>
                    <Text style={[S.muted, { fontSize: 16, lineHeight: 22 }]}>
                      Hver registrering beholder sit eget tidspunkt.
                    </Text>
                  </View>
                )}
              <Touch onPress={() => change(!adjust)}>
                <Text style={[S.link, { fontSize: 16 }]}>
                  {stamp(edit.at)}
                  {edit.end && edit.end.length > 11
                    ? " – " + stamp(edit.end)
                    : ""}{" "}
                  · {adjust ? "Luk" : "Ret tid"}
                </Text>
              </Touch>
              {adjust &&
                (
                  ["at", ...(edit.end !== undefined ? ["end"] : [])] as const
                ).map((k) => {
                  const v = (k === "at" ? edit.at : edit.end) ?? "";
                  return (
                    <View key={k} style={{ gap: 7 }}>
                      <Text style={[S.muted, { fontSize: 16, lineHeight: 22 }]}>
                        {k === "end"
                          ? "Vågnede"
                          : edit.kind === "nap"
                            ? "Faldt i søvn"
                            : "Tidspunkt"}{" "}
                        · ÅÅÅÅ-MM-DD og TT:MM
                      </Text>
                      <View style={wrap}>
                        {day === today &&
                          v.startsWith(today) &&
                          [0, 15, 30, 60].map((min) => (
                            <Chip
                              key={min}
                              label={min ? "−" + min + " min" : "Nu"}
                              press={() => {
                                fail("");
                                set({ ...edit, [k]: recentStamp(min) });
                              }}
                            />
                          ))}
                      </View>
                      <View style={S.row}>
                        <View style={{ flex: 1.55 }}>
                          <Field
                            label="Dato"
                            value={v.split("T")[0]}
                            max={10}
                            onChange={(s) =>
                              set({ ...edit, [k]: s + "T" + v.split("T")[1] })
                            }
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Field
                            label="Tid"
                            value={v.split("T")[1] || ""}
                            max={5}
                            onChange={(s) =>
                              set({ ...edit, [k]: v.split("T")[0] + "T" + s })
                            }
                          />
                        </View>
                      </View>
                    </View>
                  );
                })}
              {edit.kind === "nap" &&
                !!edit.end &&
                (originalRef.current || day === today) && (
                  <Chip
                    label="Sover stadig"
                    press={() => set({ ...edit, end: undefined })}
                  />
                )}
              {edit.kind === "nap" && !edit.end && (
                <Chip
                  label="Tilføj sluttid"
                  press={() => {
                    change(true);
                    set({
                      ...edit,
                      end: edit.at.startsWith(today)
                        ? nowStamp()
                        : edit.at.slice(0, 11),
                    });
                  }}
                />
              )}
              {!!error && (
                <Text accessibilityRole="alert" style={{ color: C.error }}>
                  {error}
                </Text>
              )}
              {confirmDelete ? (
                <View style={{ gap: 8 }}>
                  <Text style={{ color: C.error }}>
                    Slet {eventLine(edit)}? Andre registreringer bevares.
                  </Text>
                  <Button
                    label="Ja, slet registreringen"
                    disabled={busy}
                    onPress={() => void save(edit, true)}
                  />
                  <Chip
                    label="Behold registreringen"
                    press={() => confirm(false)}
                  />
                </View>
              ) : (
                <Button
                  disabled={busy || (edit.kind === "toilet" && !edit.detail)}
                  label={
                    busy
                      ? "Gemmer…"
                      : originalRef.current &&
                          !(
                            edit.kind === "nap" &&
                            edit.end &&
                            !originalRef.current.end
                          )
                        ? "Gem ændringer"
                        : edit.kind === "nap"
                          ? edit.end
                            ? originalRef.current
                              ? "Afslut lur"
                              : "Gem lur"
                            : "Start lur"
                          : edit.kind === "note"
                            ? "Gem note"
                            : edit.kind === "food"
                              ? "Gem måltid"
                              : edit.detail === "Tur"
                                ? "Gem tur"
                                : "Gem"
                  }
                  onPress={() => void save(edit)}
                />
              )}
              <View style={wrap}>
                <Chip label="Annuller" press={cancel} />
                {!confirmDelete &&
                  !shared &&
                  events.some((e) => e.key === edit.key) && (
                    <Chip
                      label="Slet registrering"
                      press={() => confirm(true)}
                    />
                  )}
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </Modal>
      )}
      {lastChange && !edit && (
        <View
          style={[
            S.row,
            {
              paddingHorizontal: 14,
              minHeight: 52,
              borderRadius: 16,
              backgroundColor: C.sage,
            },
          ]}
        >
          <Text
            accessibilityLiveRegion="polite"
            style={{ fontSize: 16, flex: 1 }}
          >
            {lastChange.message}
          </Text>
          <Touch
            onPress={() => void save(lastChange.item, lastChange.remove, true)}
            style={{ minHeight: 44, justifyContent: "center" }}
          >
            <Text style={{ fontSize: 16, fontWeight: "600", color: C.green }}>
              Fortryd
            </Text>
          </Touch>
          <Touch
            label="Luk besked"
            style={{
              minHeight: 44,
              minWidth: 44,
              justifyContent: "center",
              alignItems: "center",
            }}
            onPress={() => {
              undo(undefined);
              fail("");
            }}
          >
            <Icon name="close" size={18} />
          </Touch>
        </View>
      )}
      {!edit && !!error && (
        <Text accessibilityRole="alert" style={{ color: C.error }}>
          {error}
        </Text>
      )}
      {history && trips.walks.length > 0 && (
        <WalkHistory
          events={data.events}
          edit={revise}
          addWalk={(target) => begin("toilet", target ?? "newWalk")}
        />
      )}
      {history &&
        events.some(
          (e) =>
            (e.kind === "nap" || e.detail === "Uheld inde") &&
            (e.end ?? e.at).slice(0, 10) >= shiftDay(today, -6),
        ) && (
          <NapOverview events={data.events} end={today} compact edit={revise} />
        )}
      {list.length > 0 && (
        <View
          style={{
            backgroundColor: C.paper,
            borderRadius: 24,
            paddingHorizontal: 16,
            paddingVertical: 5,
          }}
        >
          <View style={[S.row, { paddingVertical: 10 }]}>
            <Text style={{ fontSize: 16, color: C.muted }}>
              {history
                ? "Alle dage"
                : shared
                  ? "Seneste"
                  : "Dagens aktiviteter"}
            </Text>
            {list.length > 1 && (
              <Touch
                expanded={expanded}
                style={{ minHeight: 46, justifyContent: "center" }}
                onPress={() => {
                  choose(undefined);
                  expand(!expanded);
                  more(3);
                }}
              >
                <Text style={[S.link, { fontSize: 16 }]}>
                  {expanded ? "Luk filter" : "Filtrér"}
                </Text>
              </Touch>
            )}
          </View>
          {expanded && (
            <View style={wrap}>
              {(Object.keys(actions) as EventItem["kind"][])
                .filter((k) => list.some((e) => e.kind === k))
                .map((k) => (
                  <Chip
                    key={k}
                    label={actions[k][0]}
                    active={filter === k}
                    press={() => {
                      choose(filter === k ? undefined : k);
                      more(3);
                    }}
                  />
                ))}
            </View>
          )}
          {visible.slice(0, limit).map((e, i) => {
            const date = e.at.slice(0, 10),
              heading =
                date === data.planDate
                  ? "I dag"
                  : date === shiftDay(data.planDate, -1)
                    ? "I går"
                    : date.split("-").reverse().join(".");
            return (
              <View
                key={e.key}
                style={{ borderTopWidth: 1, borderColor: C.line }}
              >
                {(!day || date !== day) &&
                  (!i || !visible[i - 1].at.startsWith(date)) && (
                    <Text
                      style={{
                        color: C.green,
                        fontSize: 16,
                        fontWeight: "600",
                        marginTop: 11,
                      }}
                    >
                      {heading}
                    </Text>
                  )}
                <TimelineRow
                  e={e}
                  date={date}
                  shared={shared}
                  onEdit={() => {
                    if (e.kind === "nap" && !e.end) return finish(e);
                    resetEdit(e);
                    change(false);
                    set(e);
                  }}
                />
              </View>
            );
          })}
          {visible.length > limit && (
            <Touch
              style={{ paddingVertical: 14, minHeight: 44 }}
              onPress={() => more(limit + 10)}
            >
              <Text style={[S.link, { fontSize: 16 }]}>Vis flere ↓</Text>
            </Touch>
          )}
        </View>
      )}
      {!list.length && !(old?.toilet || old?.food || old?.rest) && (
        <View style={{ alignItems: "center", gap: 10, paddingVertical: 22 }}>
          <Icon name="book" size={32} color={C.green} />
          <Text style={{ fontSize: 17, color: C.muted, textAlign: "center" }}>
            {history || shared
              ? "Dagbogen er tom"
              : day === today
                ? "Intet gemt i dag endnu"
                : "Intet gemt denne dag"}
          </Text>
          {day && events.length > 0 && (
            <Touch
              onPress={() => goTo(events[0].at.slice(0, 10))}
              style={{ paddingVertical: 12 }}
            >
              <Text style={{ fontSize: 16, color: C.green, fontWeight: "600" }}>
                Vis seneste aktivitet →
              </Text>
            </Touch>
          )}
        </View>
      )}
      {!shared &&
        (history
          ? (data.baseline ?? data.diaryHistory)
              .slice()
              .sort((a, b) => b.date.localeCompare(a.date))
          : old
            ? [old]
            : []
        )
          .filter((r) => r.toilet || r.rest || r.food)
          .map((r) => (
            <View key={r.date} style={{ gap: 6 }}>
              <Text style={{ fontSize: 16, color: C.muted }}>
                {displayDay(r.date, today)} · Uden tidspunkt
              </Text>
              <Copy>
                {[
                  r.toilet
                    ? r.toilet + (r.toilet === 1 ? " tur" : " ture")
                    : "",
                  r.food
                    ? r.food + (r.food === 1 ? " måltid" : " måltider")
                    : "",
                  r.rest ? "Lur" : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Copy>
            </View>
          ))}
    </View>
  );
}
