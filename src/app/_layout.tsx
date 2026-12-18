import { palette } from "../theme";
import { useFonts } from "expo-font";
import { MotionProvider, useReducedMotion } from "../components/motion";
import { Stack } from "expo-router";
import { View } from "react-native";
import { BrandLoading } from "../components/illustrations/BrandLoading";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StateProvider, useStore } from "../state/provider";
import { Button, T, Title, Page, UiVariantProvider } from "../components/ui";
function Routes() {
  const reduced = useReducedMotion();
  const [fontsReady, fontError] = useFonts({
    "ASTA-Display": require("../../assets/fonts/ASTA-Display.ttf"),
    "ASTA-Body": require("../../assets/fonts/ASTA-Body.ttf"),
    "ASTA-Medium": require("../../assets/fonts/ASTA-Medium.ttf"),
  });
  const { ready, error, reload } = useStore();
  if (!ready && error) {
    return (
      <UiVariantProvider variant="warm">
        <StatusBar style="light" />
        <Page footer={<Button label="Prøv igen" onPress={reload} />}>
          <Title>Vi kunne ikke åbne dine data</Title>
          <View accessibilityRole="alert" accessibilityLiveRegion="assertive">
            <T>{error}</T>
          </View>
        </Page>
      </UiVariantProvider>
    );
  }
  return (
    <>
      <StatusBar style="light" />
      {error && (
        <View
          accessibilityRole="alert"
          accessibilityLiveRegion="assertive"
          style={{ padding: 20, backgroundColor: palette.soft }}
        >
          <T>{error}</T>
        </View>
      )}
      {ready && (fontsReady || fontError) ? (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: "#10231b" },
            animation: reduced ? "none" : "slide_from_right",
            gestureEnabled: true,
          }}
        />
      ) : (
        !error && <BrandLoading label="Åbner dine data" />
      )}
    </>
  );
}
export default function Layout() {
  return (
    <SafeAreaProvider>
      <MotionProvider>
        <StateProvider>
          <Routes />
        </StateProvider>
      </MotionProvider>
    </SafeAreaProvider>
  );
}
