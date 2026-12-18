import { walkHistory } from "../astal/walkHistory";
import { napWeek } from "../astal/napWeek";
import { newest } from "../astal/model";
import {
  guides,
  exerciseText,
  type ArticleId,
  type LessonId,
} from "../astal/knowledge";
import {
  INFO,
  personalize,
  puppyAge,
  shiftDay,
  trainingStatus,
  type Data,
  type Feedback,
} from "../astal/model";

export type Topic = ArticleId | LessonId;
export type Focus = {
  topic: Topic;
  step?: number;
  whiningOnDeparture?: boolean;
};
export type Advice = {
  reference?: string;
  referenceId?: string;
  kind: "guide" | "clarify" | "plan" | "health" | "profile" | "progress";
  text: string;
  focus?: Focus;
  article?: ArticleId;
  exercise?: LessonId;
  prompts?: string[];
};
export const labels: Record<Feedback, string> = {
  hard: "Svært",
  okay: "Okay",
  easy: "Let",
};
const lessons = Object.keys(exerciseText) as LessonId[];
export const isLesson = (id: string): id is LessonId =>
  Object.hasOwn(exerciseText, id);
export const isGuide = (id: string): id is ArticleId =>
  Object.hasOwn(guides, id);
export function validFocus(v: unknown): v is Focus {
  if (!v || typeof v !== "object") return false;
  const { topic, step, whiningOnDeparture } = v as Focus;
  return (
    (whiningOnDeparture === undefined ||
      (topic === "alone" && whiningOnDeparture === true)) &&
    typeof topic === "string" &&
    (isGuide(topic) || isLesson(topic)) &&
    (step === undefined ||
      (isLesson(topic) &&
        Number.isInteger(step) &&
        step >= 0 &&
        step < exerciseText[topic].steps.length))
  );
}
const related: Partial<Record<Topic, ArticleId>> = {
  leash: "walks",
  settle: "rest",
  recall: "walks",
};
const relatedLesson: Partial<Record<Topic, LessonId>> = {
  rest: "settle",
  walks: "leash",
};
export const topicLabel = (f: Focus, data: Data) =>
  personalize(
    isLesson(f.topic) ? INFO[f.topic].category : guides[f.topic].title,
    data.profile,
  );
