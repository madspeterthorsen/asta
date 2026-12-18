const http = require("node:http");
const path = require("node:path");
const { spawn } = require("node:child_process");
const serve = require("serve-static")(path.resolve(__dirname, "../dist-beta"), {
  cacheControl: false,
});
const url = "http://127.0.0.1:8087";
const app = http.createServer((req, res) => {
  if (req.headers.host !== "127.0.0.1:8087") {
    res.writeHead(403).end();
    return;
  }
  res.setHeader("Cache-Control", "no-store");
  serve(req, res, () => res.writeHead(404).end());
});
app.on("error", (err) => {
  console.error(err.code === "EADDRINUSE" ? "Port 8087 er optaget. Luk en tidligere testversion og prøv igen." : "Kunne ikke starte den lokale testserver: " + err.code);
  process.exitCode = 1;
});
app.listen(8087, "127.0.0.1", () => {
  const chat = spawn(
    process.execPath,
    [
      "--env-file-if-exists=.env.local",
      "--env-file-if-exists=server/.env.local",
      "--import",
      "tsx",
      "server/local.ts",
    ],
    { stdio: "inherit" },
  );
  process.on("exit", () => chat.kill());
  chat.on("exit", () =>
    console.log("Chatserveren er stoppet. De indbyggede svar virker stadig."),
  );
  console.log("Asta · " + url + " · Lad vinduet stå åbent under testen.");
  spawn("open", [url]);
});
