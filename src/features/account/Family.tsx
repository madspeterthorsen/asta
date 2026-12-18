import React, { useState } from "react";
import { View } from "react-native";
import { Field, Chip, box, wrap, Journal, eventLine } from "../astal/Journal";
import { validEvent, newest, initial, type EventItem } from "../astal/model";
import { C, Head, S, Copy, Touch } from "../astal/ui";
import { AppText as Text } from "../astal/Typography";
import type { Account } from "./supabase";
type Dog = { id: string; name: string; owner: boolean };
type Listing = {
  dogs: Dog[];
  people: { id: string; name: string; accepted: boolean; expired: boolean }[];
};
export function Family({ account }: { account: Account }) {
  const [list, show] = useState<Listing>(),
    [dog, pick] = useState<Dog>(),
    [name, edit] = useState(""),
    [code, enter] = useState(""),
    [invite, set] = useState(""),
    [issue, fail] = useState(""),
    [busy, wait] = useState(false),
    [pending, keep] = useState<{ dog: Dog; event: EventItem }>(),
    [events, put] = useState<EventItem[]>([]);
  const rpc = account.family;
  if (!rpc) return null;
  const ownDog = list?.dogs.find((d) => d.owner);
  const latest = newest(events);
  const meal = latest.find((event) => event.kind === "food");
  const outing = latest.find((event) => event.kind === "toilet");
  const summary = [meal, outing]
    .filter((event): event is EventItem => !!event)
    .map((event) => eventLine(event) + (event.by ? " · " + event.by : ""))
    .join("\n");
  async function saveEntry(target: Dog, event: EventItem) {
    if (busy) return false;
    // Reuse the original entry key if the server saved it but the reply was lost.
    const saved = await action("add", { dog: target.id, event });
    keep(saved ? undefined : { dog: target, event });
    return saved;
  }
  async function action(op: string, args: Record<string, unknown> = {}) {
    if (!rpc || busy) return false;
    wait(true);
    fail("");
    try {
      const result = await rpc(op, args);
      if (op === "read" || op === "add") {
        if (!Array.isArray(result) || !result.every(validEvent)) throw Error();
        put(result);
        if (op === "read") pick(list?.dogs.find((d) => d.id === args.dog));
        return true;
      }
      if (op === "join") enter("");
      if (op === "invite") {
        set(String(result));
        edit("");
      }
      if (op === "remove") set("");
      const all = (op === "list" ? result : await rpc("list", {})) as Listing;
      if (!Array.isArray(all?.dogs) || !Array.isArray(all.people))
        throw Error();
      show(all);
      if (dog && !all.dogs.some((x) => x.id === dog.id)) {
        pick(undefined);
        put([]);
      }
      return true;
    } catch {
      if (op === "read") {
        pick(undefined);
        put([]);
      }
      if (op === "add") return false;
      fail(
        op === "join"
          ? "Tjek koden. Den gælder én gang i 24 timer."
          : "Adgang kunne ikke bekræftes. Tjek net og prøv igen.",
      );
      return false;
    } finally {
      wait(false);
    }
  }
  return (
    <View style={box}>
      <Touch
        onPress={() => {
          if (busy || pending) return;
          if (list) {
            show(undefined);
            pick(undefined);
            put([]);
            set("");
            fail("");
          } else void action("list");
        }}
      >
        <View style={S.row}>
          <Head size={23}>Familie</Head>
          <Text style={S.link}>
            {pending ? "Afventer" : busy ? "Henter…" : list ? "Luk" : "Åbn"}
          </Text>
        </View>
      </Touch>
      <Copy>
        Del en særskilt dagbog. Kun hundens navn og de indlæg, I selv tilføjer
        her, er fælles. Kræver net.
      </Copy>
      {!!issue && <Text style={{ color: C.error }}>{issue}</Text>}
      {pending && (
        <View style={{ gap: 8 }}>
          <Head size={19}>Ikke bekræftet · {pending.dog.name}</Head>
          <Text selectable style={S.label}>
            {eventLine(pending.event)}
          </Text>
          <Copy>
            Indlægget kan allerede være gemt. Prøv igen, når du har net. Vi
            sender samme indlæg, så det ikke tæller dobbelt. Kladden forsvinder,
            når du forlader denne skærm.
          </Copy>
          <View style={wrap}>
            <Chip
              label={busy ? "Sender…" : "Prøv igen"}
              press={() => void saveEntry(pending.dog, pending.event)}
            />
            <Chip
              label="Glem lokal kladde"
              press={() => {
                if (!busy) keep(undefined);
              }}
            />
          </View>
        </View>
      )}
      {list && !pending && (
        <>
          <View style={wrap}>
            {list.dogs.map((d) => (
              <Chip
                key={d.id}
                active={dog?.id === d.id}
                label={d.name + (d.owner ? " · din hund" : " · delt")}
                press={() => void action("read", { dog: d.id })}
              />
            ))}
          </View>
          {dog && (
            <View key={dog.id}>
              <Head size={19}>Senest for {dog.name}</Head>
              <Text selectable style={S.label}>
                {summary || "Ingen måltider eller ture i de hentede indlæg."}
              </Text>
              {!!summary && (
                <Copy>
                  Tryk længe for at kopiere og sende det viste til en passer
                  uden at give adgang til dagbogen.
                </Copy>
              )}
              <Chip
                label="Hent seneste indlæg"
                press={() => void action("read", { dog: dog.id })}
              />
              <Journal
                data={{ ...initial(), events }}
                shared
                add={(event) => saveEntry(dog, event)}
              />
            </View>
          )}
          {ownDog && (
            <>
              <Head size={19}>Giv adgang · {ownDog.name}</Head>
              <Copy>
                Send koden privat. Den første, der bruger den på sin egen konto,
                kan læse alle fælles indlæg og tilføje nye. Koden udløber efter
                24 timer. Adgangen gælder, indtil du fjerner den her.
              </Copy>
              <Field
                label="Passerens navn"
                value={name}
                onChange={edit}
                max={32}
              />
              {!!name.trim() && (
                <Chip
                  label="Opret engangskode"
                  press={() => void action("invite", { name })}
                />
              )}
              {!!invite && (
                <Text selectable style={S.link}>
                  Gyldig i 24 timer · Tryk længe for at kopiere{"\n"}
                  {invite}
                </Text>
              )}
              {list.people.map((p) => (
                <View key={p.id} style={S.row}>
                  <Text style={[S.label, { flex: 1 }]}>
                    {p.name} ·{" "}
                    {p.accepted
                      ? "Medlem"
                      : p.expired
                        ? "Udløbet"
                        : "Inviteret"}
                  </Text>
                  <Chip
                    label="Fjern adgang"
                    press={() => void action("remove", { id: p.id })}
                  />
                </View>
              ))}
            </>
          )}
          <Field label="Indsæt invitationskode" value={code} onChange={enter} />
          {!!code.trim() && (
            <Chip
              label="Deltag i dagbog"
              press={() => void action("join", { code: code.trim() })}
            />
          )}
        </>
      )}
    </View>
  );
}
