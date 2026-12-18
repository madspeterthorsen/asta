import { HStack, Image, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import {
  containerBackground,
  font,
  foregroundStyle,
  lineLimit,
  widgetURL,
  minimumScaleFactor,
} from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";
import type { Snapshot } from "./snapshot";

function TodayCard(props: Snapshot, env: WidgetEnvironment) {
  "widget";
  const small = env.widgetFamily === "systemSmall";
  return (
    <VStack
      alignment="leading"
      spacing={5}
      modifiers={[
        containerBackground("#132B20", "widget"),
        widgetURL("asta:///?widget=plan"),
      ]}
    >
      <HStack spacing={6}>
        <Image systemName="sunrise" color="#e4f8bc" size={16} />
        <Text
          modifiers={[
            font({ weight: "semibold", size: 13 }),
            foregroundStyle("#e4f8bc"),
          ]}
        >
          I dag
        </Text>
        <Spacer />
        <Image systemName="arrow.up.right" size={14} color="#e4f8bc" />
      </HStack>
      <Spacer minLength={1} />
      <Text
        modifiers={[
          font({ size: small ? 23 : 27, weight: "bold", design: "serif" }),
          lineLimit(2),
          minimumScaleFactor(0.72),
          foregroundStyle("#fffcf0"),
        ]}
      >
        {props.label || "Åbn Asta"}
      </Text>
      <HStack>
        <Text
          modifiers={[
            font({ size: 12, weight: "medium" }),
            foregroundStyle("#d1e0cf"),
          ]}
        >
          {props.progress || "Dagens plan"}
        </Text>
        {!small && <Spacer />}
        {!small && (
          <Text
            modifiers={[
              font({ size: 13, weight: "semibold" }),
              foregroundStyle("#e4f8bc"),
            ]}
          >
            {props.detail || ""}
          </Text>
        )}
      </HStack>
    </VStack>
  );
}
function WeekCard(props: Snapshot, env: WidgetEnvironment) {
  "widget";
  return (
    <VStack
      alignment="leading"
      spacing={6}
      modifiers={[
        containerBackground("#e4f8bc", "widget"),
        widgetURL("asta:///?widget=week"),
      ]}
    >
      <HStack>
        <Text
          modifiers={[
            font({ size: 12, weight: "semibold" }),
            foregroundStyle("#243c2b"),
          ]}
        >
          Sidste 7 dage
        </Text>
        <Spacer />
        <Image systemName="pawprint.fill" size={15} color="#243c2b" />
      </HStack>
      <Spacer minLength={1} />
      <HStack>
        <Text
          modifiers={[
            font({ size: 29, design: "serif", weight: "bold" }),
            foregroundStyle("#10231b"),
          ]}
        >
          {props.week || "Asta"}
        </Text>
        {env.widgetFamily === "systemMedium" && <Spacer />}
        {env.widgetFamily === "systemMedium" && (
          <Text
            modifiers={[
              foregroundStyle("#243c2b"),
              font({ size: 14, weight: "medium" }),
            ]}
          >
            {props.minuteLabel || ""}
          </Text>
        )}
      </HStack>
      <HStack spacing={4}>
        {(props.dots || [false, false, false, false, false, false, false]).map(
          (done, i) => (
            <Image
              key={i}
              size={env.widgetFamily === "systemSmall" ? 12 : 18}
              color={done ? "#163321" : "#8ca27c"}
              systemName={done ? "checkmark.circle.fill" : "circle"}
            />
          ),
        )}
      </HStack>
    </VStack>
  );
}
export const todayWidget = createWidget("AstaToday", TodayCard);
export const weekWidget = createWidget("AstaWeek", WeekCard);
