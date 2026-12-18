// Age-based editorial chapters, not a diagnosis of biological maturity.
// Sources and the deliberately approximate later boundaries: reviews/asta-journey/PHASES.md.
export const journeyPhases = [
  {
    id: "newborn",
    label: "Nyfødt",
    short: "Den første tid",
    from: 0,
    until: 2,
    range: "Ca. 0–2 uger",
    art: "rest",
    title: "En blød begyndelse",
    body: "Den første tid handler om omsorg, søvn og nærhed til mor og kuldsøskende.",
    focus: ["Nærhed", "Hvile", "Omsorg"],
  },
  {
    id: "transition",
    label: "Sanserne vågner",
    short: "Nye sanser",
    from: 2,
    until: 3,
    range: "Ca. 2–3 uger",
    art: "welcome",
    title: "Verden åbner sig",
    body: "Sanser og bevægelser udvikler sig. De første små møder med verden foregår tæt på mor og kuldet.",
    focus: ["Sanser", "Bevægelse", "Tryghed"],
  },
  {
    id: "socialisation",
    label: "Tidlig socialisering",
    short: "De første møder",
    from: 3,
    until: 12,
    range: "Ca. 3–12 uger",
    art: "sniff",
    title: "Små møder. Store indtryk.",
    body: "Rolige, positive oplevelser med mennesker, lyde og omgivelser. Socialisering fortsætter også efter denne tid.",
    focus: ["Gode møder", "Nye lyde", "Ro imellem"],
  },
  {
    id: "juvenile",
    label: "Den nysgerrige hvalp",
    short: "På opdagelse",
    from: 12,
    until: 26,
    range: "Fra ca. 12 uger til pubertet",
    art: "chew",
    title: "Små tænder, stor verden",
    body: "Nu bygger I videre på tryghed og gode vaner. Giv plads til nysgerrighed, tyggebehov og masser af pauser.",
    focus: ["Kontakt", "Tyggebehov", "Gode vaner"],
  },
  {
    id: "adolescent",
    label: "Unghund & pubertet",
    short: "Mere selvstændig",
    from: 26,
    until: 104,
    range: "Vejledende ca. 6–24 måneder",
    art: "walk",
    title: "Velkendt. Og alligevel nyt.",
    body: "Behov og adfærd kan ændre sig. Gentag det, der virker, og gør træningen lettere på de svære dage.",
    focus: ["Gentagelser", "Kontakt på tur", "Tålmodighed"],
  },
  {
    id: "adult",
    label: "Voksenlivet",
    short: "Videre sammen",
    from: 104,
    until: Infinity,
    range: "Overgangen varierer med hunden",
    art: "celebrate",
    title: "Der er altid mere at lære",
    body: "Hold fast i de gode vaner, og find nye oplevelser, som passer til jeres hverdag.",
    focus: ["Vedligehold", "Nye oplevelser", "Samarbejde"],
  },
] as const;
export function journeyStage(weeks: number) {
  const age = Number.isFinite(weeks) ? Math.max(0, weeks) : 0;
  return (
    journeyPhases.find((p) => age < p.until) ??
    journeyPhases[journeyPhases.length - 1]
  );
}
export function journeyPosition(weeks: number) {
  const phase = journeyStage(weeks);
  return Math.min(
    100,
    Math.max(
      0,
      ((weeks - phase.from) /
        (Number.isFinite(phase.until) ? phase.until - phase.from : 52)) *
        100,
    ),
  );
}
