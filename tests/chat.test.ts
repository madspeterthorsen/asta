import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  blankProfile,
  recordTraining,
  trainingStatus,
  today,
} from "../src/features/astal/model";
import {
  advise,
  profileLine,
  greeting,
  validFocus,
} from "../src/features/chat/advisor";
import { createPayload, readReply } from "../src/features/chat/transport";
import { createHandler } from "../server/answer";
const date = "2026-12-16";
const dog = initial(
  {
    ...blankProfile(date),
    name: "Luna",
    birth: "2026-10-07",
    arrival: "2026-11-29",
    owner: "Ejerens navn",
    weight: "6.2",
    experience: "ikke til modellen",
    gender: "Hun",
    topics: ["Alene hjemme"],
  },
  date,
);
const one = recordTraining(dog, "alone", "hard", date);
const hard = recordTraining(one, "alone", "hard", date);
test("Før første besked har chatten alder, hjemkomst og reelle vurderinger", () => {
  assert.match(profileLine(dog, date), /Luna.*10 uger.*17 dage hjemme/);
  assert.match(profileLine(dog, "2026-12-23"), /11 uger.*24 dage/);
  assert.doesNotMatch(greeting(dog).body, /sidst|svært/);
  assert.match(greeting(hard).body, /sidste to gange/);
  assert.equal(greeting(hard).focus?.topic, "alone");
  const next = recordTraining(hard, "alone", "okay", date);
  assert.doesNotMatch(greeting(next).body, /svært/);
  assert.equal(trainingStatus(next, "alone").gentle, false);
});
test("Fritekst om alene hjemme bruger den rigtige guide og ændrer ikke træningen", () => {
  const a = advise(hard, date, "Hun piver stadig, når jeg går.");
  assert.equal(a.article, "alone");
  assert.equal(a.exercise, "alone");
  assert.match(a.text, /Luna/);
  assert.match(a.text, /tæppet/);
  assert.equal(
    advise(hard, date, "Det går bedre nu", a.focus).kind,
    "progress",
  );
  assert.equal(hard.completed.length, 2);
  assert.equal(trainingStatus(hard, "alone").gentle, true);
});
test("Ny hund, intet træningsspor og før hjemkomst", () => {
  const before = initial(
    {
      ...dog.profile,
      name: "Oskar",
      gender: "Han",
      arrival: "",
      home: false,
      expectedArrival: "2026-12-26",
    },
    date,
  );
  assert.match(greeting(before).body, /Oskar/);
  assert.equal(
    advise(before, date, "Hun piver, når jeg går").exercise,
    undefined,
  );
  assert.equal(
    advise(before, date, greeting(before).prompts[0]).article,
    "firstNight",
  );
  assert.equal(
    advise(before, date, greeting(before).prompts[1]).article,
    "arrival",
  );
  assert.equal(
    advise(before, date, "Hvad skal vi øve i dag?").article,
    "firstNight",
  );
  assert.doesNotMatch(JSON.stringify(greeting(before)), /Luna/);
});
test("Korte og uklare spørgsmål afklares. Et nyt emne vinder over den gamle øvelse", () => {
  assert.equal(advise(dog, date, "Hun gør det stadig.").kind, "clarify");
  assert.equal(
    advise(hard, date, "Hun gør det stadig.", { topic: "alone" }).kind,
    "clarify",
  );
  assert.equal(
    advise(hard, date, "Min hvalp bider i mit bukseben", { topic: "alone" })
      .article,
    "biting",
  );
  assert.equal(
    advise(hard, date, "Hun tisser indenfor", { topic: "alone" }).article,
    "toilet",
  );
  assert.equal(
    advise(hard, date, "Hun trækker når vi går tur").exercise,
    "leash",
  );
  assert.equal(
    advise(dog, date, "Hvad kan jeg gøre lige nu?", { topic: "feeding" })
      .article,
    "feeding",
  );
  assert.match(
    advise(dog, date, "Vis mig det trin", { topic: "alone", step: 1 }).text,
    /Rejs dig/,
  );
  assert.equal(
    advise(dog, date, "hvad er hovedstaden i frankrig?", { topic: "alone" })
      .kind,
    "clarify",
  );
});
test("Registrerede, udskudte og uprøvede øvelser er tre forskellige ting", () => {
  const d = { ...one, postponed: ["toilet" as const] };
  assert.equal(advise(d, date, "Hvad skal vi øve i dag?").exercise, "name");
  assert.match(advise(d, date, "Hvad har vi øvet?").text, /Start i det små/);
  assert.doesNotMatch(
    advise(d, date, "Hvad har vi ikke prøvet?").text,
    /Start i det små/,
  );
  assert.equal(advise(d, date, "Hvor gammel er hun?").kind, "profile");
});
test("Ved mulige faresignaler sker der intet modelkald og der vises intet træningskort", () => {
  for (const q of [
    "Han kan ikke trække vejret",
    "Hun har spist chokolade",
    "opkast efter mad",
    "Hun har blod i sin afføring",
    "Må hun få Panodil?",
    "Han bløder efter en gåtur",
    "kan ikke tisse",
    "Hun har slugt en sok",
    "Hun ryster og er sløv",
  ]) {
    const a = advise(dog, date, q, { topic: "alone" });
    assert.equal(a.kind, "health", q);
    assert.match(a.text, /dyrlæge/);
    assert.equal(a.exercise, undefined);
    assert.equal(a.article, undefined);
  }
});
test("Kontekst tjekkes mod kataloget, inklusive trin og farlige objektnøgler", () => {
  for (const x of [
    { topic: "__proto__" },
    { topic: "constructor" },
    { topic: "alone", step: 4 },
    { topic: "name", step: -1 },
    { topic: "firstNight", step: 0 },
    null,
  ])
    assert(!validFocus(x));
  assert(validFocus({ topic: "name", step: 3 }));
});
const input = { date: today(), question: "Hun piver når jeg går", history: [] };
const req = (body: unknown, auth = true) =>
  new Request("https://asta.example/chat", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(auth ? { authorization: "Bearer test-session" } : {}),
    },
    body: JSON.stringify(body),
  });
