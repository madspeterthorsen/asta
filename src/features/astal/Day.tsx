import { NextPractice } from "./NextPractice";
import { dayAttempts, saveRating } from "./reviewRating";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  familyKey,
  trainerKey,
  familyPlan,
  readAssignments,
  assignTask,
  type Assignments,
} from "./familyTasks";
import {
  changedTask,
  updateTaskEdit,
  taskNameIssue,
  type TaskEdits,
  type TaskEdit,
} from "./taskEditor";
import { taskStatus } from "./careSummary";
import React, { useState } from "react";
import { View } from "react-native";
import { AppText as Text } from "./Typography";
import { Chip, Field, box, wrap, type Update } from "./Journal";
import { Head, Eyebrow, C, S, Touch, Button, Copy, Icon } from "./ui";
import {
  type Data,
  type Completion,
  INFO,
  focusIds,
  ratings,
  profileIssue,
  shiftDay,
  startingPlan,
  puppyAge,
} from "./model";
import type { LessonId } from "./knowledge";
import { shortDate } from "./displayDay";
import { parseDate } from "../../domain/rules";
type Props = { data: Data; update: Update; lesson: (id: LessonId) => void };
function arrivalTasks(data: Data): string[] {
  if (!("arrivalTasks" in data) || !Array.isArray(data.arrivalTasks)) return [];
  return [
    ...new Set(
      data.arrivalTasks.filter(
        (task): task is string =>
          typeof task === "string" && !!task.trim() && task.length <= 80,
      ),
    ),
  ];
}

