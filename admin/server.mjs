import { exerciseText } from "../src/features/astal/knowledge.ts";
import http from "node:http";
import fs from "node:fs";
import { valid, builtin, slugOK } from "../src/features/kb/library.ts";
const secret = fs.readFileSync("reviews/kb/editor.key", "utf8").trim();
const origin = "http://127.0.0.1:4381";
const {
  EXPO_PUBLIC_SUPABASE_URL: url,
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: apikey,
} = process.env;
if (
  !/^[a-f0-9]{64}$/.test(secret) ||
  url !== "https://paukrcvhzimffrfylvdm.supabase.co" ||
  !apikey
)
  throw Error("Kontrollér projekt og nøgle");
http
  .createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (req.headers.host !== "127.0.0.1:4381") return res.writeHead(403).end();
    if (req.method === "GET" && ["/", "/panel.js"].includes(req.url)) {
      const js = req.url !== "/";
      return res
        .writeHead(200, {
          "Content-Type":
            (js ? "text/javascript" : "text/html") + ";charset=utf-8",
        })
        .end(fs.readFileSync(js ? "admin/panel.js" : "admin/index.html"));
    }
    if (
      req.method !== "POST" ||
      req.url != "/api" ||
      req.headers.origin !== origin ||
      req.headers["x-asta"] !== "editor" ||
      req.headers["content-type"] !== "application/json"
    )
      return res.writeHead(403).end();
    try {
      let raw = "";
      req.setEncoding("utf8");
      for await (const part of req) {
        raw += part;
        if (raw.length > 60000) throw Error("For stor tekst");
      }
      const entry = JSON.parse(raw);
      if (entry) {
        if (
          !slugOK(entry.slug) ||
          !valid(entry.doc) ||
          !["draft", "live", "archived"].includes(entry.state)
        )
          throw Error(
            "Kontrollér ID og alle felter. Angiv hele trin og en gyldig varighed.",
          );
        if (builtin(entry.slug) && entry.state === "archived")
          throw Error(
            "Grundindholdet bruges i den faste plan. Gem en ny version i stedet.",
          );
        if (
          builtin(entry.slug) &&
          entry.doc.kind === "exercise" &&
          entry.doc.steps.length !== exerciseText[entry.slug].steps.length
        )
          throw Error(
            "Bevar antallet af trin i grundøvelser for at beskytte gemte forsøg. Opret en ny øvelse for et andet antal.",
          );
        if (entry.slug === "settle")
          throw Error("Den sammenhængende tæppeøvelse er beskyttet.");
      }
      const r = await fetch(url + "/rest/v1/rpc/asta_edit", {
        method: "POST",
        headers: { apikey, "Content-Type": "application/json" },
        body: JSON.stringify({ secret, entry }),
        signal: AbortSignal.timeout(20000),
      });
      const result = await r.json();
      if (!r.ok)
        throw Error(
          result.code === "P0001"
            ? result.message
            : "Adgang afvist eller ugyldige data",
        );
      res
        .writeHead(200, { "Content-Type": "application/json" })
        .end(JSON.stringify(result));
    } catch (e) {
      res.writeHead(400).end(e.message);
    }
  })
  .listen(4381, "127.0.0.1", () => console.log(origin));
