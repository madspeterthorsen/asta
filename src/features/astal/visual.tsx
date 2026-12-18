import { wrapNavigation } from "./overviewLayout";
import React, { useId, useState } from "react";
import {
  View,
  Image,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  type ImageSourcePropType,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import { AppText as Text } from "./Typography";
import { C, S, Icon, Touch, Head, Copy } from "./ui";
import { JourneyMark } from "./JourneyMarks";
import { guideIcon } from "../kb/guideTopics";
import { journeyStage } from "./journeyPhases";
import { images } from "./content";

export const possessive = (name: string) =>
  name + (/[sxz]$/i.test(name) ? "’" : "s");
export function Backdrop({
  source,
  tile = false,
  children,
}: {
  source: ImageSourcePropType;
  tile?: boolean;
  children?: React.ReactNode;
}) {
  const id = "g" + useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Image
        source={source}
        resizeMode="cover"
        style={{ width: "100%", height: "100%" }}
      />
      {children}
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop
              offset="0"
              stopColor="#06130e"
              stopOpacity={tile ? 0 : 0.72}
            />
            <Stop
              offset="0.34"
              stopColor="#06130e"
              stopOpacity={tile ? 0 : 0.015}
            />
            <Stop
              offset="0.54"
              stopColor="#07160e"
              stopOpacity={tile ? 0.03 : 0.04}
            />
            <Stop
              offset="0.82"
              stopColor="#0d1d15"
              stopOpacity={tile ? 0.5 : 0.8}
            />
            <Stop offset="1" stopColor={C.cream} stopOpacity={tile ? 0.8 : 1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={"url(#" + id + ")"} />
      </Svg>
    </View>
  );
}
export function Hero({
  source,
  height,
  children,
}: {
  source: ImageSourcePropType;
  height: number;
  children: React.ReactNode;
}) {
  const inset = useSafeAreaInsets();
  const win = useWindowDimensions();
  return (
    <View
      style={{
        marginHorizontal: -24,
        paddingHorizontal: 24,
        paddingTop: inset.top + 8,
        paddingBottom: 16,
        minHeight:
          inset.top +
          Math.min(
            height * 1.12,
            Math.max(
              height * 0.84,
              (height * (win.height - inset.top - inset.bottom)) / 765,
            ),
          ),
        justifyContent: "space-between",
        gap: 86,
      }}
    >
      <Backdrop key={height} source={source} />
      {children}
    </View>
  );
}
export function Logo() {
  return (
    <Image
      accessibilityLabel="Asta"
      source={require("../../../assets/brand/asta-logo-hvid.png")}
      style={{ width: 78, height: 40 }}
      resizeMode="contain"
    />
  );
}
export function CircleButton({
  label,
  icon,
  action,
}: {
  label: string;
  icon: string;
  action: () => void;
}) {
  return (
    <Touch label={label} onPress={action}>
      <View
        style={[
          styles.center,
          {
            height: 44,
            width: 44,
            borderRadius: 22,
            backgroundColor: "#10201875",
            borderWidth: 1,
            borderColor: "#ffffff49",
          },
        ]}
      >
        <Icon name={icon} color={C.dark} size={22} />
      </View>
    </Touch>
  );
}
export function Disc({
  icon = "play",
  size = 52,
}: {
  icon?: string;
  size?: number;
}) {
  return (
    <View
      style={[
        styles.center,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: C.green,
        },
      ]}
    >
      <Icon
        name={icon}
        color={C.cream}
        size={icon === "play" ? size * 0.32 : size * 0.58}
      />
    </View>
  );
}
export function Feature({
  tag,
  title,
  action,
  detail,
  icon = "play",
  home = false,
}: {
  tag: string;
  title: string;
  action: () => void;
  detail?: string;
  icon?: string;
  home?: boolean;
}) {
  const { width } = useWindowDimensions();
  return (
    <Touch onPress={action} label={title + ", " + tag}>
      <View style={{ gap: home ? 5 : 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          {home && <Icon name="sunrise" size={18} />}
          <Text
            style={{
              flexShrink: 1,
              fontWeight: "600",
              color: C.green,
              fontSize: 15,
            }}
          >
            {tag}
          </Text>
        </View>
        <View style={S.row}>
          <Head
            size={Math.min(home ? 41 : 35, width * (home ? 0.102 : 0.088))}
            style={{ flex: 1 }}
          >
            {title}
          </Head>
          <Disc icon={icon} />
        </View>
        {detail && (
          <Copy style={{ fontSize: 16, color: C.dark }}>{detail}</Copy>
        )}
      </View>
    </Touch>
  );
}
export function Section({
  title,
  action,
  link = "Se alle",
}: {
  title: string;
  action?: () => void;
  link?: string;
}) {
  return (
    <View style={[S.row, { marginBottom: 8, minHeight: 44 }]}>
      <Head size={26} style={{ flex: 1 }}>
        {title}
      </Head>
      {action && (
        <Touch onPress={action} label={link + ", " + title}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              minHeight: 44,
            }}
          >
            <Text style={S.link}>{link}</Text>
            <Icon name="chevron" size={13} />
          </View>
        </Touch>
      )}
    </View>
  );
}
export function Rail({
  items,
}: {
  items: {
    label: string;
    image: ImageSourcePropType;
    sub?: string;
    action: () => void;
  }[];
}) {
  const w = Math.min(184, Math.max(127, useWindowDimensions().width * 0.38));
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -24 }}
      contentContainerStyle={{ paddingHorizontal: 24, gap: 12 }}
    >
      {items.map(({ label, image, action, sub }) => (
        <Touch key={label} onPress={action} label={label} style={{ width: w }}>
          <View
            style={{
              height: w * (sub ? 0.84 : 0.7),
              borderRadius: 18,
              overflow: "hidden",
              justifyContent: "flex-end",
            }}
          >
            {sub ? (
              <Image
                source={image}
                style={{ width: "100%", height: "100%" }}
                resizeMode="cover"
              />
            ) : (
              <>
                <Backdrop tile source={image} />
                <Text style={{ fontSize: 16, fontWeight: "600", padding: 13 }}>
                  {label}
                </Text>
              </>
            )}
          </View>
          {sub && (
            <>
              <Text style={{ fontWeight: "600", fontSize: 16, marginTop: 9 }}>
                {label}
              </Text>
              <Copy style={{ fontSize: 14 }}>{sub}</Copy>
            </>
          )}
        </Touch>
      ))}
    </ScrollView>
  );
}
const phases = [
  [
    0,
    "Inden hjemkomsten",
    "Gør et roligt sted klar, og planlæg de første dage.",
    "firstNight",
  ],
  [
    8,
    "Tryghed i hjemmet",
    "Lad hvalpen lære hjemmet at kende i sit eget tempo.",
    "arrival",
  ],
  [
    12,
    "Ro og kontakt",
    "Øv korte stunder på tæppet, og giv plads til pauser.",
    "rest",
  ],
  [
    16,
    "På opdagelse",
    "Gå på opdagelse sammen i nye omgivelser.",
    "socialization",
  ],
  [
    26,
    "Unghundetiden",
    "Vend tilbage til de kendte øvelser, når noget bliver svært.",
    "walks",
  ],
  [
    104,
    "Videre sammen",
    "Hold fast i de gode vaner, og giv plads til nye oplevelser.",
    "socialization",
  ],
] as const;
function FirstWeek({
  name,
  day,
  read,
}: {
  name: string;
  day: number;
  read: (id: (typeof phases)[number][3]) => void;
}) {
  const tips = [
    [
      "Et rum ad gangen",
      `Lad ${name} snuse rundt i ét roligt rum. Vis, hvor vandet og sovepladsen er.`,
      "arrival",
    ],
    [
      "En velkendt rutine",
      `Kender du en vane fra det tidligere hjem? Prøv at gøre én ting på samme måde, når ${name} skal sove.`,
      "firstNight",
    ],
    [
      "Et sted at hvile",
      `Hvor falder ${name} bedst til ro? Giv plads til en pause dér efter nye indtryk.`,
      "rest",
    ],
    [
      "Lyde i hjemmet",
      `Hvad gør ${name}, når der kommer en lyd udefra? Gå sammen hen til et roligere sted, hvis lyden bliver for meget.`,
      "socialization",
    ],
    [
      "En lille tur",
      `Lad ${name} snuse ved døren. Hvis det er nok for i dag, kan I gå ind igen.`,
      "walks",
    ],
    [
      "På eget initiativ",
      `Læg et kendt tæppe frem. Giv ${name} tid til selv at opsøge det, mens du sidder i nærheden.`,
      "rest",
    ],
    [
      "Den første uge sammen",
      `Hvad er blevet lettere for ${name} siden dag ét? Gentag en god oplevelse, og gem den som et minde nedenfor.`,
      "arrival",
    ],
  ] as const;
  const [picked, pick] = useState<number | null>(null);
  const selected = picked ?? Math.min(day, tips.length);
  const [title, body, guide] = tips[selected - 1];
  return (
    <View
      style={{
        backgroundColor: C.panel,
        padding: 18,
        borderRadius: 22,
        gap: 12,
        marginBottom: 6,
      }}
    >
      <View style={[S.row, { gap: 12 }]}>
        <View style={{ flex: 1, gap: 5 }}>
          <Copy style={{ color: C.green }}>De første dage hjemme</Copy>
          <Head size={26}>
            {day === 1 ? `Velkommen hjem, ${name}` : `Første uge med ${name}`}
          </Head>
        </View>
        <JourneyMark />
      </View>
      <View style={{ flexDirection: "row", gap: 3 }}>
        {tips.map(([topic], index) => {
          const n = index + 1;
          const active = selected === n;
          return (
            <Touch
              key={topic}
              label={`Dag ${n}${n === day ? ", i dag" : ""}, ${topic}`}
              selected={active}
              onPress={() => pick(n)}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 14,
                backgroundColor: active ? C.green : C.cream,
                borderWidth: 1,
                borderColor: n === day ? C.green : "transparent",
              }}
            >
              <Text
                style={{
                  textAlign: "center",
                  fontWeight: "600",
                  color: active ? C.cream : C.dark,
                }}
              >
                {n}
              </Text>
            </Touch>
          );
        })}
      </View>
      <Text style={{ fontWeight: "600", fontSize: 17 }}>
        {day === selected ? "I dag" : `Dag ${selected}`} · {title}
      </Text>
      <Copy>{body}</Copy>
      <Touch onPress={() => read(guide)}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            minHeight: 44,
          }}
        >
          <Icon name={guideIcon(guide)} size={18} />
          <Text style={S.link}>Læs guiden</Text>
          <Icon name="arrow" size={16} />
        </View>
      </Touch>
    </View>
  );
}

