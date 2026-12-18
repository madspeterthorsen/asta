import type { Data } from "../astal/model";
import { Platform } from "react-native";
import { isRunningInExpoGo } from "expo";
import { timeline, type Snapshot } from "./snapshot";
// Never transfer names, chat, photos or notes to the shared container.
export function updateWidgets(data: Data | null) {
  if (Platform.OS !== "ios" || isRunningInExpoGo()) return;
  try {
    const { todayWidget, weekWidget } =
      require("./layouts.ios") as typeof import("./layouts.ios");
    const empty: Snapshot = {
      label: "Åbn Asta",
      detail: "",
      progress: "Dagens plan",
      week: "Asta",
      dots: Array(7).fill(false),
      minuteLabel: "",
    };
    const rows = data ? timeline(data) : [{ date: new Date(), props: empty }];
    todayWidget.updateTimeline(rows);
    weekWidget.updateTimeline(rows);
  } catch (e) {
    if (__DEV__) console.warn("Widgets kunne ikke opdateres", e);
  }
}
