import { DogIllustration } from "./DogIllustration";
export function DogArtwork({
  dark = false,
  compact = false,
}: {
  dark?: boolean;
  compact?: boolean;
}) {
  return <DogIllustration name="puppy" height={compact ? 140 : 200} />;
}
