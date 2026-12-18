export function exerciseAction(hasDraft: boolean, minutes: number) {
  return hasDraft
    ? "Fortsæt øvelse"
    : "Start øvelse · ca. " + minutes + " min.";
}
export function initialToiletDetail(
  source: "journal" | "newWalk" | "addToWalk",
) {
  return source === "newWalk" ? "Tur" : "";
}
export function walkHeading(
  attached: boolean,
  editing: boolean,
  detail: string,
) {
  if (detail === "Uheld inde") return editing ? "Ret uheld" : "Uheld inde";
  if (attached) return "Føj til tur";
  if (!detail) return "Toilet";
  return editing ? "Ret tur" : "Ny tur";
}
