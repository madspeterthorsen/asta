import { DogIllustration } from "./DogIllustration";
export function MaltipooIllustration({
  height = 160,
  mood = "calm",
}: {
  height?: number;
  mood?: "calm" | "celebration";
}) {
  return (
    <DogIllustration
      name={mood === "celebration" ? "celebrate" : "arrival"}
      height={height}
    />
  );
}
