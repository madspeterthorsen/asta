export const variants = [
  "Film",
  "Illustration",
  "Lydguide",
  "Opskrift",
  "Fotoalbum",
] as const;
export type Variant = (typeof variants)[number];
export type MatPage = "intro" | "listen" | "video" | "turn";
export const duration = 8.04; // Last moving frame. The final voice cue follows on the same timeline.
export const goal =
  "Din hvalp lærer at gå hen på tæppet og med tiden finde ro der.";
export const caption = (time: number) =>
  time < 2.7
    ? "Lad din hvalp selv gå hen til tæppet."
    : "Når den sætter en pote på tæppet, lægger du en lille godbid på det.";