const cfg = {
  key: "test-only",
  supabaseUrl: "https://project.supabase.co",
  publishableKey: "test-public",
};
const payload = createPayload(input, false, hard, 3);
const event = (type: string, delta?: string) =>
  "data: " + JSON.stringify({ type, delta }) + "\n\n";
const modelResponse = () => {
  const bytes = new TextEncoder().encode(
    event("response.created") +
      event("response.output_text.delta", "Sæt dig ") +
      event("response.output_text.delta", "hos Luna.") +
      event("response.completed"),
  );
  return new Response(
    new ReadableStream({
      start(c) {
        for (let i = 0; i < bytes.length; i += 3)
          c.enqueue(bytes.slice(i, i + 3));
        c.close();
      },
    }),
  );
};
test("Gæsteprofilen indeholder ikke ejer, vægt eller mail. Cloud modtager kun revision og beskedkontekst", () => {
  const guest = createPayload(input, true, dog, 0);
  assert.doesNotMatch(
    JSON.stringify(guest),
    /Ejerens navn|ikke til modellen|weight|email|diary/,
  );
  assert.doesNotMatch(
    JSON.stringify(payload),
    /birth|Luna|profile|completed|dogId|owner/,
  );
});
test("Den autentificerede server bruger RLS, ét modelkald, korte uddrag og dansk streaming", async () => {
  const log: string[] = [];
  const api = createHandler({
    ...cfg,
    send: async (url, init) => {
      const path = String(url);
      log.push(path);
      if (path.includes("supabase.co")) {
        assert.equal(
          new Headers(init?.headers).get("authorization"),
          "Bearer test-session",
        );
        return Response.json(
          path.includes("rpc/") ? true : [{ revision: 3, data: hard }],
        );
      }
      assert.equal(path, "https://api.openai.com/v1/responses");
      const post = JSON.parse(String(init?.body));
      assert.equal(post.store, false);
      assert.equal(post.stream, true);
      const evidence = JSON.parse(post.input);
      assert.equal(evidence.øvelse.trin.length, 1);
      assert.equal(evidence.øvelse.forsøg, 2);
      assert.equal(evidence.hvalp.navn, "Luna");
      assert.equal(evidence.guide.titel, "Tryghed før tid alene");
      assert.doesNotMatch(
        post.input,
        /Ejerens navn|ikke til modellen|6\.2|test-session|2026-10-07|2026-11-29/,
      );
      return modelResponse();
    },
  });
  const res = await api(req(payload));
  assert.equal(res.status, 200);
  const chunks: string[] = [];
  assert.equal(
    await readReply(res, (s) => chunks.push(s)),
    "Sæt dig hos Luna.",
  );
  assert.deepEqual(chunks, ["Sæt dig ", "Sæt dig hos Luna."]);
  assert.equal(log.length, 3);
});
test("Uden konto, manipuleret profil, forældet version og opbrugt kvote afvises inden OpenAI", async () => {
  const api = createHandler({
    ...cfg,
    send: async (url) => {
      assert.match(String(url), /supabase/);
      return Response.json(
        String(url).includes("rpc/") ? false : [{ data: dog, revision: 3 }],
      );
    },
  });
  assert.equal((await api(req(payload, false))).status, 401);
  assert.equal((await api(req({ ...payload, dogId: "anden" }))).status, 401);
  assert.equal((await api(req({ ...payload, revision: 1 }))).status, 409);
  assert.equal(
    (await api(req({ ...payload, question: "x".repeat(601) }))).status,
    400,
  );
  assert.equal(
    (await api(req({ ...payload, focus: { topic: "unknown" } }))).status,
    400,
  );
  assert.equal((await api(req(payload))).status, 429);
});
test("Lokal afprøvning accepterer kun loopback og Expo-web, og intet helbredsspørgsmål sendes videre", async () => {
  let count = 0;
  const api = createHandler({
    key: "local-test",
    local: true,
    send: async () => {
      count++;
      return modelResponse();
    },
  });
  const local = (origin: string, question = input.question) =>
    new Request("http://127.0.0.1:8787/chat", {
      method: "POST",
      headers: {
        host: "127.0.0.1:8787",
        "content-type": "application/json",
        origin,
      },
      body: JSON.stringify(
        createPayload({ ...input, question }, true, hard, 0),
      ),
    });
  assert.equal((await api(local("https://other.example"))).status, 403);
  assert.equal(
    (await api(local("http://localhost:8081", "Chokolade?"))).status,
    422,
  );
  assert.equal(count, 0);
  const res = await api(local("http://localhost:8081"));
  assert.equal(res.status, 200);
  assert.equal(await readReply(res, () => {}), "Sæt dig hos Luna.");
  assert.equal(count, 1);
});
test("Afbrydelse, afbrudt svar og manglende servernøgle giver aldrig en falsk succes", async () => {
  await assert.rejects(readReply(new Response('{"delta":"halv"}\n'), () => {}));
  await assert.rejects(
    readReply(new Response('{"error":"ingen nøgle"}\n'), () => {}),
  );
  assert.equal((await createHandler({})(req(payload))).status, 503);
  const api = createHandler({
    ...cfg,
    send: async (url) =>
      String(url).includes("openai")
        ? new Response(
            event("response.output_text.delta", "kun begyndelsen") +
              event("response.incomplete"),
          )
        : Response.json(
            String(url).includes("rpc/") ? true : [{ data: hard, revision: 3 }],
          ),
  });
  await assert.rejects(readReply(await api(req(payload)), () => {}));
});

