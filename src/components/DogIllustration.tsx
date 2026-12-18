import { astaArtwork } from "./illustrations/assets";
import { Image, Platform, View, type ImageSourcePropType } from "react-native";
// Shared approved-reference artwork. Keep these references static so Metro bundles them offline.
export const dogIllustrations = {
  arrival: astaArtwork.welcome,
  puppy: astaArtwork.chew,
  walk: astaArtwork.walk,
  rest: astaArtwork.rest,
  food: astaArtwork.food,
  contact: astaArtwork.training,
  sniff: astaArtwork.sniff,
  celebrate: astaArtwork.celebrate,
} satisfies Record<string, ImageSourcePropType>;
export type DogIllustrationName = keyof typeof dogIllustrations;
export const courseArtwork: Record<string, DogIllustrationName> = {
  arrival: "arrival",
  puppy: "puppy",
  young: "sniff",
  adult: "walk",
};
export const lessonArtwork: Record<string, DogIllustrationName> = {
  prepare: "arrival",
  door: "arrival",
  evening: "rest",
  night: "rest",
  toilet: "walk",
  explore: "sniff",
  name: "contact",
  settle: "rest",
  contact: "contact",
  chew: "puppy",
  walk: "walk",
  handling: "contact",
  "young-brain": "sniff",
  return: "contact",
  pause: "rest",
  routine: "walk",
  "adult-mat": "rest",
  alone: "rest",
  cat: "contact",
  children: "puppy",
  food: "food",
};
export function DogIllustration({
  name,
  height = 150,
  size,
  backdrop = false,
}: {
  name: DogIllustrationName;
  height?: number;
  size?: number;
  backdrop?: boolean;
}) {
  return (
    <View
      style={{
        height: size || height,
        width: size || "100%",
        borderRadius: size ? 16 : 22,
        backgroundColor: backdrop ? "#F5F3EE" : "transparent",
        overflow: "hidden",
      }}
    >
      <Image
        key={name}
        testID={`dog-art-${name}`}
        source={dogIllustrations[name]}
        resizeMode="contain"
        fadeDuration={0}
        style={{
          width: "100%",
          height: "100%",
        }}
        {...(Platform.OS === "web"
          ? { "aria-hidden": true }
          : {
              accessible: false,
              accessibilityElementsHidden: true,
              importantForAccessibility: "no-hide-descendants" as const,
            })}
      />
    </View>
  );
}
