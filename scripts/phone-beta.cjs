const http = require("node:http"),
  fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path"),
  { spawn } = require("node:child_process"),
  { randomBytes } = require("node:crypto");
const { toQR } = require("toqr"),
  { PNG } = require("pngjs");
const ip = os
  .networkInterfaces()
  .en0?.find(
    (i) =>
      i.family === "IPv4" &&
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address),
  )?.address;
if (!ip)
  throw Error("Forbind Mac og telefon til samme private wifi eller hotspot.");
const host = ip + ":8096",
  origin = "http://" + host,
  token = randomBytes(18).toString("base64url"),
  route = "/t/" + token;
const serve = require("serve-static")(path.resolve("dist-phone"), {
  cacheControl: false,
  dotfiles: "deny",
});
const native = process.argv.includes("--testflight");
const folder = path.resolve("../Asta-RAG"),
  qrFile = path.join(folder, native ? "Asta-parring.png" : "Asta-telefon.png");
fs.mkdirSync(folder, { recursive: true });
const matrix = toQR(
    native ? "asta://chat-test/" + ip + "/" + token : origin + route,
    0,
  ),
  n = Math.sqrt(matrix.length),
  scale = 18,
  size = (n + 8) * scale;
const png = new PNG({ width: size, height: size });
for (let y = 0; y < size; y++)
  for (let x = 0; x < size; x++) {
    const i = Math.floor(x / scale) - 4,
      j = Math.floor(y / scale) - 4;
    const black = i >= 0 && j >= 0 && i < n && j < n && matrix[j * n + i];
    png.data.writeUInt32BE(black ? 0x10231bff : 0xffffffff, 4 * (x + y * size));
  }
let chat,
  uses = 0;
const server = http.createServer((req, res) => {
  const fail = (code) => {
    res
      .writeHead(code, { "Content-Type": "text/plain; charset=utf-8" })
      .end("Scan den aktuelle QR-kode på din Mac.");
  };
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  if (req.headers.host !== host) return fail(403);
  if (
    native &&
    (req.url !== "/chat" ||
      req.headers["x-asta-test"] !== token ||
      req.headers.origin)
  )
    return fail(403);
  if (req.method === "GET" && req.url === route) {
    res
      .writeHead(303, {
        "Set-Cookie":
          "astaPhone=" +
          token +
          "; HttpOnly; SameSite=Lax; Path=/; Max-Age=14400",
        Location: "/",
      })
      .end();
    return;
  }
  if (
    !native &&
    !req.headers.cookie?.split(/; */).includes("astaPhone=" + token)
  )
    return fail(403);
  if (req.url === "/chat") {
    if (
      req.method !== "POST" ||
      (!native && req.headers.origin !== origin) ||
      !req.headers["content-type"]?.startsWith("application/json")
    )
      return fail(403);
    if (++uses > 100) return fail(429);
    const upstream = http.request(
      {
        hostname: "127.0.0.1",
        port: 8787,
        path: "/chat",
        method: "POST",
        headers: { "content-type": "application/json" },
      },
      (r) => {
        res.writeHead(r.statusCode, {
          "Content-Type": "application/x-ndjson; charset=utf-8",
        });
        r.pipe(res);
      },
    );
    upstream.on("error", () => {
      if (!res.headersSent) res.writeHead(502);
      res.end();
    });
    res.on("close", () => upstream.destroy());
    req.pipe(upstream);
    return;
  }
  if (!["GET", "HEAD"].includes(req.method)) return fail(405);
  serve(req, res, () => fail(404));
});
server.listen(8096, ip, () => {
  chat = spawn(
    process.execPath,
    [
      "--env-file=.env.local",
      "--env-file=server/.env.local",
      "--import",
      "tsx",
      "server/local.ts",
    ],
    { stdio: "inherit" },
  );
  chat.once("exit", () => {
    console.log("Kontrollér chatserver på port 8787.");
  });
  fs.writeFileSync(qrFile, PNG.sync.write(png), { mode: 0o600 });
  if (process.env.ASTA_VERIFY_PATH)
    fs.writeFileSync(process.env.ASTA_VERIFY_PATH, origin + route, {
      mode: 0o600,
    });
  console.log("Asta · " + host + " · QR gyldig i fire timer. Stop med Ctrl+C.");
  if (!process.env.ASTA_VERIFY_PATH) spawn("open", [qrFile]);
  setTimeout(() => process.exit(0), 4 * 3600000);
});
process.on("exit", () => chat?.kill());