export function FamilyTasks({
  data,
  localKey,
  initialTomorrow,
}: {
  data: Data;
  localKey: string;
  initialTomorrow?: boolean;
}) {
  const key = familyKey(localKey);
  const [tasks, setTasks] = useState<Assignments | null>(null);
  const [trainers, setTrainers] = useState<Assignments>({});
  const [localTomorrow, selectDay] = useState(false);
  const tomorrow = initialTomorrow ?? localTomorrow;
  const { date, paused, ids } = familyPlan(data, tomorrow);
  const [edits, setEdits] = useState<TaskEdits>({});
  const editing = edits[date];
  const edit = (value?: TaskEdit) =>
    setEdits((old) => updateTaskEdit(old, date, value));
  const name = editing?.name ?? "";
  const setName = (value: string) => {
    if (editing && !saving.current) {
      edit({ ...editing, name: value });
      fail("");
    }
  };
  const [notice, announce] = useState<{
    date: string;
    id: LessonId;
    text: string;
  }>();
  const saving = React.useRef(false);
  const [error, fail] = useState("");
  const [busy, wait] = useState(false);
  const [attempt, retry] = useState(0);
  React.useEffect(() => {
    let active = true;
    Promise.all([
      AsyncStorage.getItem(key),
      AsyncStorage.getItem(trainerKey(localKey)),
    ])
      .then(([raw, actual]) => {
        if (active) {
          setTrainers(readAssignments(actual));
          setTasks(readAssignments(raw));
        }
      })
      .catch(() => {
        if (active)
          fail("Fordelingen kunne ikke hentes. Dine aftaler er bevaret.");
      });
    return () => {
      active = false;
    };
  }, [key, localKey, attempt]);
  const save = async (id: LessonId, value: string) => {
    if (
      !tasks ||
      saving.current ||
      editing?.id !== id ||
      !ids.includes(id) ||
      taskNameIssue(value)
    )
      return;
    saving.current = true;
    announce(undefined);
    wait(true);
    fail("");
    try {
      const target = editing.actual ? trainerKey(localKey) : key;
      const latest = readAssignments(await AsyncStorage.getItem(target));
      if ((latest[date + ":" + id] ?? "") !== editing.original) {
        if (editing.actual) setTrainers(latest);
        else setTasks(latest);
        edit({ ...editing, original: latest[date + ":" + id] ?? "" });
        fail("Aftalen er ændret. Tjek navnet, før du gemmer igen.");
        return;
      }
      const next = assignTask(latest, date, id, value);
      await AsyncStorage.setItem(target, JSON.stringify(next));
      if (editing.actual) setTrainers(next);
      else setTasks(next);
      edit();
      announce({
        date,
        id,
        text: value.trim()
          ? "Gemt · " +
            (editing.actual ? "Trænet af " : "Aftalt med ") +
            value.trim()
          : editing.actual
            ? "Træner fjernet"
            : "Ansvarlig fjernet",
      });
    } catch {
      fail("Kunne ikke gemme fordelingen. Prøv igen.");
    } finally {
      saving.current = false;
      wait(false);
    }
  };
  const names = [
    ...new Set(
      [
        ...Object.values(tasks ?? {}).reverse(),
        ...Object.values(trainers).reverse(),
        data.profile.owner,
        ...(data.events ?? [])
          .slice()
          .reverse()
          .map((e) => e.by),
      ].filter((v): v is string => !!v?.trim()),
    ),
  ].slice(0, 4);
  return (
    <View
      style={{
        backgroundColor: C.panel,
        borderRadius: 18,
        padding: 14,
        gap: 8,
      }}
    >
      <Head size={20}>Hvem træner hvornår?</Head>
      {initialTomorrow === undefined && (
        <View style={wrap}>
          {[false, true].map((next) => (
            <Chip
              key={String(next)}
              active={tomorrow === next}
              label={next ? "I morgen" : "I dag"}
              press={() => {
                if (!busy && next !== tomorrow) {
                  selectDay(next);
                  announce(undefined);
                  if (tasks) fail("");
                }
              }}
            />
          ))}
        </View>
      )}
      {Object.entries(edits).map(
        ([day, draft]) =>
          day !== date &&
          changedTask(draft) && (
            <Text key={day} style={S.muted}>
              Ugemt navn · {day.split("-").reverse().join(".")}. Gå tilbage til
              dagen for at gemme.
            </Text>
          ),
      )}
      <Text style={S.muted}>
        {date.split("-").reverse().join(".")} · Kun på denne enhed
      </Text>
      {paused && (
        <Text style={S.muted}>
          Planen er på pause.
          {!tomorrow ? " I kan stadig fordele morgendagens øvelser." : ""}
        </Text>
      )}
      {tomorrow && !paused && (
        <Text style={S.muted}>
          Planen kan ændre sig. Aftalen følger øvelsen på den valgte dato.
        </Text>
      )}
      {!tasks && !error && <Text style={S.muted}>Henter aftaler…</Text>}
      {tasks &&
        ids.map((id) => {
          const who = tasks[date + ":" + id];
          const trainer = trainers[date + ":" + id];
          const status = tomorrow
            ? data.postponed.includes(id)
              ? "Udskudt fra i dag"
              : "Planlagt"
            : taskStatus(data, id);
          const canLog =
            !tomorrow && (status === "Gennemført" || status === "Afbrudt");
          const actual = editing?.id === id && editing.actual;
          const choose = (isTrainer: boolean) => {
            if (saving.current) return;
            if (editing && ids.includes(editing.id) && changedTask(editing)) {
              fail(
                "Gem eller annuller navnet ved " +
                  INFO[editing.id].category +
                  " først.",
              );
              return;
            }
            fail("");
            announce(undefined);
            const original = (isTrainer ? trainer : who) ?? "";
            edit(
              editing?.id === id && editing.actual === isTrainer
                ? undefined
                : { id, actual: isTrainer, original, name: original },
            );
          };
          const title = INFO[id].category;
          return (
            <View
              key={id}
              style={{ borderTopWidth: 1, borderColor: C.line, gap: 8 }}
            >
              <Touch
                label={
                  title +
                  " · " +
                  status +
                  " · " +
                  (who ? "Skift ansvarlig, " + who : "Vælg ansvarlig")
                }
                onPress={() => choose(false)}
                expanded={editing?.id === id && !actual}
                style={{ paddingVertical: 8 }}
              >
                <View
                  style={{
                    ...wrap,
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <View style={{ gap: 3, flexShrink: 1, maxWidth: "100%" }}>
                    <Text style={S.label}>{title}</Text>
                    <Text style={S.muted}>{status}</Text>
                  </View>
                  <Text style={[S.link, { flexShrink: 1 }]}>
                    {who
                      ? "Aftalt med " + who + " · Skift"
                      : "+ Vælg ansvarlig"}
                  </Text>
                </View>
              </Touch>
              {notice?.date === date && notice.id === id && (
                <Text accessibilityLiveRegion="polite" style={S.link}>
                  {notice.text}
                </Text>
              )}
              {canLog && (
                <Touch
                  label={
                    "Trænet af · " + title + " · " + (trainer ?? "Vælg navn")
                  }
                  expanded={actual}
                  onPress={() => choose(true)}
                  style={{ minHeight: 44, justifyContent: "center" }}
                >
                  <Text style={S.link}>
                    Trænet af · {trainer ? trainer + " · Skift" : "Vælg navn"}
                  </Text>
                </Touch>
              )}
              {editing?.id === id && (!actual || canLog) && (
                <>
                  <Field
                    label={(actual ? "Trænet af · " : "Navn til ") + title}
                    value={name}
                    onChange={setName}
                    max={120}
                  />
                  {!!taskNameIssue(name) && (
                    <Text accessibilityRole="alert" style={{ color: C.error }}>
                      {taskNameIssue(name)}
                    </Text>
                  )}
                  <View style={wrap}>
                    {names.map((person) => (
                      <Touch
                        key={person}
                        selected={name === person}
                        disabled={busy}
                        onPress={() => setName(person)}
                        style={{
                          maxWidth: "100%",
                          justifyContent: "center",
                          paddingHorizontal: 12,
                          paddingVertical: 10,
                          minHeight: 44,
                          borderRadius: 18,
                          backgroundColor: name === person ? C.green : C.sage,
                        }}
                      >
                        <Text
                          style={[
                            S.label,
                            { color: name === person ? C.paper : C.dark },
                          ]}
                        >
                          {person}
                        </Text>
                      </Touch>
                    ))}
                  </View>
                  <Button
                    disabled={busy || !name.trim() || !!taskNameIssue(name)}
                    label={
                      busy ? "Gemmer…" : actual ? "Gem træner" : "Gem ansvarlig"
                    }
                    onPress={() => void save(id, name)}
                  />
                  <View style={wrap}>
                    <Chip
                      label="Annuller"
                      press={() => {
                        if (!busy) {
                          edit();
                          fail("");
                        }
                      }}
                    />
                    {!!(actual ? trainer : who) && (
                      <Chip
                        label={actual ? "Fjern træner" : "Fjern ansvarlig"}
                        press={() => void save(id, "")}
                      />
                    )}
                  </View>
                </>
              )}
            </View>
          );
        })}
      {!!error && (
        <Text accessibilityRole="alert" style={{ color: C.error }}>
          {error}
        </Text>
      )}
      {!tasks && !!error && (
        <Chip
          label="Prøv igen"
          press={() => {
            fail("");
            retry((n) => n + 1);
          }}
        />
      )}
    </View>
  );
}

export function Daily({
  localKey,
  progress,
  plan,
  data: d,
  update,
  lesson,
  help,
  first,
}: {
  progress: () => void;
  plan: () => void;
  localKey: string;
  help: () => void;
  first: () => void;
} & Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const [open, toggle] = useState(false),
    [arrival, when] = useState(d.planDate),
    [error, fail] = useState("");
  const next =
      d.off === d.planDate
        ? undefined
        : d.order.find(
            (id) =>
              !d.postponed.includes(id) &&
              !d.completed.some((e) => e.id === id && e.date === d.planDate),
          ),
    f = focusIds(d.profile);
  const away = d.off === d.planDate,
    days = puppyAge(d.profile, d.planDate).daysHome;

  const items = Object.values(d.drafts ?? {});
  const last = next
    ? [...d.completed].reverse().find((c) => c.id === next)
    : undefined;
  if (!d.profile.home) {
    const expected = parseDate(d.profile.expectedArrival);
    const today = parseDate(d.planDate);
    const remaining =
      expected && today
        ? Math.round((expected.getTime() - today.getTime()) / 86400000)
        : null;
    const defaults = [
      "Soveplads klar",
      ...(d.profile.household.includes("cats")
        ? ["Gør et sted klar, hvor katten kan være i fred"]
        : []),
      "Aftal de første ture",
      "Pak til hjemturen",
    ];
    const custom = arrivalTasks(d).filter((task) => !defaults.includes(task));
    const tasks = [...defaults, ...custom];
    const title = draft?.trim() ?? "";
    const duplicate = tasks.some(
      (task) => task.toLowerCase() === title.toLowerCase(),
    );
    const done = tasks.filter((task) => d.ready?.includes(task)).length;
    return (
      <View style={box}>
        {expected && remaining !== null && (
          <Eyebrow style={{ color: C.green }}>
            {remaining > 1
              ? remaining + " dage til hjemkomst"
              : remaining === 1
                ? "Hjemkomst i morgen"
                : remaining === 0
                  ? "Hjemkomst i dag"
                  : "Forventet hjemkomst"}
            {" · "}
            {expected.getDate()}.{expected.getMonth() + 1}.
          </Eyebrow>
        )}
        <View
          style={{
            ...wrap,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Head size={23} style={{ flexShrink: 1 }}>
            Gør klar til {d.profile.name}
          </Head>
          <Text style={S.muted}>
            {done} af {tasks.length} klar
          </Text>
        </View>
        <View>
          {tasks.map((v) => {
            const checked = !!d.ready?.includes(v);
            return (
              <View
                key={v}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  borderTopWidth: 1,
                  borderColor: C.line,
                }}
              >
                <Touch
                  style={{ flex: 1 }}
                  selected={checked}
                  label={v}
                  onPress={() =>
                    void update((old) => ({
                      ...old,
                      ready: old.ready?.includes(v)
                        ? old.ready.filter((t) => t !== v)
                        : [...(old.ready ?? []), v],
                    }))
                  }
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                      minHeight: 46,
                      paddingVertical: 6,
                    }}
                  >
                    <View
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        borderWidth: 1,
                        borderColor: checked ? C.green : C.muted,
                        backgroundColor: checked ? C.green : "transparent",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {checked && <Text style={{ color: C.paper }}>✓</Text>}
                    </View>
                    <Text
                      style={[
                        S.label,
                        { flex: 1, color: checked ? C.muted : C.dark },
                      ]}
                    >
                      {v}
                    </Text>
                  </View>
                </Touch>
                {custom.includes(v) && (
                  <Touch
                    label={"Fjern " + v}
                    style={{ padding: 12 }}
                    onPress={() =>
                      void update((old) => ({
                        ...old,
                        arrivalTasks: arrivalTasks(old).filter(
                          (task) => task !== v,
                        ),
                        ready: old.ready?.filter((task) => task !== v),
                      }))
                    }
                  >
                    <Text style={S.muted}>Fjern</Text>
                  </Touch>
                )}
              </View>
            );
          })}
        </View>
        {!open &&
          (draft === null ? (
            <Touch style={{ paddingVertical: 10 }} onPress={() => setDraft("")}>
              <Text style={S.link}>+ Tilføj eget punkt</Text>
            </Touch>
          ) : (
            <>
              <Field
                label="Hvad skal I huske?"
                max={80}
                value={draft}
                onChange={setDraft}
              />
              {duplicate && (
                <Text style={S.muted}>Punktet står allerede på listen.</Text>
              )}
              <View style={{ ...wrap, alignItems: "center" }}>
                <Button
                  secondary
                  label="Tilføj"
                  disabled={!title || duplicate}
                  onPress={async () => {
                    const saved = await update((old) => ({
                      ...old,
                      arrivalTasks: [...new Set([...arrivalTasks(old), title])],
                    }));
                    if (saved) setDraft(null);
                  }}
                />
                <Chip label="Annuller" press={() => setDraft(null)} />
              </View>
            </>
          ))}
        {open ? (
          <>
            <Text style={S.muted}>Hjemkomstdato · ÅÅÅÅ-MM-DD</Text>
            <Field
              label="Hjemkomst"
              value={arrival}
              onChange={(value) => {
                when(value);
                fail("");
              }}
            />
            {!!error && <Text style={{ color: C.error }}>{error}</Text>}
            <Button
              label="Bekræft hjemkomst"
              onPress={() => {
                const profile = {
                  ...d.profile,
                  arrival,
                  home: true,
                  expectedArrival: "",
                };
                const e = profileIssue(profile, d.planDate);
                if (!arrival || e) return fail(e || "Angiv hjemkomstdato");
                toggle(false);
                void update((old) => ({
                  ...old,
                  profile,
                  order: startingPlan(profile, old.planDate),
                  postponed: [],
                }));
              }}
            />
            <Touch
              onPress={() => toggle(false)}
              style={{ paddingVertical: 12 }}
            >
              <Text style={[S.link, { textAlign: "center" }]}>
                Vent med at bekræfte
              </Text>
            </Touch>
          </>
        ) : (
          <Button
            label="Vi er kommet hjem"
            onPress={() => {
              when(d.planDate);
              fail("");
              toggle(true);
            }}
          />
        )}
      </View>
    );
  }
  return (
    <View style={{ gap: 10, marginTop: 10 }}>
      {days !== null && days < 7 && (
        <Touch
          onPress={first}
          style={{ backgroundColor: C.panel, borderRadius: 18, padding: 14 }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View style={{ flex: 1, gap: 8 }}>
              <Text style={S.label}>
                Dag {days + 1} hos jer · Den første uge
              </Text>
              <View style={{ flexDirection: "row", gap: 4 }}>
                {Array.from({ length: 7 }, (_, i) => (
                  <View
                    key={i}
                    style={{
                      flex: 1,
                      height: 4,
                      borderRadius: 2,
                      backgroundColor: i <= days ? C.green : C.line,
                    }}
                  />
                ))}
              </View>
            </View>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <Icon name="book" size={17} />
              <Text style={S.link}>Guide</Text>
              <Icon name="chevron" size={13} />
            </View>
          </View>
        </Touch>
      )}
      <NextPractice data={d} id={next} update={update} progress={progress} />
      {d.profile.family && (
        <Touch
          onPress={plan}
          style={{ minHeight: 46, justifyContent: "center" }}
        >
          <Text style={S.link}>Fordel dagens træning →</Text>
        </Touch>
      )}
      {items.map(
        (a) =>
          a &&
          a.id !== next && (
            <Chip
              key={a.id}
              label={"Fortsæt · " + INFO[a.id].category}
              press={() => lesson(a.id)}
            />
          ),
      )}
      {next && !away && !last && !d.drafts?.[next] && (
        <Text style={S.muted}>
          {d.scheduled?.[d.planDate] === next
            ? "Planlagt af dig"
            : f.includes(next)
              ? "Valgt ud fra jeres fokus på " + INFO[next].area.toLowerCase()
              : "Et forslag til jeres dag"}
        </Text>
      )}
      <View style={wrap}>
        <Chip
          label={
            open
              ? "Luk valg"
              : away
                ? "Genoptag planen"
                : next
                  ? "Byt øvelse"
                  : "Øv igen"
          }
          press={() =>
            away
              ? void update((old) => ({ ...old, off: undefined }))
              : toggle(!open)
          }
        />
        <Chip label="Få hjælp nu" press={help} />
      </View>
      {open && (
        <View style={wrap}>
          {[...new Set([...f, ...(Object.keys(INFO) as LessonId[])])]
            .filter((id) => id !== next)
            .map((id) => (
              <Chip
                key={id}
                active={f.includes(id)}
                label={INFO[id].category}
                press={() => {
                  toggle(false);
                  if (
                    !next ||
                    d.completed.some(
                      (c) => c.id === id && c.date === d.planDate,
                    )
                  ) {
                    lesson(id);
                    return;
                  }
                  void update((old) => ({
                    ...old,
                    order: old.order.map((v) =>
                      v === next ? id : v === id ? next : v,
                    ),
                    postponed: old.postponed.filter((v) => v !== id),
                  }));
                }}
              />
            ))}
          <Chip
            label="Hold fri i dag"
            press={() => {
              toggle(false);
              void update((old) => ({ ...old, off: old.planDate }));
            }}
          />
        </View>
      )}
    </View>
  );
}
export function DailyRatings({
  data,
  day,
  update,
}: {
  data: Data;
  day: string;
  update: Update;
}) {
  const [edit, setEdit] = useState<Completion>();
  const [saving, setSaving] = useState(false);
  const lock = React.useRef(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  return (
    <>
      {dayAttempts(data.completed, day)
        .reverse()
        .map(({ item: c, index, number }) => {
          const label = INFO[c.id].category + " · Forsøg " + number;
          return (
            <View
              key={index}
              style={{
                gap: 12,
                backgroundColor: C.panel,
                padding: 16,
                borderRadius: 18,
              }}
            >
              <Touch
                disabled={saving}
                expanded={edit === c}
                style={{ minHeight: 44, justifyContent: "center" }}
                onPress={() => {
                  setMessage("");
                  setError("");
                  setEdit(edit === c ? undefined : c);
                }}
              >
                <View style={S.row}>
                  <View style={{ flex: 1, gap: 5 }}>
                    <Text style={{ fontWeight: "600", fontSize: 18 }}>
                      {INFO[c.id].category}
                    </Text>
                    <Text style={{ fontSize: 16, color: C.muted }}>
                      {[
                        c.at?.slice(11, 16),
                        c.place,
                        c.minutes ? c.minutes + " min." : "",
                      ]
                        .filter(Boolean)
                        .join(" · ") || "Gennemført"}
                    </Text>
                  </View>
                  <View style={[S.row, { gap: 6 }]}>
                    <Text
                      style={{
                        fontSize: 16,
                        color: C.green,
                        fontWeight: "600",
                      }}
                    >
                      {c.feedback ? ratings[c.feedback] : "Vurdér"}
                    </Text>
                    <View
                      style={{
                        transform: [
                          { rotate: edit === c ? "-90deg" : "90deg" },
                        ],
                      }}
                    >
                      <Icon name="chevron" size={15} />
                    </View>
                  </View>
                </View>
                {edit === c && (
                  <View style={{ marginTop: 12, gap: 8 }}>
                    {[c.edition, c.variation, c.note]
                      .filter(Boolean)
                      .map((text, i) => (
                        <Copy key={i}>{text}</Copy>
                      ))}
                    <Text style={{ fontSize: 16 }}>Hvordan gik det?</Text>
                  </View>
                )}
              </Touch>
              {edit === c &&
                (saving ? (
                  <Text style={S.muted}>Gemmer…</Text>
                ) : (
                  <View style={wrap}>
                    {(["easy", "okay", "hard", null] as const).map((f) => (
                      <Chip
                        key={f ?? "none"}
                        label={f ? ratings[f] : "Ikke vurderet"}
                        active={f === c.feedback}
                        press={async () => {
                          if (lock.current) return;
                          lock.current = true;
                          setSaving(true);
                          setError("");
                          setMessage("");
                          const result = await saveRating(update, index, c, f);
                          lock.current = false;
                          setSaving(false);
                          if (result === "saved") {
                            setEdit(undefined);
                            setMessage(
                              label +
                                " · " +
                                (f ? "Vurdering gemt" : "Vurdering fjernet"),
                            );
                          } else if (result === "stale") {
                            setEdit(undefined);
                            setError(
                              "Historikken er ændret. Vælg forsøget igen.",
                            );
                          } else
                            setError(
                              "Kunne ikke gemme vurderingen. Prøv igen.",
                            );
                        }}
                      />
                    ))}
                  </View>
                ))}
              {message.startsWith(label + " · ") && (
                <Text accessibilityLiveRegion="polite" style={S.link}>
                  {message}
                </Text>
              )}
              {edit === c && !!error && (
                <Text accessibilityRole="alert" style={{ color: C.error }}>
                  {error}
                </Text>
              )}
            </View>
          );
        })}
      {!!error && (!edit || !data.completed.includes(edit)) && (
        <Text accessibilityRole="alert" style={{ color: C.error }}>
          {error}
        </Text>
      )}
    </>
  );
}
export function ScheduleExercise({
  data: d,
  update,
}: {
  data: Data;
  update: Update;
}) {
  const tomorrow = shiftDay(d.planDate, 1);
  const [when, plan] = useState(tomorrow);
  const [open, toggle] = useState(false);
  const [id, pick] = useState<LessonId>();
  const [error, setError] = useState(false);
  return (
    <View style={{ gap: 12, marginTop: 18 }}>
      <Touch
        onPress={() => toggle(!open)}
        expanded={open}
        style={{ paddingVertical: 12 }}
      >
        <Text style={{ color: C.green, fontSize: 17, fontWeight: "600" }}>
          {open ? "Luk" : "＋ Planlæg en øvelse"}
        </Text>
      </Touch>
      {open && (
        <>
          <Text style={{ fontSize: 17 }}>Hvilken øvelse vil I starte med?</Text>
          <View style={wrap}>
            {(Object.keys(INFO) as LessonId[]).map((k) => (
              <Chip
                key={k}
                label={INFO[k].category}
                active={id === k}
                press={() => pick(k)}
              />
            ))}
          </View>
          <View style={wrap}>
            {[1, 2, 3].map((n) => {
              const date = shiftDay(d.planDate, n);
              return (
                <Chip
                  key={date}
                  label={n === 1 ? "I morgen" : shortDate(date, d.planDate)}
                  active={when === date}
                  press={() => plan(date)}
                />
              );
            })}
          </View>
          <Field label="Dato (ÅÅÅÅ-MM-DD)" value={when} onChange={plan} />
          {parseDate(when) && when > d.planDate ? (
            <Button
              disabled={!id}
              label="Læg i planen"
              onPress={async () => {
                if (!id) return;
                const ok = await update((old) => ({
                  ...old,
                  scheduled: { ...old.scheduled, [when]: id },
                }));
                setError(!ok);
                if (ok) toggle(false);
              }}
            />
          ) : (
            <Copy>Vælg en dato efter i dag.</Copy>
          )}
        </>
      )}
      {error && <Copy>Kunne ikke gemme. Prøv igen.</Copy>}
      {Object.entries(d.scheduled ?? {})
        .filter(([date]) => date > d.planDate)
        .sort()
        .map(([date, k]) => (
          <Chip
            key={date}
            label={
              shortDate(date, d.planDate) + " · " + INFO[k].category + "  ×"
            }
            press={() =>
              void update((old) => {
                const scheduled = { ...old.scheduled };
                delete scheduled[date];
                return { ...old, scheduled };
              })
            }
          />
        ))}
    </View>
  );
}