export function Journey({
  home,
  daysHome,
  children,
  name,
  age,
  photo,
  days,
  count,
  plan,
  progress,
  read,
  edit,
}: {
  name: string;
  children?: React.ReactNode;
  home: boolean;
  daysHome: number | null;
  age: number | null;
  photo: string | null;
  days: number;
  count: number;
  plan: () => void;
  progress: () => void;
  read: (id: (typeof phases)[number][3]) => void;
  edit: () => void;
}) {
  const [open, expand] = useState<number | null>(null);
  const day = home && daysHome !== null ? daysHome + 1 : null;
  const settling = day !== null && day <= 7;
  const stage = age === null ? null : journeyStage(age);
  const current = !home
    ? 0
    : age === null || age < 8
      ? -1
      : phases.reduce<number>((idx, p, i) => (p[0] <= age ? i : idx), 1);
  const [revisit, setRevisit] = useState(false);
  const suggestion =
    day !== null && day <= 14
      ? `Gentag en lille rutine fra den første uge. Lad ${name} vælge tempoet, når I udforsker et nyt sted.`
      : day !== null && day >= 31 && day <= 60 && stage?.id !== "adolescent"
        ? `Vælg et mål for jeres anden måned. Kan ${name} finde ro på det kendte tæppe et nyt sted?`
        : stage?.id === "adolescent"
          ? `Hvis ${name} bliver mere optaget af lyde og dufte, så prøv en velkendt øvelse et roligere sted.`
          : stage?.body;
  const start = Math.min(
    phases.length - 3,
    Math.max(home ? 1 : 0, current - 1),
  );
  const [all, show] = useState(false);
  return (
    <>
      <Hero height={385} source={photo ? { uri: photo } : images.name}>
        <View style={S.row}>
          <Head size={39} style={{ flex: 1 }}>
            {possessive(name)} rejse
          </Head>
          <CircleButton icon="plan" label="Se træningsplan" action={plan} />
        </View>
        <View style={[S.row, { gap: 0, paddingBottom: 8 }]}>
          {[
            [age ?? "–", age === 1 ? "uge gammel" : "uger gammel"],
            day === null
              ? [days, days === 1 ? "træningsdag" : "træningsdage"]
              : [day, day === 1 ? "dag hos jer" : "dage hos jer"],
            [count, count === 1 ? "øvelse lavet" : "øvelser lavet"],
          ].map(([n, label], i) => (
            <Touch
              key={label}
              label={n + " " + label}
              style={{
                flex: 1,
                alignSelf: "stretch",
                borderLeftWidth: i ? 1 : 0,
                borderColor: "#fffce53b",
              }}
              onPress={i === 0 || (i === 1 && day !== null) ? edit : progress}
            >
              <Head size={38} style={{ textAlign: "center", color: C.green }}>
                {n}
              </Head>
              <Text style={{ textAlign: "center", fontSize: 15, marginTop: 5 }}>
                {label}
              </Text>
            </Touch>
          ))}
        </View>
      </Hero>
      {settling && <FirstWeek key={day} day={day} name={name} read={read} />}
      {home && !settling && suggestion && (
        <Touch
          style={{
            backgroundColor: C.panel,
            padding: 18,
            borderRadius: 22,
            gap: 12,
            marginBottom: 22,
          }}
          onPress={plan}
        >
          <View style={[S.row, { gap: 12 }]}>
            <View style={{ flex: 1, gap: 5 }}>
              <Copy style={{ color: C.green }}>
                {stage?.label ?? "Jeres hverdag"}
              </Copy>
              <Head size={26}>{`Næste skridt med ${name}`}</Head>
            </View>
            <JourneyMark home={false} />
          </View>
          <Copy style={{ marginVertical: 12 }}>{suggestion}</Copy>
          <Text style={S.link}>Se træningsplanen →</Text>
        </Touch>
      )}
      {day !== null && day > 7 && (
        <>
          <Touch
            expanded={revisit}
            style={{ minHeight: 46, justifyContent: "center" }}
            onPress={() => setRevisit(!revisit)}
          >
            <Text style={[S.link, { paddingBottom: 18, paddingTop: 6 }]}>
              {revisit
                ? "Skjul den første uge"
                : "Gense rådene fra den første uge"}
            </Text>
          </Touch>
          {revisit && <FirstWeek day={day} name={name} read={read} />}
        </>
      )}
      {home && day === null && (
        <Touch onPress={edit}>
          <Text style={[S.link, { paddingVertical: 16 }]}>
            Tilføj hjemkomstdato →
          </Text>
        </Touch>
      )}
      <View style={{ marginBottom: 22 }}>{children}</View>
      <View style={{ borderTopWidth: 1, borderColor: C.line, paddingTop: 14 }}>
        <Section
          title={home ? "Udvikling efter alder" : "Hvalpetiden"}
          link="Se plan"
          action={plan}
        />
        <Copy>
          {home
            ? "Aldrene er vejledende. Følg " + possessive(name) + " tempo."
            : "I venter på hjemkomsten."}
        </Copy>
        {age === null && (
          <Touch onPress={edit}>
            <Copy style={{ color: C.green }}>
              Tilføj en alder for at se, hvor I er på rejsen →
            </Copy>
          </Touch>
        )}
        {phases.map(([week, title, body, id], i) => {
          if (!all && (i < start || i >= start + 3)) return null;
          const active = current === i,
            expanded = open === i;
          return (
            <View key={title}>
              {i !== (all ? phases.length - 1 : start + 2) && (
                <View
                  style={{
                    position: "absolute",
                    left: 13,
                    top: 36,
                    bottom: -36,
                    borderLeftWidth: 1,
                    borderColor: "#819184",
                    borderStyle: "dashed",
                  }}
                />
              )}
              <Touch
                onPress={() => expand(expanded ? null : i)}
                label={title + (active ? ", nu" : "")}
              >
                <View style={[S.row, { minHeight: 74, gap: 17 }]}>
                  <View
                    style={[
                      styles.center,
                      {
                        width: 27,
                        height: 27,
                        borderRadius: 14,
                        backgroundColor: C.cream,
                        borderWidth: 1,
                        borderColor: active ? C.green : C.muted,
                      },
                    ]}
                  >
                    {active ? (
                      <View
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: 7,
                          backgroundColor: C.green,
                        }}
                      />
                    ) : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Copy
                      style={{
                        fontSize: 13,
                        color: active ? C.green : C.muted,
                      }}
                    >
                      {week ? "Fra ca. " + week + " uger" : "Forberedelse"}
                      {active ? " · I er her" : ""}
                    </Copy>
                    <Text style={{ fontSize: 18, fontWeight: "600" }}>
                      {title}
                    </Text>
                  </View>
                  {active && (
                    <Disc icon={expanded ? "close" : "arrow"} size={42} />
                  )}
                </View>
              </Touch>
              {expanded && (
                <View style={{ paddingLeft: 44, paddingBottom: 12 }}>
                  <Copy>{body}</Copy>
                  <Touch onPress={() => read(id)}>
                    <Text style={[S.link, { paddingVertical: 14 }]}>
                      Læs guiden →
                    </Text>
                  </Touch>
                </View>
              )}
            </View>
          );
        })}
        <Touch onPress={() => show(!all)}>
          <Text style={[S.link, { paddingVertical: 16 }]}>
            {all ? "Vis færre faser" : "Se hele rejsen"}
          </Text>
        </Touch>
      </View>
    </>
  );
}
const nav = ["Hjem", "Udforsk", "Chat", "Rejse", "Fremskridt"] as const;
export type Destination = (typeof nav)[number];
export function BottomNav({
  active,
  go,
}: {
  active: Destination | "Profil";
  go: (dest: Destination) => void;
}) {
  const { bottom } = useSafeAreaInsets();
  const { fontScale, width } = useWindowDimensions();
  const [longest, measure] = useState(0);
  const large = wrapNavigation(width, fontScale, longest);
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        paddingBottom: Math.max(bottom, 10),
        paddingTop: 5,
        borderTopWidth: 1,
        borderColor: C.line,
        backgroundColor: C.cream,
      }}
    >
      {nav.map((tab, i) => {
        const chosen = active === tab,
          color = chosen ? C.green : C.muted;
        return (
          <Touch
            key={tab}
            role="tab"
            selected={active === tab}
            onPress={() => go(tab)}
            label={tab}
            style={
              large
                ? {
                    width: i < 3 ? "33.33%" : "50%",
                    minHeight: 48,
                    justifyContent: "center",
                    backgroundColor: chosen ? C.green : C.cream,
                    borderRadius: 16,
                  }
                : { flex: 1 }
            }
          >
            <View style={{ alignItems: "center", gap: 3 }}>
              {!large && (
                <View
                  style={[
                    styles.center,
                    {
                      width: 43,
                      height: 43,
                      borderRadius: 22,
                      backgroundColor: chosen ? C.green : "transparent",
                    },
                  ]}
                >
                  <Icon
                    name={["home", "explore", "chat", "journey", "progress"][i]}
                    size={23}
                    color={chosen ? C.cream : color}
                  />
                </View>
              )}
              <Text
                onLayout={
                  tab === "Fremskridt"
                    ? (event) =>
                        measure(Math.ceil(event.nativeEvent.layout.width))
                    : undefined
                }
                style={{
                  fontSize: 11,
                  textAlign: "center",
                  color: large && chosen ? C.cream : color,
                  fontWeight: "600",
                }}
              >
                {tab}
              </Text>
            </View>
          </Touch>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
});