export function profileLine(data: Data, date: string) {
  const { label, daysHome } = puppyAge(data.profile, date);
  return [
    data.profile.name,
    label,
    !data.profile.home
      ? "Før hjemkomst"
      : daysHome === null
        ? ""
        : daysHome === 0
          ? "Første dag hjemme"
          : daysHome < 7
            ? `Dag ${daysHome + 1} hjemme`
            : daysHome + " dage hjemme",
  ]
    .filter(Boolean)
    .join("   ·   ");
}
export function greeting(d: Data, source?: Focus) {
  const { profile: p, completed } = d;
  const dog = (s: string) => personalize(s, p);
  const plan = "Hvad skal vi øve i dag?";
  const before = {
    title: "Klar til den første aften?",
    body: "Du kan forberede dig, allerede inden " + p.name + " flytter ind.",
    prompts: [
      "Hvordan gør jeg klar til den første nat?",
      "Hvad gør jeg, når vi kommer hjem?",
    ],
    focus: undefined,
  };
  if (!p.home && !source) return before;
  const last = completed.at(-1);
  const focus = source || (last ? { topic: last.id } : undefined);
  if (!focus)
    return {
      title: "Hvad sker der hos jer?",
      body: "Fortæl lidt om det, du har lagt mærke til hos " + p.name + ".",
      prompts: [plan, dog("Hun bider i mit tøj")],
      focus,
    };
  const id = focus.topic;
  if (isLesson(id)) {
    const { gentle, last } = trainingStatus(d, id);
    const two =
      gentle &&
      completed.filter((c) => c.id === id).at(-2)?.feedback === "hard";
    const title =
      id === "alone"
        ? "Hvordan går det med at være alene?"
        : "Hvordan går det med " + INFO[id].category.toLowerCase() + "?";
    const body =
      focus.step !== undefined
        ? "Trin " +
          (focus.step + 1) +
          " · " +
          dog(exerciseText[id].steps[focus.step].title)
        : gentle
          ? "Du har markeret “" +
            dog(INFO[id].title) +
            "” som svært " +
            (two ? "de sidste to gange." : "sidst.")
          : last
            ? "Sidst øvede I “" + dog(INFO[id].title) + "”."
            : "I er i gang med “" + dog(INFO[id].title) + "”.";
    return {
      title,
      body,
      prompts: [
        id === "alone"
          ? dog("Hun piver stadig, når jeg går.")
          : "Hvordan gør vi det lettere?",
        last ? "Det går bedre nu" : "Vis mig første trin",
      ],
      focus,
    };
  }
  return {
    title: "Hvad er du i tvivl om?",
    body: dog(guides[id].title),
    prompts: ["Hvad kan jeg gøre lige nu?", plan],
    focus,
  };
}
// Match Danish situations before falling back to the current topic. A low-confidence
// message must not silently inherit an unrelated exercise from last week.
// "Går sammen med" is a walk, not a follow-up ("samme") or a departure.
const sharedWalk =
  /(?:\b(?:gå|går|gik|gået)\b(?: (?:en |på )?(?:gå)?tur)?|\b(?:gå)?tur(?:en)?|\bsnor) (?:sammen )?med (?:en anden hund|den anden hund|(?:begge|to|2|flere|andre|mine to|vores to) hunde)\b|\b(?:begge|to|2) hunde (?:sammen )?(?:på (?:samme )?(?:gå)?tur|i snor|går sammen)\b/;
const rules: [Topic, RegExp][] = [
  [
    "toilet",
    /tis(s|se|ser|set|sele|ning)?\b|uheld|tisse|besørg|renlig|toilet|afføring|laver indenfor/,
  ],
  [
    "biting",
    /\bbid(er|e|t|te|ning|emærke)|bed mig|napp|gnav|tyg|ærme|bukseben|tænder i|bideri/,
  ],
  ["leash", sharedWalk],
  ["leash", /snor|træk(ker|ke| i)|\bsele(n)?\b|løs line|gå pænt/],
  ["walks", /gåtur|går (en )?tur|motion|tur med/],
  [
    "alone",
    /alene|forlad|adskil|når (jeg|vi) (går|gik|forlader|tager|rejser)|går (ud|fra)|lukker døren|ud af (stuen|rummet)|separation/,
  ],
  [
    "firstNight",
    /\bnat(ten|lig|ter)?\b|første aften|sengetid|soveplads|sover hos/,
  ],
  [
    "arrival",
    /kommer hjem|første dag|hjemkomst|flytter ind|hente(r)? (ham|hende|hvalp)|lige fået|skal have hvalp/,
  ],
  ["feeding", /mad|spis|foder|måltid|fodring|fodre|madskål/],

  ["recall", /indkald|kald(e|er)|komme når|løber væk|kom her/],
  ["name", /navn|kontakt|opmærksom|øjenkontakt/],
  ["handling", /\bpote(r|n|rne)?\b|berør|kløer|klippe|håndter|børst|pels/],
  [
    "socialization",
    /andre hunde|mennesker|lyd|socialis|fremmed|bange|gø(r|en) af|trafik|utryg/,
  ],
  ["walks", /\btur(e|en)?\b|gå langt|gå med|langt må/],
  [
    "rest",
    /sov|søvn|hvile|tæppe|overtræt|slappe af|lægge sig|rolig|\bro\b|urolig|gearet/,
  ],
];
const illness =
  /dyrlæge|syg(dom)?\b|kaster op|kastet op|opkast|diarr[eé]|tynd mave|ondt|smerte|halt(er)?\b|hal[t]ende|sløv|hoster|mistet appetit|ryster|feber|medicin|dosis|dosering|piller|vaccin|vil ikke (spise|drikke)|spiser ikke|drikker ikke|stoppe(t)? med at spise|bløder|blod|sår\b|bidt hul|kan ikke tisse|ører klør|hævet|kvalt|kvæl|åndedræt|trække vejret|vejrtræk|kollaps|besvime|bevidstløs|krampe|forgif|giftig|chokolade|rosin|vindru|xylitol|panodil|ibuprofen|slugt|spist (en |et )?(sok|sten|plast|choko|løg|batteri)|hjerte|død|hæver|ulykke|ramt af en bil/;
