import React, { useEffect, useState } from "react";
import { AppState, Platform, View } from "react-native";
import { isRunningInExpoGo } from "expo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Chip, Field, box, wrap } from "./Journal";
import { Head, C, S, Button, Touch, Copy } from "./ui";
import { AppText as Text } from "./Typography";
import { nowStamp, shiftDay, today, validTime } from "./model";
// Expo counts Sunday as 1. Display the week starting on Monday.
const week = [2, 3, 4, 5, 6, 7, 1];
const labels = ["søn", "man", "tir", "ons", "tor", "fre", "lør"];
type Reminder = {
  weekdays?: number[];
  extraKeys?: string[];
  time: string;
  topic: string;
  date?: string;
  appOnly?: boolean;
  key?: string;
  seen?: string;
};
export function useReminder(profile: string) {
  const [item, set] = useState<Reminder | null>(null),
    [stamp, tick] = useState(nowStamp());
  const storage = "asta.reminder." + profile;
  useEffect(() => {
    let active = true;
    set(null);
    void AsyncStorage.getItem(storage)
      .then((s) => {
        if (s && active) {
          const value = JSON.parse(s);
          if (
            typeof value?.time === "string" &&
            typeof value.topic === "string"
          )
            set(value);
        }
      })
      .catch(() => {});
    const timer = setInterval(() => tick(nowStamp()), 15000),
      l = AppState.addEventListener("change", () => tick(nowStamp()));
    return () => {
      active = false;
      clearInterval(timer);
      l.remove();
    };
  }, [storage]);
  async function save(value: Reminder | null) {
    if (value) await AsyncStorage.setItem(storage, JSON.stringify(value));
    else await AsyncStorage.removeItem(storage);
    set(value);
    tick(nowStamp());
  }
  const due =
    item &&
    (!item.date || item.date === stamp.slice(0, 10)) &&
    (!item.weekdays ||
      item.weekdays.includes(
        new Date(stamp.slice(0, 10) + "T12:00:00").getDay() + 1,
      )) &&
    stamp.slice(11) >= item.time &&
    item.seen !== stamp.slice(0, 10);
  return {
    item,
    save,
    due,
    dismiss: () => {
      if (item) void save({ ...item, seen: today() }).catch(() => {});
    },
  };
}
export function ReminderSettings({
  item,
  save,
}: ReturnType<typeof useReminder>) {
  const [edit, show] = useState(false),
    [time, when] = useState(item?.time ?? "17:00"),
    [topic, pick] = useState(item?.topic ?? "Træning"),
    [days, setDays] = useState(item?.weekdays ?? week),
    [once, setOnce] = useState(!!item?.date),
    [date, chooseDate] = useState(item?.date ?? ""),
    [appOnly, inApp] = useState(item?.appOnly ?? false),
    [message, tell] = useState(""),
    [busy, wait] = useState(false);
  const native = Platform.OS !== "web" && !isRunningInExpoGo();
  async function commit(remove = false) {
    if (busy) return;
    if (!remove && !validTime(today() + "T" + time))
      return tell("Skriv et klokkeslæt som 17:30.");
    const at = date + "T" + time;
    const instant = new Date(at);
    if (
      !remove &&
      once &&
      (!validTime(at) ||
        !(instant.getTime() > Date.now()) ||
        instant.getHours() !== Number(time.slice(0, 2)))
    )
      return tell("Vælg en gyldig dato og et tidspunkt i fremtiden.");
    if (!remove && !once && !days.length) return tell("Vælg mindst én ugedag.");
    const weekdays =
      once || days.length === 7
        ? undefined
        : week.filter((day) => days.includes(day));
    wait(true);
    tell("");
    const scheduled: string[] = [];
    let N: typeof import("expo-notifications") | undefined;
    try {
      if (native) {
        N =
          require("expo-notifications") as typeof import("expo-notifications");
        if (
          !remove &&
          !appOnly &&
          (await N.requestPermissionsAsync()).granted
        ) {
          const [hour, minute] = time.split(":").map(Number);
          const types = N.SchedulableTriggerInputTypes;
          for (const weekday of weekdays ?? [0]) {
            scheduled.push(
              await N.scheduleNotificationAsync({
                content: {
                  title: "Asta",
                  body: "Tid til " + topic.toLowerCase() + ".",
                },
                trigger: once
                  ? { type: types.DATE, date: instant }
                  : weekday
                    ? { type: types.WEEKLY, weekday, hour, minute }
                    : { type: types.DAILY, hour, minute },
              }),
            );
          }
        }
        if (item?.key) {
          for (const key of [item.key, ...(item.extraKeys ?? [])])
            await N.cancelScheduledNotificationAsync(key);
        }
      }
      await save(
        remove
          ? null
          : {
              time,
              topic,
              date: once ? date : undefined,
              weekdays,
              appOnly,
              key: scheduled[0],
              extraKeys: scheduled.slice(1),
            },
      );
      show(false);
    } catch {
      if (N)
        for (const key of scheduled)
          await N.cancelScheduledNotificationAsync(key).catch(() => {});
      tell("Kunne ikke ændre påmindelsen. Prøv igen.");
    } finally {
      wait(false);
    }
  }
  return (
    <View style={box}>
      <Touch
        expanded={edit}
        style={{ minHeight: 46, justifyContent: "center" }}
        onPress={() => {
          if (!edit) {
            setDays(item?.weekdays ?? week);
            setOnce(!!item?.date);
            chooseDate(item?.date ?? "");
            inApp(item?.appOnly ?? false);
            tell("");
            when(item?.time ?? time);
            pick(item?.topic ?? topic);
          }
          show(!edit);
        }}
      >
        <View style={S.row}>
          <Head size={22}>Påmindelse</Head>
          <Text style={S.link}>{edit ? "Luk" : item ? "Ret" : "Tilføj"}</Text>
        </View>
      </Touch>
      <Copy>
        {item
          ? item.topic +
            (item.date
              ? " den " + item.date.split("-").reverse().join(".") + " kl. "
              : item.weekdays
                ? " · " +
                  item.weekdays.map((day) => labels[day - 1]).join(", ") +
                  " kl. "
                : " hver dag kl. ") +
            item.time +
            (item.date && (item.date < today() || item.date === item.seen)
              ? " · afsluttet"
              : item.key
                ? " · på denne telefon"
                : " · i appen")
          : "Vælg selv, hvornår du vil mindes om dagens rutine."}
      </Copy>
      {edit && (
        <>
          <View style={wrap}>
            {["Træning", "En tur ud", "Måltid"].map((t) => (
              <Chip
                key={t}
                label={t}
                active={topic === t}
                press={() => pick(t)}
              />
            ))}
          </View>
          <View style={wrap}>
            <Chip
              label="Hver dag"
              active={!once && days.length === 7}
              press={() => {
                setDays(week);
                setOnce(false);
              }}
            />
            <Chip
              label="Faste ugedage"
              active={!once && days.length !== 7}
              press={() => {
                if (days.length === 7) setDays([]);
                setOnce(false);
              }}
            />
            <Chip
              label="Kun én gang"
              active={once}
              press={() => {
                setOnce(true);
                chooseDate(date || today());
              }}
            />
          </View>
          {!once && days.length !== 7 && (
            <>
              <Copy>
                Vælg de dage, hvor du vil mindes om rutinen hver uge. De øvrige
                dage er fri.
              </Copy>
              <View style={wrap}>
                {week.map((day) => (
                  <Chip
                    key={day}
                    label={labels[day - 1]}
                    active={days.includes(day)}
                    press={() =>
                      setDays((current) =>
                        current.includes(day)
                          ? current.filter((d) => d !== day)
                          : [...current, day],
                      )
                    }
                  />
                ))}
              </View>
            </>
          )}
          {once && (
            <>
              <Copy>
                Vælg en dag eller skriv datoen for din næste fridag. En enkelt
                påmindelse erstatter den faste.
              </Copy>
              <View style={wrap}>
                {["I dag", "I morgen", "I overmorgen"].map((label, index) => {
                  const day = shiftDay(today(), index);
                  return (
                    <Chip
                      key={label}
                      label={label}
                      active={date === day}
                      press={() => chooseDate(day)}
                    />
                  );
                })}
              </View>
              <Field
                label="Dato · ÅÅÅÅ-MM-DD"
                value={date}
                onChange={chooseDate}
                max={10}
              />
            </>
          )}
          {native && (
            <View style={wrap}>
              <Chip
                label="På telefonen"
                active={!appOnly}
                press={() => inApp(false)}
              />
              <Chip
                label="Kun i appen"
                active={appOnly}
                press={() => inApp(true)}
              />
            </View>
          )}
          <Text style={S.muted}>
            {native && !appOnly
              ? "Vi spørger om lov til at sende lokale beskeder."
              : "Påmindelsen vises kun på forsiden i appen resten af dagen fra det valgte tidspunkt."}
          </Text>
          <Field
            label="Tidspunkt · TT:MM"
            value={time}
            onChange={when}
            max={5}
          />
          {!!message && <Text style={{ color: C.error }}>{message}</Text>}
          <Button
            label={busy ? "Gemmer…" : "Gem påmindelse"}
            onPress={() => void commit()}
          />
          {item && <Chip label="Slå fra" press={() => void commit(true)} />}
        </>
      )}
    </View>
  );
}
