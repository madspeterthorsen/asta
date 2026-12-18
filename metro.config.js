const fs = require("node:fs");
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// When node_modules is linked from another checkout, Expo can generate a
// workspace-relative DOM entry URL. Metro serves it from the project root.
const modules = path.join(__dirname, "node_modules");
const realModules = fs.realpathSync(modules);
if (realModules !== modules) {
  let shared = __dirname;
  while (path.relative(shared, realModules).startsWith(".." + path.sep)) {
    shared = path.dirname(shared);
  }
  const domEntry =
    "/" +
    path.relative(shared, realModules).split(path.sep).join("/") +
    "/expo/dom/entry.bundle";
  const rewrite = config.server.rewriteRequestUrl;
  config.server.rewriteRequestUrl = (url) => {
    const local = url.replace(
      domEntry + "?",
      "/node_modules/expo/dom/entry.bundle?",
    );
    return rewrite ? rewrite(local) : local;
  };
}
module.exports = config;
