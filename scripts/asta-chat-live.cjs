const { createHandler } = require("../server/answer.ts");
const {
  initial,
  blankProfile,
  recordTraining,
  today,
} = require("../src/features/astal/model.ts");
const {
  createPayload,
  readReply,
} = require("../src/features/chat/transport.ts");
async function run() {
  const date = today(),
    p = {
      ...blankProfile(date),
      experience: "Min første hund",
      name: "Luna",
      home: true,
      estimatedMonths: 4,
      gender: "Hun",
      topics: ["Alene hjemme"],
    };
  const dog = recordTraining(
    recordTraining(initial(p, date), "alone", "hard", date),
    "alone",
    "hard",
    date,
  );
  const body = createPayload(
    {
      date,
      question:
        "Hvordan gik vores sidste to forsøg med alene hjemme, og hvad skal vi gøre nu?",
      history: [],
    },
    true,
    dog,
    0,
  );
  const api = createHandler({
    local: true,
    timeout: 30000,
    key: process.env.OPENAI_API_KEY,
    model: process.env.OPENAI_MODEL,
    library: true,
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
    publishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    send: async (url, init) => {
      const name = new URL(url).hostname;
      try {
        const r = await fetch(url, init);
        console.log(name, r.status);
        if (name === "api.openai.com")
          void r
            .clone()
            .text()
            .then((text) => {
              for (const line of text.split("\n"))
                if (line.startsWith("data: {")) {
                  const event = JSON.parse(line.slice(5));
                  if (
                    [
                      "response.failed",
                      "response.incomplete",
                      "response.completed",
                      "error",
                    ].includes(event.type)
                  )
                    console.log(
                      event.type,
                      event.response?.error?.code,
                      event.code,
                      event.response?.incomplete_details?.reason,
                    );
                }
            })
            .catch(() => {});
        if (!r.ok)
          console.log(
            (
              await r
                .clone()
                .json()
                .catch(() => ({}))
            ).error?.code,
          );
        return r;
      } catch (e) {
        console.log(name, e.cause?.code || e.name);
        throw e;
      }
    },
  });
  const res = await api(
    new Request("http://127.0.0.1:8787/chat", {
      method: "POST",
      headers: {
        host: "127.0.0.1:8787",
        origin: "http://localhost:8081",
        "content-type": "application/json",
      },
      body: JSON.stringify(body),
    }),
  );
  if (!res.ok) throw Error("HTTP " + res.status);
  console.log(await readReply(res, () => {}));
}
run().catch((e) => {
  console.error(
    /^HTTP \d+$/.test(e.message) ? e.message : "Ufuldstændigt svar",
  );
  process.exitCode = 1;
});
