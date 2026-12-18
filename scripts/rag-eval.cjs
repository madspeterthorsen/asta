const { fetchLibrary, retrieve } = require("../src/features/kb/library.ts");
const {
  semanticIndex,
  openAIEmbed,
  fragments,
} = require("../server/semantic.ts");
const cases = process.argv.includes("--holdout")
  ? [
      [
        "Skal jeg lade alle dem vi møder på fortovet ae hende?",
        /viden-gaester|viden-tegn/,
      ],
      [
        "Er det nødvendigt at sige hej til hver eneste artsfælle på vores vej?",
        /viden-hunde|guide-socialization/,
      ],
      ["Min teenager har glemt alt det vi lærte som lille", /viden-ung/],
      ["Hvornår skal jeg egentlig trykke på klikkeren?", /viden-mark/],
      [
        "Vi får gæster til kaffe og hun kan ikke falde ned på sin måtte",
        /viden-cafe|viden-ro|settle/,
      ],
      [
        "Hun går i skjul når jeg finder kammen frem",
        /viden-pels|viden-frygt|handling/,
      ],
      [
        "Hvor skal den lille ligge og sove når vi får ham fra opdrætteren?",
        /viden-nat1|viden-ankomst|guide-firstNight/,
      ],
      ["Bliver det værre hvis jeg råber af ham?", /viden-straf|viden-vaner/],
      [
        "Hvordan øver vi at han kommer tilbage når jeg kalder?",
        /viden-kald|recall/,
      ],
      [
        "Hun følger efter mig fra rum til rum så snart jeg rejser mig",
        /viden-alene|alone|guide-alone/,
      ],
    ]
  : [
      [
        "Hun tager fat i mine jeans, så snart jeg bevæger mig",
        /viden-bid|guide-biting|bitework/,
      ],
      [
        "Støvsugeren får hende til at gemme sig under sofaen",
        /viden-lyde|viden-frygt/,
      ],
      [
        "Han bliver helt stiv når nogen nærmer sig hans aftensmad",
        /viden-mad|viden-ting/,
      ],
      [
        "Hun reagerer fint i køkkenet men ignorerer mig i parken",
        /viden-generalisering|viden-navn|viden-kald/,
      ],
      [
        "Hvordan lærer jeg hende at få tørret fødder efter en regnvejrstur?",
        /viden-poter|handling/,
      ],
      ["Min hund hiver mig af sted på tur", /viden-line|leash|guide-walks/],
      [
        "Hvordan kan jeg vide hvad han laver mens jeg er ude af huset?",
        /viden-kamera|viden-alene|guide-alone/,
      ],
      [
        "Når mørket falder på spæner han rundt som en tornado og napper",
        /viden-soevn|viden-bid|guide-biting/,
      ],
      [
        "Vi har lige været udenfor og nu er der en sø på gulvtæppet",
        /viden-ren|toilet|guide-toilet/,
      ],
      [
        "Hvad betyder det, når hun gaber og vender hovedet væk fra en gæst?",
        /viden-tegn|viden-gaester/,
      ],
    ];
(async () => {
  const rows = await fetchLibrary(
    process.env.EXPO_PUBLIC_SUPABASE_URL,
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    AbortSignal.timeout(30000),
  );
  const index = semanticIndex(openAIEmbed(process.env.OPENAI_API_KEY));
  console.log("active", rows.length, "passages", fragments(rows).length);
  for (const x of [
    ...require("../admin/knowledge/articles.json"),
    ...require("../admin/knowledge/sources.json"),
  ])
    require("node:assert/strict").deepEqual(
      rows.find((r) => r.slug === x.slug)?.doc,
      x.doc,
    );
  await index.warm(rows);
  let lex = 0,
    hyb = 0;
  for (const [q, ok] of cases) {
    const { hits, method } = await index.search(
      rows,
      q,
      undefined,
      AbortSignal.timeout(8000),
    );
    if (method !== "hybrid") throw Error("Fallback");
    const l = retrieve(rows, q).some((x) => ok.test(x.slug)),
      h = hits.some((x) => ok.test(x.slug));
    lex += +l;
    hyb += +h;
    console.log(
      l,
      h,
      q,
      hits.map((x) => x.slug + " " + x.score.toFixed(2)).join(", "),
    );
  }
  console.log({ lex, hyb });
})().catch((e) => {
  console.error(e.message.slice(0, 140));
  process.exitCode = 1;
});
