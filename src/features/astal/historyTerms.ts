const months = [
  "januar",
  "februar",
  "marts",
  "april",
  "maj",
  "juni",
  "juli",
  "august",
  "september",
  "oktober",
  "november",
  "december",
];
const normalize = (value: string) =>
  value.normalize("NFC").toLocaleLowerCase("da");
const tokens = (value: string) =>
  value.match(/[\p{L}\p{M}\p{N}]+(?::\d+)?/gu) ?? [];
const pad = (s: string) => s.padStart(2, "0");

export function historyMatcher(
  query: string,
): (text: string, dates: string[]) => boolean {
  const requested: string[] = [];
  const rest = normalize(query)
    .replace(/\b\d{4}-\d{2}-\d{2}\b/g, (date) => {
      requested.push(date);
      return " ";
    })
    .replace(
      /\b(\d{1,2})(?:\s*[./]\s*(\d{1,2})\b(?:\s*[./]\s*(\d{4})\b)?|\.?\s+([a-zæøå]+)\.?(?:\s+(\d{4})\b)?)/gu,
      (match, day, numeric, year, name, namedYear) => {
        const index = months.findIndex(
          (m) =>
            m === name ||
            m.slice(0, 3) === name ||
            (name === "sept" && m === "september"),
        );
        if (!numeric && index < 0) return match;
        requested.push(
          (year || namedYear || "") +
            "-" +
            pad(numeric || String(index + 1)) +
            "-" +
            pad(day),
        );
        return " ";
      },
    );
  const terms = tokens(rest);
  if (!terms.length && !requested.length) return () => !query.trim();
  return (text, dates) => {
    if (!requested.every((date) => dates.some((d) => d.endsWith(date))))
      return false;
    const words = tokens(normalize(text));
    return terms.every((term) =>
      words.some((word) =>
        term === "let" || /^\d+$/.test(term)
          ? word === term
          : word.includes(term),
      ),
    );
  };
}
