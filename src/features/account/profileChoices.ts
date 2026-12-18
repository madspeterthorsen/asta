export type AgeMode = "Dato" | "Cirka" | "Ved ikke";

export function changeAgeMode(current: AgeMode, next: AgeMode, day: string) {
  if (current === next) return null;
  return { birth: "", estimatedMonths: null, ageReference: day };
}

// Move only the selected entry. Preserve any legacy topics and their order.
export function firstFocus(topics: string[], topic: string) {
  const at = topics.indexOf(topic);
  return at <= 0
    ? topics
    : [topic, ...topics.slice(0, at), ...topics.slice(at + 1)];
}
