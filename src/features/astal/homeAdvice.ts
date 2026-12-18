// Legacy ordering helper for profiles that have no explicit shortcut.
export function chooseHomeAdvice(tips: string[] | undefined, answer: string) {
  if (!tips?.includes(answer) || tips[0] === answer) return tips;
  return [answer, ...tips.filter((tip) => tip !== answer)];
}

import type { Data } from "./model";

// Old profiles used the first item as their shortcut. null explicitly hides it.
export function pinnedAdvice(d: Data) {
  const pin = d.homeTip === undefined ? d.tips?.[0] : d.homeTip;
  return pin && d.tips?.includes(pin) ? pin : null;
}
export type AdviceAction =
  "save" | "pin" | "hide" | "helped" | "unmark" | "remove";
export function changeAdvice(
  d: Data,
  text: string,
  action: AdviceAction,
): Data {
  const tips = d.tips ?? [],
    helpful = d.helpfulTips ?? [],
    pin = pinnedAdvice(d);
  if (action === "save")
    return !text.trim() || tips.includes(text)
      ? d
      : { ...d, homeTip: pin, tips: [text, ...tips] };
  if (!tips.includes(text)) return d;
  switch (action) {
    case "pin":
      return pin === text ? d : { ...d, homeTip: text };
    case "hide":
      return pin === text ? { ...d, homeTip: null } : d;
    case "helped":
      return helpful.includes(text)
        ? d
        : { ...d, helpfulTips: [text, ...helpful] };
    case "unmark":
      return helpful.includes(text)
        ? { ...d, helpfulTips: helpful.filter((t) => t !== text) }
        : d;
    case "remove":
      return {
        ...d,
        homeTip: pin === text ? null : pin,
        tips: tips.filter((t) => t !== text),
        helpfulTips: helpful.filter((t) => t !== text),
      };
  }
}
export function findAdvice(d: Data, query: string, onlyHelpful: boolean) {
  const normalize = (s: string) => s.normalize("NFC").toLocaleLowerCase("da");
  const terms = normalize(query).match(/[\p{L}\p{N}]+/gu) ?? [];
  const favorites = new Set(d.helpfulTips);
  return [...new Set(d.tips)].filter(
    (t) =>
      (!onlyHelpful || favorites.has(t)) &&
      terms.every((term) => normalize(t).includes(term)),
  );
}

export function restoreAdvice(d: Data, before: Data, after: Data): Data {
  if (
    d.tips !== after.tips ||
    d.helpfulTips !== after.helpfulTips ||
    d.homeTip !== after.homeTip
  )
    return d;
  return {
    ...d,
    tips: before.tips,
    helpfulTips: before.helpfulTips,
    homeTip: before.homeTip,
  };
}