test("Et opfølgende spørgsmål husker, at hunden piver, men emneskift rydder den oplysning", () => {
  const a = advise(hard, date, "Hun piver hver gang jeg går ud", {
    topic: "alone",
  });
  assert.equal(a.focus?.whiningOnDeparture, true);
  const next = advise(hard, date, "Hun gør det stadig.", a.focus);
  assert.equal(next.article, "alone");
  assert.match(next.text, /pause/);
  const other = advise(hard, date, "Hun bider i bukserne", next.focus);
  assert.equal(other.focus?.whiningOnDeparture, undefined);
  assert.equal(
    advise(hard, date, "Hun gør det stadig.", other.focus).kind,
    "clarify",
  );
});
test("Afklar tvetydighed ved almindelige hverdagsspørgsmål, og giv forrang til akut hjælp", () => {
  assert.equal(
    advise(dog, date, "Hun vil ikke tisse udenfor").article,
    "toilet",
  );
  assert.equal(advise(dog, date, "Hun kan ikke få luft").kind, "health");
  assert.equal(
    advise(dog, date, "Hvad kan vi øve på gåturen?").article,
    "walks",
  );
});

test("RAG henter udgivet indhold uden persondata og bruger det i ét modelsvar", async () => {
  const question = "Hvad gør vi ved en postkasse?";
  const body = createPayload({ ...input, question }, false, hard, 3);
  let sent = false;
  const handler = createHandler({
    ...cfg,
    library: true,
    send: async (url, init) => {
      const path = String(url);
      if (path.endsWith("/asta_library")) {
        assert.equal(new Headers(init?.headers).get("authorization"), null);
        return Response.json([
          {
            slug: "postkasse",
            version: 2,
            state: "live",
            doc: {
              kind: "guide",
              title: "Postkasse",
              intro: "En tur",
              sections: [["Postkasse", "Lad Asta kigge i ro."]],
            },
          },
        ]);
      }
      if (path.includes("supabase.co"))
        return Response.json(
          path.includes("rpc/") ? true : [{ revision: 3, data: hard }],
        );
      const ev = JSON.parse(JSON.parse(String(init?.body)).input);
      assert.equal(ev.vidensbase[0].tekst, "Lad Luna kigge i ro.");
      assert.equal(ev.vidensbase[0].version, 2);
      sent = true;
      return modelResponse();
    },
  });
  const res = await handler(req(body));
  await res.text();
  assert.ok(sent);
});

