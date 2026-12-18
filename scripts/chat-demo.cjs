// Build the actual chat, guide and exercise components in a single offline file.
// The sandbox dog lives in memory and has no access to the user's account or secrets.
const { build } = require("esbuild");
const fs = require("node:fs");
const path = require("node:path");
const mount = `
import React,{useState,useSyncExternalStore} from "react";
import {createRoot} from "react-dom/client";
import {SafeAreaProvider} from "react-native-safe-area-context";
import {View} from "react-native";
import {AskAsta,AstaChat} from "./src/features/chat/AstaChat";
import {Head,Copy} from "./src/features/astal/ui";
import {makeDemoStore} from "./scripts/chat-demo-store";
function Demo({store}){
 const [entry,show]=useState({});
 const state=useSyncExternalStore(store.subscribe,store.snapshot);
 return <SafeAreaProvider initialMetrics={{insets:{top:0,bottom:0,right:0,left:0},frame:{x:0,y:0,width:window.innerWidth,height:window.innerHeight}}}>
 <View style={{maxWidth:515,width:"100%",alignSelf:"center",paddingHorizontal:22,paddingTop:52,gap:12}}>
 <Head>Prøv Spørg Asta</Head>
 <Copy>Du prøver den lokale chat med Luna, en fiktiv hvalp på 10 uger. Hun har været hjemme i 17 dage. Prøv at skrive om alene hjemme, hvalpebid eller nattens uro. Øvelser, du gennemfører her, påvirker kun eksemplet. Genindlæs siden for at starte forfra.</Copy>
 <AskAsta open={()=>show({})}/>
 </View><AstaChat entry={entry} close={()=>show(null)} data={state.current.data} store={store} error={state.localError}/>
 </SafeAreaProvider>
}
makeDemoStore().then(store=>createRoot(document.getElementById("root")).render(<Demo store={store}/>)).catch(()=>{document.getElementById("root").textContent="Kunne ikke åbne øveprofilen. Genindlæs siden."});
`;
async function main() {
  require("tsx/cjs");
  const { makeDemoStore } = require("./chat-demo-store.ts");
  const { greeting, advise } = require("../src/features/chat/advisor.ts");
  const {
    recordTraining,
    trainingStatus,
    today,
  } = require("../src/features/astal/model.ts");
  const demoStore = await makeDemoStore();
  const data = demoStore.snapshot().current.data;
  const intro = greeting(data);
  const a = advise(data, today(), "Hun gør det stadig.", intro.focus);
  const b = advise(data, today(), "Hun piver, når jeg går", a.focus);
  if (
    !intro.body.includes("de sidste to gange") ||
    a.kind !== "clarify" ||
    b.exercise !== "alone" ||
    !trainingStatus(data, b.exercise).gentle
  )
    throw Error("Demoen mangler historik eller første trin");
  if (
    !(await demoStore.update((d) =>
      recordTraining(d, b.exercise, "easy", today()),
    )) ||
    trainingStatus(demoStore.snapshot().current.data, b.exercise).gentle
  )
    throw Error("Der kunne ikke gemmes en ny vurdering i demoen");
  console.log("Lunas profil, opfølgning, første trin og ny vurdering OK");
  const result = await build({
    stdin: { contents: mount, resolveDir: process.cwd(), loader: "jsx" },
    platform: "browser",
    target: "es2022",
    bundle: true,
    minify: true,
    write: false,
    jsx: "automatic",
    alias: { "react-native": "react-native-web" },
    resolveExtensions: [
      ".web.tsx",
      ".web.ts",
      ".web.js",
      ".tsx",
      ".ts",
      ".jsx",
      ".js",
      ".json",
    ],
    define: {
      __DEV__: "false",
      "process.env.NODE_ENV": '"production"',
      "process.env.EXPO_PUBLIC_ASTA_CHAT_CLOUD": '"0"',
      "process.env.EXPO_PUBLIC_ASTA_CHAT_LOCAL": '"0"',
      "process.env.EXPO_PUBLIC_SUPABASE_URL": "undefined",
      "process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY": "undefined",
      global: "globalThis",
    },
    loader: { ".png": "dataurl", ".jpg": "dataurl" },
    plugins: [
      {
        name: "offline",
        setup(b) {
          b.onResolve({ filter: /^(expo-router|expo\/fetch)$/ }, (args) => ({
            path: args.path,
            namespace: "demo-environment",
          }));
          b.onLoad({ filter: /.*/, namespace: "demo-environment" }, (args) => ({
            contents:
              args.path === "expo-router"
                ? 'import {useEffect} from "react";export const useFocusEffect=fn=>useEffect(fn,[fn]);'
                : "export const fetch=globalThis.fetch;",
            resolveDir: process.cwd(),
          }));
        },
      },
    ],
  });
  new (require("node:vm").Script)(result.outputFiles[0].text);
  const file = process.argv[2] || "Asta-chat.html";
  const fonts = ["Body", "Medium", "Display"]
    .map(
      (n) =>
        "@font-face{font-family:ASTA-" +
        n +
        ";src:url(data:font/ttf;base64," +
        fs
          .readFileSync(path.join("assets/fonts", "ASTA-" + n + ".ttf"))
          .toString("base64") +
        ") format('truetype');}",
    )
    .join("");
  const licenses = ["DMSans-OFL.txt", "Fraunces-OFL.txt"]
    .map((f) => fs.readFileSync(path.join("assets/fonts", f), "utf8"))
    .join("\n");
  fs.writeFileSync(
    file,
    '<!doctype html><html lang="da"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Prøv Spørg Asta · Lokal demo med Luna</title><style>' +
      fonts +
      'html,body,#root{margin:0;height:100%;background:#f8f8f4}#root{display:flex;flex-direction:column}body{overflow:hidden}</style><body><div id="root"></div><script>' +
      result.outputFiles[0].text.replaceAll("</script", "<\\/script") +
      "</script><!--" +
      licenses.replaceAll("--", "–") +
      "--></body></html>",
  );
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
