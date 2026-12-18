// Serve only the built app on this computer. Never expose the project or .env.
const path = require("node:path");
const http = require("node:http");
const serve = require("serve-static")(path.resolve(__dirname, "../dist"), {
  cacheControl: false,
});
http
  .createServer((request, response) => {
    response.setHeader("Cache-Control", "no-store");
    serve(request, response, () => {
      response.writeHead(404);
      response.end("Ukendt side");
    });
  })
  .listen(4189, "127.0.0.1", () => console.log("Asta · http://127.0.0.1:4189"));