test("Ejerens navn besvares lokalt fra den aktive profil uden at gætte", () => {
  for (const owner of ["Ida", "Jonas", ""]) {
    const d = { ...dog, profile: { ...dog.profile, owner } };
    const answer = advise(d, date, "Hvad hedder jeg?");
    assert.equal(answer.kind, "profile");
    assert.ok(answer.text.includes(owner || "ikke angivet"));
    assert.doesNotMatch(answer.text, /Ejerens navn/);
  }
});

test("To sessioner får kun egen erfaring og egne vurderinger i modelkaldet", async () => {
  for (const [experience, name, score] of [
    ["Min første hund", "Luna", "okay"],
    ["Jeg har haft hund før", "Milo", "easy"],
  ] as const) {
    const d = recordTraining(
      { ...hard, profile: { ...hard.profile, name, experience } },
      "alone",
      score,
      date,
    );
    let checked = false;
    const api = createHandler({
      ...cfg,
      send: async (url, init) => {
        if (String(url).includes("supabase.co"))
          return Response.json(
            String(url).includes("rpc/") ? true : [{ revision: 3, data: d }],
          );
        const raw = JSON.parse(String(init?.body)).input;
        const ctx = JSON.parse(raw);
        assert.equal(ctx.ejerErfaring, experience);
        assert.equal(ctx.hvalp.navn, name);
        assert.deepEqual(ctx.øvelse.senesteVurderinger, [
          "Svært",
          "Svært",
          score === "easy" ? "Let" : "Okay",
        ]);
        assert.doesNotMatch(raw, /Ejerens navn|test-session/);
        checked = true;
        return modelResponse();
      },
    });
    const result = await api(req(payload));
    assert.equal(result.status, 200);
    await readReply(result, () => {});
    assert.ok(checked);
  }
});

test("Tom API-saldo efter HTTP 200 vises som kreditfejl", async () => {
  const api = createHandler({
    ...cfg,
    send: async (url) => {
      if (String(url).includes("supabase.co"))
        return Response.json(String(url).includes("rpc/") ? true : [{ revision: 3, data: hard }]);
      return new Response('data: {"type":"error"}\n\ndata: {"type":"response.failed","response":{"error":{"code":"credit_balance_exhausted"}}}\n\n');
    },
  });
  const result = await api(req(payload));
  await assert.rejects(readReply(result, () => {}), /chat-credits/);
});