const urgent =
  /forgif|giftig|chokolade|rosin|vindru|xylitol|panodil|ibuprofen|slugt|kvalt|kvæl|åndedræt|trække vejret|vejrtræk|kollaps|besvime|bevidstløs|krampe|blod|bløder|batteri|ramt af en bil|kan ikke tisse|kan slet ikke tisse|har ikke tisset|^ikke tisse$|har spist .{0,14}(sok|sten|plast|løg|batteri)|hiv(er)? efter vejret|vejrtrækning|åndenød|bevidstløs|kan ikke få luft|får ikke luft|ikke kontaktbar|falde(t)? om|kan ikke stå|slugte|rottegift|tyggegummi|rengøringsmiddel|på[kc]ørt/;
export function advise(
  d: Data,
  date: string,
  question: string,
  prev?: Focus,
): Advice {
  const q = question.trim().toLocaleLowerCase("da").normalize("NFC");
  const p = d.profile,
    dog = (s: string) => personalize(s, p),
    name = p.name;
  if (illness.test(q) || urgent.test(q))
    return {
      kind: "health",
      text: urgent.test(q)
        ? "Ring til dyrlægen eller den nærmeste dyrlægevagt med det samme. Vent ikke på et svar i chatten. Fortæl, hvad der skete og hvornår."
        : "Kontakt din dyrlæge for at få " +
          name +
          " vurderet. Jeg kan ikke stille en diagnose eller anbefale medicin. Hvis det virker akut, så ring til dyrlægevagten nu.",
    };
  if (
    /vogter|ressourceforsvar|knurr|stivner|helt stiv/.test(q) &&
    /mad|skål|ben\b|sok|legetøj|ting|spis|foder|genstand/.test(q)
  ) {
    return {
      kind: "guide",
      text: "Giv hunden plads, og hold børn og andre dyr væk. Forsøg ikke at tage noget fra den. Tal med dyrlægen om mulige smerter og hjælp fra en adfærdsbehandler.",
      referenceId: "viden-mad",
      reference: "Ressourceforsvar",
    };
  }
  if (
    /^(hvad hedder jeg|hvem er jeg|kender du mit navn|hvad er mit navn|hvem er (min hunds|hundens) ejer)[ ?!.]*$/.test(
      q,
    )
  ) {
    const owner = p.owner.trim();
    return {
      kind: "profile",
      text: owner
        ? "Du står som " + owner + " på profilen for " + name + "."
        : "Du har ikke angivet dit fornavn endnu. Du kan tilføje det under Profil.",
      focus: prev,
    };
  }
  if (
    /afbrudt|ufærdig|ikke har afsluttet|stoppede midt|kladde|trin.{0,30}(tabte|stoppede|gik i stå)|øvelsen.{0,30}stoppede/.test(
      q,
    )
  ) {
    const target = /i går/.test(q)
      ? shiftDay(date, -1)
      : /i dag/.test(q)
        ? date
        : undefined;
    const period = target === date ? " i dag" : target ? " i går" : "";
    const entries = [
      ...Object.values(d.drafts ?? {}).flatMap((a) =>
        a ? [{ a, draft: true }] : [],
      ),
      ...(d.stopped ?? []).map((a) => ({ a, draft: false })),
    ]
      .filter(
        ({ a, draft }) =>
          (!target || a.date === target) && (!/kladde/.test(q) || draft),
      )
      .sort((x, y) => y.a.at.localeCompare(x.a.at));
    const lines = entries.slice(0, 3).map(({ a, draft }) => {
      const title = INFO[a.id].category;
      const stage =
        a.id === "settle"
          ? ["Introduktion", "Lyt", "Demonstration", "Feedback"][a.step]
          : a.step >= (a.short ? 1 : exerciseText[a.id].steps.length)
            ? "Feedback"
            : "Trin " + (a.step + 1);
      const stamp = [
        a.date.split("-").reverse().join("/"),
        a.place,
        stage,
        a.note,
      ]
        .filter(Boolean)
        .join(" · ");
      return draft
        ? `Kladde · ${stamp}\nPå Hjem kan du vælge “Fortsæt · ${title}”.`
        : `Afbrudt · ${title} · ${stamp}\nForsøget er gemt i Fremskridt. Start øvelsen igen for at prøve på ny.`;
    });
    return {
      kind: "progress",
      text: lines.length
        ? lines.join("\n\n")
        : `Jeg fandt ingen ${/kladde/.test(q) ? "kladder" : "kladder eller afbrudte forsøg"}${period}. Vælg Stop her og derefter Fortsæt senere for at gemme dit trin.`,
    };
  }
  if (/uheld/.test(q) && /lur|søvn|sovet|vågner|vågnede/.test(q)) {
    const events = d.events ?? [];
    if (/sidste (7|syv) dage|seneste (7|syv) dage|ugeblik/.test(q)) {
      const w = napWeek(events, date);
      return {
        kind: "progress",
        text:
          "De sidste syv dage · " +
          name +
          "\n" +
          (w.accidents.length
            ? w.matches.length +
              " af " +
              w.accidents.length +
              " uheld skete inden for 30 minutter efter en registreret opvågning."
            : "Ingen registrerede uheld.") +
          (w.open.length
            ? " Der mangler sluttid på " +
              w.open.length +
              " " +
              (w.open.length === 1 ? "lur." : "lure.") +
              " Ret tiden i dagbogen."
            : ""),
      };
    }
    const today = /i dag/.test(q);
    const accidents = events.filter(
      (e) =>
        e.kind === "toilet" &&
        e.detail === "Uheld inde" &&
        (!today || e.at.startsWith(date)),
    );
    // En lur fra aftenen før kan slutte kort før et uheld efter midnat.
    const wakes = events.flatMap((e) =>
      e.kind === "nap" && e.end ? [Date.parse(e.end)] : [],
    );
    const matches = accidents.filter((e) => {
      const at = Date.parse(e.at);
      return wakes.some((end) => at >= end && at - end <= 30 * 60_000);
    });
    const period = today ? "i dag" : "i hele dagbogen";
    return {
      kind: "progress",
      text:
        `Dagbog · ${name}\n` +
        (!accidents.length
          ? `Der er ingen registrerede uheld ${period}.`
          : !wakes.length
            ? "Jeg mangler sluttider for lurene. Tryk på Afslut lur i dagbogen, når luren slutter."
            : `${matches.length} af ${accidents.length} uheld ${period} skete inden for 30 minutter efter en lur. Jeg tæller kun lure med sluttid.`),
    };
  }
  const together = sharedWalk.test(q);
  const walkQuestion = /gåtur|gå ud|\bude\b|\btur/.test(q);
  if (
    walkQuestion &&
    ((/forskel|skeln|tæller|registrere|notere|markere/.test(q) &&
      /\btis/.test(q)) ||
      /samme (gå)?tur|føj.{0,15}til.{0,15}tur|tilføj.{0,25}tur|dobbeltregistr/.test(
        q,
      )) &&
    (!together || /registrer|noter|tisset|afføring|dobbeltregistr/.test(q)) &&
    !/hvor mange/.test(q)
  )
    return {
      kind: "progress",
      text: `Tryk på Toilet i dagbogen. Vælg Tur, hvis du kun vil notere, at I var ude. Vælg Tisset, hvis ${name} tissede, eller Begge dele ved både tis og afføring. Er turen allerede gemt? Åbn Gåture og vælg Føj til tur på den rigtige tur. Så tæller den kun én gang, og hvert tidspunkt bevares.`,
      prompts: ["Hvornår var vi sidst ude?", "Hvornår tissede min hund sidst?"],
    };
  if (
    walkQuestion &&
    /hvor mange/.test(q) &&
    !/skal|bør|kan jeg|tiss|afføring|uheld|minutter|timer|skridt|kilometer/.test(
      q,
    )
  ) {
    const { counts } = walkHistory(d.events);
    const start = /i dag/.test(q)
      ? date
      : /\bi går\b/.test(q)
        ? shiftDay(date, -1)
        : /(sidste|seneste) (syv|7) dage/.test(q)
          ? shiftDay(date, -6)
          : undefined;
    const end = /\bi går\b/.test(q) ? shiftDay(date, -1) : date;
    const days = [...counts].filter(
      ([day]) => !start || (day >= start && day <= end),
    );
    const total = days.reduce((sum, [, n]) => sum + n, 0);
    const period = !start
      ? "i hele dagbogen"
      : start === date
        ? "i dag"
        : start === end
          ? "i går"
          : "de seneste syv dage";
    const count = /hvor mange dage/.test(q)
      ? `ture på ${days.length} ${days.length === 1 ? "dag" : "dage"}`
      : `${total} ${total === 1 ? "tur" : "ture"}`;
    return {
      kind: "progress",
      text: `Dagbog · ${name}\nDu har registreret ${count} ${period}. Hver tur tæller én gang på startdatoen. Uheld inde tæller ikke med.`,
    };
  }
  if (
    /hvornår|sidst|dagbog|hvor mange|klokken|har .{0,30}(spist|tisset|sovet|været ude)/.test(
      q,
    ) &&
    /tiss|ture?\b|ude\b|luft|spis|mad|foder|måltid|sov|lur|søvn|afføring|uheld/.test(
      q,
    ) &&
    !/skal|bør|kan jeg/.test(q)
  ) {
    const pee = /tiss/.test(q),
      poo = /afføring/.test(q),
      acc = /uheld/.test(q);
    const kind = /spis|mad|foder|måltid/.test(q)
      ? "food"
      : /sov|lur|søvn/.test(q)
        ? "nap"
        : "toilet";
    const found = newest(d.events).filter(
      (e) =>
        e.kind === kind &&
        (!pee || ["Tisset", "Begge dele"].includes(e.detail)) &&
        (!poo || ["Afføring", "Begge dele"].includes(e.detail)) &&
        (acc ? e.detail === "Uheld inde" : e.detail !== "Uheld inde") &&
        (!q.includes("i dag") || e.at.startsWith(date)) &&
        (!/\bi går\b/.test(q) || e.at.startsWith(shiftDay(date, -1))),
    );
    const e = found[0],
      label = pee
        ? "registrerede tissetur"
        : poo
          ? "afføring"
          : acc
            ? "uheld"
            : kind === "food"
              ? "måltid"
              : kind === "nap"
                ? "lur"
                : "tur";
    return {
      kind: "progress",
      text:
        "Dagbog · " +
        name +
        "\n" +
        (e
          ? (/hvor mange/.test(q)
              ? found.length +
                (found.length === 1 ? " registrering. " : " registreringer. ")
              : "") +
            "Seneste " +
            label +
            " · " +
            e.at.split("T")[0].split("-").reverse().join(".") +
            " kl. " +
            e.at.slice(11) +
            (e.end ? " til " + e.end.replace("T", " kl. ") : "")
          : "Jeg har ingen tidsstemplet registrering af " +
            label +
            (q.includes("i dag")
              ? " i dag"
              : /\bi går\b/.test(q)
                ? " i går"
                : "") +
            "."),
    };
  }
  if (
    /hvor gammel|alder|hvor længe har .{0,30}(været her|boet|været hjemme)|dage hjemme|hvad hedder (min|vores) (hvalp|hund)/.test(
      q,
    )
  )
    return {
      kind: "profile",
      text: profileLine(d, date) + ". Du kan rette oplysningerne under Profil.",
    };
  if (
    /hvad (skal|kan|bør) (vi|jeg) (øve|træne|lave)( i dag| nu|[ .?!]*$)|dagens plan|tilbage i dag|mangler (vi|jeg)|ikke (lavet|prøvet|øvet)|hvad har (vi|jeg) (lavet|øvet|nået|trænet|gennemført|prøvet|tilbage)|træningsplan|hvilke øvelser/.test(
      q,
    )
  ) {
    if (!p.home)
      return {
        kind: "plan",
        text:
          "Inden " +
          name +
          " kommer hjem, kan du finde et roligt sted til den første nat.",
        article: "firstNight",
      };
    const unseen = /ikke (lavet|prøvet|øvet)/.test(q),
      history =
        /hvad har (vi|jeg)|hvilke øvelser har (vi|jeg)/.test(q) &&
        !unseen &&
        !/tilbage/.test(q);
    if (d.off === date && !unseen && !history)
      return {
        kind: "plan",
        text: "I har valgt at holde fri i dag. Planen kan genoptages på Hjem.",
      };
    const ids = unseen
      ? lessons.filter((id) => !trainingStatus(d, id).attempts)
      : history
        ? [
            ...new Set(
              d.completed
                .filter((x) => !q.includes("i dag") || x.date === date)
                .map((c) => c.id),
            ),
          ]
        : d.order.filter(
            (id) =>
              !d.postponed.includes(id) &&
              !d.completed.some((c) => c.id === id && c.date === date),
          );
    const titles = ids.map((id) => dog(INFO[id].title)).join(" · ");
    if (history)
      return {
        kind: "plan",
        text: ids.length
          ? "Du har registreret følgende øvelser" +
            (q.includes("i dag")
              ? " i dag"
              : q.includes("i går")
                ? " i går"
                : "") +
            ". " +
            titles +
            "."
          : "Jeg kan ikke se nogen registrerede øvelser" +
            (q.includes("i dag") ? " i dag." : " endnu."),
      };
    if (!ids.length)
      return {
        kind: "plan",
        text: unseen
          ? "Du har prøvet alle øvelserne i appen."
          : "Der er ingen øvelser tilbage på planen i dag. I kan roligt holde pause.",
      };
    return {
      kind: "plan",
      text:
        (unseen
          ? "De her øvelser har jeg ingen registreringer af endnu. "
          : "I har følgende tilbage på planen i dag. ") +
        titles +
        ".",
      exercise: ids[0],
      focus: { topic: ids[0] },
    };
  }
  const topic = rules.find(([, r]) => r.test(q))?.[0];
  const follow =
    /stadig|igen|lettere|bedre|svær|trin|lidt mere|hvad (så|nu|kan|skal)|hvordan (så|gør)|hjælp|hvorfor|piver|hyler|begynd|samme\b|det virk|næste|gentag|hvad hvis/.test(
      q,
    );
  const id = topic ?? (follow ? prev?.topic : undefined);
  if (
    !id ||
    (!topic &&
      /^(hun|han|den|min hund|hvalpen) gør det stadig[.?! ]*$/.test(q) &&
      prev?.topic !== "alone")
  ) {
    return {
      kind: "clarify",
      text:
        "Hvad gør " +
        name +
        " helt præcist, og hvornår sker det? Så kan jeg finde et råd, der passer til jer.",
      prompts: [dog("Hun bider i mit tøj"), dog("Hun piver, når jeg går")],
      focus: prev,
    };
  }
  if (
    !topic &&
    id === "alone" &&
    !prev?.whiningOnDeparture &&
    /gør det stadig|sker stadig|det samme/.test(q)
  )
    return {
      kind: "clarify",
      text:
        "Hvad gør " +
        name +
        ", når du flytter dig? Piver " +
        dog("hun") +
        ", eller sker der noget andet?",
      focus: { topic: id },
      prompts: [dog("Hun piver, når jeg går"), dog("Hun bider i mit tøj")],
    };
  const focus: Focus = prev?.topic === id ? { ...prev } : { topic: id };
  if (id === "alone" && /piv|hyl|klynk/.test(q))
    focus.whiningOnDeparture = true;
  if (
    id === "alone" &&
    !topic &&
    prev?.whiningOnDeparture &&
    /stadig|det samme|virker ikke/.test(q)
  ) {
    return {
      kind: "guide",
      focus,
      article: "alone",
      exercise: p.home ? "alone" : undefined,
      text: dog(
        "Hvis Asta stadig piver, så gå roligt tilbage og hold en pause. Kan hun finde ro, når du bliver siddende ved tæppet?",
      ),
    };
  }
  const article = isGuide(id) ? id : related[id],
    exercise = p.home ? (isLesson(id) ? id : relatedLesson[id]) : undefined;
  const status = exercise ? trainingStatus(d, exercise) : undefined;
  const step = status?.gentle ? 0 : (focus.step ?? 0);
  if (/det går bedre|det gik bedre/.test(q))
    return {
      kind: "progress",
      text:
        "Dejligt at høre. Hvad gjorde " +
        name +
        " anderledes denne gang? Jeg ændrer først planen, når du selv gemmer en vurdering i øvelsen.",
      focus,
      exercise,
      article,
    };
  const source = article ? guides[article] : undefined;
  const lesson = exercise ? exerciseText[exercise] : undefined;
  let text = dog(
    source?.sections[0]?.[1] ??
      lesson?.steps[step]?.body ??
      "Hvad har du prøvet indtil nu?",
  );
  if (lesson && (focus.step !== undefined || !source || /trin|lettere/.test(q)))
    text = dog(lesson.steps[step].body);
  if (id === "alone" && focus.step === undefined && p.home)
    text = dog(
      status?.gentle
        ? "Sidst var det svært. Bliv hos Asta på tæppet i dag, og se, om hun kan finde ro ved siden af dig. I kan vente med at gå fra hende."
        : "Begynd, mens Asta er rolig. Bliv i samme rum, flyt dig kun lidt, og vend straks tilbage. Hvis hun bliver urolig, så gør det lettere næste gang.",
    );
  else if (id === "biting" && /aften|træt|overstimuler|sidst på dagen/.test(q))
    text = dog(guides.biting.sections[2][1]);
  else if (id === "biting" && /igen|virker ikke|stadig|allerede prøvet/.test(q))
    text = dog(guides.biting.sections[1][1]);
  else if (id === "firstNight" && /vågner|piver|hyler/.test(q))
    text = dog(guides.firstNight.sections[1][1]);
  else if (id === "feeding" && /mængde|meget|gram/.test(q))
    text = dog(guides.feeding.sections[1][1]);
  else if (id === "leash" && together)
    text = dog(
      "Giv hundene lidt afstand på en rolig rute. Beløn Asta, når hun står tæt ved dig med løs snor. Hvis den anden hund fylder for meget, så prøv med Asta alene først.",
    );
  else if (id === "leash" || id === "recall")
    text = dog(exerciseText[id].steps[step].body);
  if (status?.gentle && id !== "alone")
    text =
      "I markerede øvelsen som svær sidst. Prøv kun det første trin. " + text;
  return { kind: "guide", text, focus, article, exercise };
}
