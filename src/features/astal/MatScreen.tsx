import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import MatVideo from "./MatVideo";

type Props = {
  silent?: boolean;
  subtitles?: boolean;
  onPrefs?: (silent: boolean, subtitles: boolean) => Promise<void>;
  initialPage?: "intro" | "listen" | "turn";
  onStage?: (n: number) => Promise<void>;
  tip?: string;
  offer?: string;
  onVariant?: (yes: boolean) => Promise<void>;

  active: boolean;
  gentle?: boolean;
  paddedTop?: boolean;
  paddedBottom?: boolean;
  onExit?: () => Promise<void>;
  onFinish?: () => Promise<void>;
};

export default function MatScreen({
  paddedTop,
  paddedBottom,
  ...props
}: Props) {
  const { top, bottom } = useSafeAreaInsets();
  // Extend the photo through the host's padding. Keep touches inside the safe area.
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#11261b",
        marginTop: paddedTop ? -top : 0,
        marginBottom: paddedBottom ? -bottom : 0,
      }}
    >
      <StatusBar style="light" />
      <MatVideo
        {...props}
        topInset={top}
        bottomInset={bottom}
        dom={{
          style: { flex: 1, backgroundColor: "#11261b" },
          allowsInlineMediaPlayback: true,
          mediaPlaybackRequiresUserAction: false,
          scrollEnabled: false,
          contentInsetAdjustmentBehavior: "never",
        }}
      />
    </View>
  );
}
