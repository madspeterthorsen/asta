import type { LessonId } from "./knowledge";
export const variations: Record<LessonId, [string, string, string]> = {
  settle: [
    "Beløn den første pote på tæppet.",
    "Hvis din hvalp bliver stående, så læg en ekstra godbid mellem poterne. Lad den gå, når den vil.",
    "Flyt tæppet en lille smule. Beløn igen den første pote, og slut der.",
  ],
  bitework: [
    "Tilbyd legetøjet før legen bliver vild.",
    "Prøv i en rolig pause i legen. Tilbyd legetøjet, før hvalpen når dit ærme.",
    "Tag ét skridt med legetøjet lavt. Stop bevægelsen, hvis hvalpen går efter buksebenet.",
  ],
  alone: [
    "Bliv i samme rum. Vend kroppen en smule, og vend straks tilbage.",
    "Tag et lille skridt mod døren og kom tilbage, mens din hvalp stadig virker tryg.",
    "Rør kort ved dørhåndtaget uden at åbne. Vend roligt tilbage. Ved uro går I tilbage til mindre bevægelse.",
  ],
  meal: [
    "Vælg en rolig spiseplads.",
    "Gentag med samme placering på et andet tidspunkt. Hvad gav mest ro?",
    "Lad en anden kendt voksen stille skålen frem og gå væk. Giv hunden fred.",
  ],
  name: [
    "Start tæt på et roligt sted.",
    "Tag ét skridt mere væk samme sted.",
    "Prøv tæt på igen et nyt, roligt sted. Gå tilbage ved manglende kontakt.",
  ],
  recall: [
    "Start tæt på.",
    "Lad en kendt hjælper kalde fra kort afstand i et lukket rum.",
    "Øv i en lukket have uden forstyrrelser, helt tæt på igen.",
  ],
  leash: [
    "Øv første skridt i ro.",
    "Prøv to rolige skridt, før I holder snusepause.",
    "Prøv et enkelt retningsskift i roligt tempo. Lad linen hænge løst.",
  ],
  handling: [
    "Lad hunden selv nærme sig.",
    "Vis en børste på afstand uden at børste, og beløn rolig nysgerrighed.",
    "Prøv en kort kontakt ved skulderen, hvis hunden selv kommer tilbage. Giv straks plads.",
  ],
  socialization: [
    "Se på afstand.",
    "Vælg en rolig bænk og kig kort på én forbipasserende på afstand.",
    "Prøv et andet roligt sted med god afstand og mulighed for at gå væk.",
  ],
  toilet: [
    "Læg mærke til signalerne efter søvn.",
    "Vælg et fast sted efter måltidet. Notér, hvad der skete, også hvis det bare var en tur.",
    "Prøv samme rutine efter leg og sammenlign registreringerne.",
  ],
};
export type Edition = {
  slug: string;
  version: number;
  lesson: LessonId;
  title: string;
  body: string;
};
export function catalog(rows: unknown): Edition[] {
  if (!Array.isArray(rows) || rows.length > 300)
    throw Error("Ugyldigt katalog");
  const seen = new Set();
  return rows.map((r) => {
    if (
      !r ||
      !Object.hasOwn(variations, r.lesson) ||
      !Number.isSafeInteger(r.version) ||
      r.version < 1 ||
      typeof r.slug !== "string" ||
      !/^[a-z0-9-]{1,60}$/.test(r.slug) ||
      seen.has(r.slug) ||
      typeof r.title !== "string" ||
      !r.title.trim() ||
      r.title.length > 80 ||
      typeof r.body !== "string" ||
      !r.body.trim() ||
      r.body.length > 400
    )
      throw Error("Ugyldig udgave");
    seen.add(r.slug);
    return r as Edition;
  });
}
