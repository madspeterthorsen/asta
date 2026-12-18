import { shiftDay } from "./model";

const months = [
  "jan.",
  "feb.",
  "mar.",
  "apr.",
  "maj",
  "jun.",
  "jul.",
  "aug.",
  "sep.",
  "okt.",
  "nov.",
  "dec.",
];
export function shortDate(date: string, today: string) {
  const [year, month, day] = date.split("-");
  return (
    Number(day) +
    ". " +
    months[Number(month) - 1] +
    (year === today.slice(0, 4) ? "" : " " + year)
  );
}
export function displayDay(date: string, today: string) {
  if (date === today) return "I dag";
  if (date === shiftDay(today, -1)) return "I går";
  return shortDate(date, today);
}
