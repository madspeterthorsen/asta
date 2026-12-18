import {
  INFO,
  changeDay,
  recentDays,
  shiftDay,
  trainingStatus,
  type Data,
} from "../astal/model";
import { localDate } from "../../domain/rules";

export function overview(data: Data, day: string) {
  const planned =
    data.profile.home && data.off !== day
      ? data.order.filter((id) => !data.postponed.includes(id))
      : [];
  const done = new Set(
    data.completed.filter((c) => c.date === day).map((c) => c.id),
  );
  const next = planned.find((id) => !done.has(id));
  const days = recentDays(data, day);
  const active = days.filter((d) => d.entries.length).length;
  const minutes = days.reduce((n, d) => n + d.minutes, 0);
  const count = planned.filter((id) => done.has(id)).length;
  return { days, active, minutes, next, count, planned };
}
export function summary(data: Data, day: string) {
  const { days, active, minutes, next, count, planned } = overview(data, day);
  const label = next
    ? INFO[next].category
    : !data.profile.home
      ? "Den første nat"
      : planned.length
        ? "Godt gået!"
        : "Fridag";
  const detail = next
    ? (trainingStatus(data, next).gentle ? 1 : INFO[next].minutes) + " min."
    : !data.profile.home
      ? "Gør klar"
      : "Se jeres plan";
  return {
    label,
    detail,
    progress: planned.length
      ? count + " af " + planned.length + " klaret"
      : "Asta",
    week: active + (active === 1 ? " dag" : " dage"),
    minuteLabel:
      "Ca. " +
      minutes +
      " min. · " +
      days.reduce((a, d) => a + d.entries.length, 0) +
      " øv.",
    dots: days.map((d) => !!d.entries.length),
  };
}
export type Snapshot = ReturnType<typeof summary>;
export function timeline(data: Data, now = new Date()) {
  let d = data;
  const date = localDate(now);
  return Array.from({ length: 8 }, (_, i) => {
    const day = shiftDay(date, i);
    d = changeDay(d, day);
    return {
      date: i
        ? new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
        : now,
      props: summary(d, day),
    };
  });
}
