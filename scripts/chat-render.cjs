// Static component check without a browser. Supply a visible native modal and the
// focus hook, and render the application components with React Native Web.
const { build } = require("esbuild");
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "asta-render-"));
const target = path.join(temp, "component.cjs");
process.on("exit", () => fs.rmSync(temp, { recursive: true, force: true }));

const entry = `
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {SafeAreaProvider} from "react-native-safe-area-context";
import {AskAsta,AstaChat} from "./src/features/chat/AstaChat";
import Lesson from "./src/features/astal/Lesson";
import {PuppyStore} from "./src/features/account/store";
import {initial,blankProfile,recordTraining} from "./src/features/astal/model";
const store=new PuppyStore({async getItem(){return null},async setItem(){}},null);
const demo=initial({...blankProfile(),name:"Luna",birth:"2026-10-07",arrival:"2026-11-29",home:true,gender:"Hun",topics:["Alene hjemme"]});
const hard=recordTraining(recordTraining(demo,"alone","hard","2026-12-11"),"alone","hard","2026-12-15");
const wrap=node=>renderToStaticMarkup(<SafeAreaProvider initialMetrics={{insets:{top:0,bottom:0,right:0,left:0},frame:{x:0,y:0,width:390,height:844}}}>{node}</SafeAreaProvider>);
export const entrypoint=wrap(<AskAsta open={()=>{}}/>);
export const chat=wrap(<AstaChat entry={{}} close={()=>{}} error="" store={store} data={hard}/>);
export const first=wrap(<AstaChat entry={{}} close={()=>{}} error="" store={store} data={demo}/>);
export const lesson=wrap(<Lesson id="alone" fromChat gentle dogName="Luna" gender="Hun" onComplete={()=>{}} onBack={()=>{}}/>);
`;
(async () => {
  await build({
    stdin: { contents: entry, resolveDir: process.cwd(), loader: "tsx" },
    platform: "node",
    bundle: true,
    format: "cjs",
    jsx: "automatic",
    target: "node22",
    outfile: target,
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
    define: { __DEV__: "false", "process.env.NODE_ENV": '"production"' },
    loader: {
      ".mp3": "empty",
      ".mp4": "empty",
      ".ttf": "empty",
      ".png": "dataurl",
      ".jpg": "dataurl",
    },
    plugins: [
      {
        name: "native-adapters",
        setup(b) {
          b.onResolve(
            { filter: /^(react-native|expo-router|expo\/fetch)$/ },
            (args) => ({ path: args.path, namespace: "test" }),
          );
          b.onLoad({ filter: /.*/, namespace: "test" }, (args) => ({
            contents:
              args.path === "react-native"
                ? 'export * from "react-native-web";export function Modal({children,visible}){return visible?children:null}'
                : args.path === "expo-router"
                  ? 'import {useEffect} from "react";export const useFocusEffect=fn=>useEffect(fn,[fn]);'
                  : "export const fetch=globalThis.fetch;",
            resolveDir: process.cwd(),
          }));
        },
      },
    ],
  });
  const result = require(target);
  for (const [key, expected] of Object.entries({
    entrypoint: ["Spørg Asta"],
    chat: [
      "Luna",
      "Hun piver stadig",
      "svært de sidste to gange",
      "Skriv til Asta",
      "Send besked",
    ],
    first: ["Hvad sker der hos jer?", "Hvad skal vi øve i dag?"],
    lesson: ["Find et roligt øjeblik", "Luna", "TRIN", "AF", "Start øvelse"],
  })) {
    const rendered = result[key];
    for (let term of expected)
      if (!rendered.includes(term))
        throw new Error(key + ": " + term + " missing");
    if (
      key === "entrypoint" &&
      !/data:image\/(png|jpeg|jpg);base64,/.test(rendered)
    )
      throw Error(key + ": missing image");
    console.log(key, "OK", rendered.length);
  }
})().catch((e) => {
  console.error(e.message.slice(0, 164), e.stack.slice(0, 530));
  process.exitCode = 1;
});
