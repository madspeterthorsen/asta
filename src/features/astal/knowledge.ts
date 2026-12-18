// The app and the server read the same Danish source material. No image imports here.
export type LessonId =
  | "bitework"
  | "meal"
  | "toilet"
  | "name"
  | "alone"
  | "settle"
  | "recall"
  | "leash"
  | "handling"
  | "socialization";

export const INFO: Record<
  LessonId,
  { title: string; category: string; minutes: number; area: string }
> = {
  bitework: {
    title: "Fra ærme til legetøj",
    category: "Hvalpebid",
    minutes: 2,
    area: "Hvalpebid",
  },
  meal: {
    title: "En rolig start på måltidet",
    category: "Mad og måltider",
    minutes: 2,
    area: "Mad",
  },
  toilet: {
    title: "Lær at kende signalerne",
    category: "Toilettræning",
    minutes: 3,
    area: "Toiletvaner",
  },
  name: {
    title: "Få hendes opmærksomhed",
    category: "Navnetræning",
    minutes: 4,
    area: "Kontakt",
  },
  alone: {
    title: "Start i det små",
    category: "At være alene",
    minutes: 5,
    area: "Alene hjemme",
  },
  settle: {
    title: "Find ro på tæppet",
    category: "Ro på tæppet",
    minutes: 3,
    area: "Ro",
  },
  recall: {
    title: "Hen til dig med glæde",
    category: "Indkald",
    minutes: 4,
    area: "Kontakt",
  },
  leash: {
    title: "Sammen i løs line",
    category: "Gå pænt i snor",
    minutes: 4,
    area: "Gåture",
  },
  handling: {
    title: "Trygge små berøringer",
    category: "Håndtering",
    minutes: 3,
    area: "Ro",
  },
  socialization: {
    title: "Oplev verden i eget tempo",
    category: "Miljøtræning",
    minutes: 4,
    area: "Socialisering",
  },
};

type LessonData = {
  topic: string;
  title: string;
  duration: number;
  supplies: string[];
  intro: string;
  steps: { title: string; body: string }[];
  note: string;
};
export const exerciseText: Record<LessonId, LessonData> = {
  bitework: {
    topic: "Hvalpebid",
    title: INFO.bitework.title,
    duration: 2,
    supplies: ["Et langt, blødt stykke hundelegetøj"],
    intro: "Gør det let for Asta at vælge legetøjet, før legen bliver vild.",
    steps: [
      {
        title: "Giv hænderne ro",
        body: "Start i et roligt øjeblik. Hold legetøjet lavt og lidt væk fra hænder og ærmer.",
      },
      {
        title: "Invitér til leg",
        body: "Bevæg legetøjet blidt væk fra dig. Lad Asta vælge, om hun vil følge med.",
      },
      {
        title: "Hold en kort pause",
        body: "Leg kort, når hun vælger legetøjet. Hvis tænderne rammer huden, så stop bevægelsen og giv plads.",
      },
      {
        title: "Læg mærke til skiftet",
        body: "Skiftede hun selv til legetøjet? Slut gerne efter ét godt skift.",
      },
    ],
    note: "Hvis hun bliver mere opkørt, så slut legen. Undgå at trække i et ærme, hun holder fast i.",
  },
  meal: {
    topic: "Mad",
    title: INFO.meal.title,
    duration: 2,
    supplies: ["Den sædvanlige madskål", "Et måltid"],
    intro: "Find et sted, hvor Asta kan spise uforstyrret.",
    steps: [
      {
        title: "Skab plads",
        body: "Find et roligt sted med god afstand til andre dyr og forbipasserende.",
      },
      {
        title: "Sæt skålen ned",
        body: "Lad Asta komme hen, når hun er klar. Hun skal ikke vente på et signal.",
      },
      {
        title: "Træd væk",
        body: "Lad maden stå i fred. Giv plads og undgå at række ud efter skålen.",
      },
      {
        title: "Hvad virkede?",
        body: "Læg mærke til, om hun spiser i ro. Skriv gerne stedet ned.",
      },
    ],
    note: "Giv mere afstand ved uro. At gennemføre øvelsen registrerer ikke et måltid i dagbogen.",
  },
  name: {
    topic: INFO.name.category,
    title: INFO.name.title,
    duration: INFO.name.minutes,
    supplies: ["Små godbidder", "Et roligt sted", "En nysgerrig Asta"],
    intro:
      "Et lille blik er begyndelsen på en god kontakt. Lad Asta opdage, at hendes navn betyder noget rart.",
    steps: [
      {
        title: "Sig “Asta” én gang",
        body: "Sæt dig tæt ved hende i et roligt rum. Sig hendes navn med en venlig stemme, når hun ikke allerede kigger på dig.",
      },
      {
        title: "Fang det lille blik",
        body: "Så snart Asta vender sig mod dig, siger du stille “dygtig”. Et kort blik er nok.",
      },
      {
        title: "Beløn med det samme",
        body: "Giv en lille godbid, mens hun stadig er tæt på dig. Lad hende derefter kigge væk igen.",
      },
      {
        title: "Prøv et par gange mere",
        body: "Gentag op til fem gange med små pauser. Hvis hun ikke reagerer, så gå lidt tættere på og prøv senere i mere ro.",
      },
    ],
    note: "Hendes navn er en invitation. Gem det til gode oplevelser, og slut, mens hun stadig har lyst.",
  },
  toilet: {
    topic: INFO.toilet.category,
    title: INFO.toilet.title,
    duration: INFO.toilet.minutes,
    supplies: ["Et roligt sted udenfor", "Små godbidder", "Sele og snor"],
    intro:
      "Lær Astas små signaler at kende, så du lettere kan hjælpe hende ud i tide.",
    steps: [
      {
        title: "Læg mærke til Asta",
        body: "Holder hun pludselig op med at lege, snuser til gulvet eller går rundt? Det kan være hendes signal om at komme ud.",
      },
      {
        title: "Gå roligt udenfor",
        body: "Følg hende hen til det samme rolige sted. Giv snoren lidt længde, og lad hende snuse uden at skynde på hende.",
      },
      {
        title: "Beløn, når hun er færdig",
        body: "Når hun har gjort sig færdig, siger du venligt “dygtig” og giver en lille godbid. Beløn ude på stedet.",
      },
      {
        title: "Lær af tidspunktet",
        body: "Læg mærke til, hvornår hun skulle ud. Tilbyd også en tur efter søvn, mad og leg. Sker der et uheld, rydder du bare roligt op.",
      },
    ],
    note: "Hun øver sig stadig. Et uheld er information til dig, aldrig noget Asta skal skældes ud for.",
  },
  alone: {
    topic: INFO.alone.category,
    title: INFO.alone.title,
    duration: INFO.alone.minutes,
    supplies: ["Et trygt rum", "Astas tæppe", "God tid til pauser"],
    intro:
      "Det handler om tryghed, ikke om at holde ud. I begynder, mens du stadig er lige i nærheden.",
    steps: [
      {
        title: "Find et roligt øjeblik",
        body: "Vælg et tidspunkt, hvor Asta er afslappet og har fået sine behov mødt. Sæt dig ved hendes tæppe.",
      },
      {
        title: "Flyt dig ganske lidt",
        body: "Rejs dig langsomt, eller flyt dig et enkelt skridt. Bliv synlig for Asta, og se, om hun stadig virker afslappet.",
      },
      {
        title: "Kom roligt tilbage",
        body: "Vend tilbage med det samme, mens hun stadig er tryg. Hvis hun følger dig eller bliver urolig, gør du næste forsøg lettere.",
      },
      {
        title: "Slut med tryghed",
        body: "Prøv et par korte gentagelser med pauser. Bliv på samme lette niveau i dag; det er ikke en test af, hvor længe hun kan være alene.",
      },
    ],
    note: "De fem minutter er tid til hele øvelsen sammen — ikke fem minutters adskillelse. Stop ved tegn på uro.",
  },
  settle: {
    topic: INFO.settle.category,
    title: INFO.settle.title,
    duration: INFO.settle.minutes,
    supplies: ["Et blødt tæppe", "Små godbidder", "Et roligt hjørne"],
    intro: "Gør tæppet til et rart sted at lande. Asta bestemmer tempoet.",
    steps: [
      {
        title: "Læg tæppet frem",
        body: "Læg det i et stille hjørne, og sæt dig ved siden af. Lad Asta undersøge det i sit eget tempo.",
      },
      {
        title: "Beløn hendes interesse",
        body: "Læg en godbid på tæppet, når hun selv går hen til det. Hun behøver ikke lægge sig endnu.",
      },
      {
        title: "Gør roen rar",
        body: "Når hun står, sidder eller ligger afslappet, lægger du roligt en lille godbid mellem hendes poter.",
      },
      {
        title: "Lad hende gå igen",
        body: "Hold en lille pause. Asta må frit forlade tæppet. Et par gode, korte besøg er rigeligt til at begynde med.",
      },
    ],
    note: "Undgå at bede hende blive, hvis hun er urolig. Tæppet skal føles trygt og frivilligt.",
  },
  recall: {
    topic: INFO.recall.category,
    title: INFO.recall.title,
    duration: INFO.recall.minutes,
    supplies: ["Små godbidder", "Et sikkert, lukket område"],
    intro: "At komme hen til dig skal være en af dagens gode oplevelser.",
    steps: [
      {
        title: "Start ganske tæt på",
        body: "Vælg et sted uden forstyrrelser. Stå et par skridt fra Asta med godbidder klar.",
      },
      {
        title: "Invitér hende hen",
        body: "Sig “Asta, kom” én gang med en glad stemme, når hun er på vej mod dig. Gå eventuelt et lille skridt baglæns.",
      },
      {
        title: "Gør ankomsten god",
        body: "Sig “dygtig” og giv en godbid tæt ved dig. Lad hende blive et øjeblik, hvis hun har lyst.",
      },
      {
        title: "Giv fri til at snuse",
        body: "Lad hende udforske igen. Prøv et par gange mere på samme korte afstand, og slut efter en god gentagelse.",
      },
    ],
    note: "Øv i et indhegnet område eller med en passende line. Gør det lettere, hvis hun ikke kommer.",
  },
  leash: {
    topic: INFO.leash.category,
    title: INFO.leash.title,
    duration: INFO.leash.minutes,
    supplies: ["En behagelig sele", "En almindelig snor", "Små godbidder"],
    intro:
      "En løs snor begynder med få gode skridt. Der er også plads til at snuse.",
    steps: [
      {
        title: "Vælg et stille sted",
        body: "Begynd hjemme eller et roligt sted udenfor. Giv Asta tid til at vænne sig til sele og snor.",
      },
      {
        title: "Beløn tæt på dig",
        body: "Når hun selv står tæt ved dig med løs snor, siger du “dygtig” og giver en lille godbid.",
      },
      {
        title: "Tag to små skridt",
        body: "Gå langsomt frem. Beløn ved din side, når hun følger med, og snoren stadig er løs.",
      },
      {
        title: "Hold en snusepause",
        body: "Lad hende snuse efter nogle få skridt. Bliver snoren stram, så stop roligt og invitér hende tættere på uden at rykke.",
      },
    ],
    note: "Dette er en lille kontaktøvelse, ikke en hel gåtur. Asta skal også have lov til at udforske.",
  },
  handling: {
    topic: INFO.handling.category,
    title: INFO.handling.title,
    duration: INFO.handling.minutes,
    supplies: ["Små godbidder", "Et skridsikkert underlag"],
    intro:
      "Små, frivillige berøringer hjælper Asta med at føle sig tryg ved dine hænder.",
    steps: [
      {
        title: "Lad hende vælge dig til",
        body: "Sæt dig ved siden af Asta. Begynd kun, hvis hun selv bliver hos dig og virker afslappet.",
      },
      {
        title: "Rør ganske kort",
        body: "Rør let ved hendes skulder et øjeblik. Giv straks en lille godbid, og fjern hånden igen.",
      },
      {
        title: "Nærm dig poten langsomt",
        body: "Hvis hun stadig virker tryg, kan næste berøring være længere nede på benet. Du behøver ikke nå poten i dag.",
      },
      {
        title: "Giv plads til et nej",
        body: "Hold pause efter hver berøring. Hvis hun trækker sig, vender hovedet væk eller bliver anspændt, stopper du og giver hende plads.",
      },
    ],
    note: "Hold aldrig fast for at gennemføre. Tillid er målet, og det er helt fint at slutte efter én god berøring.",
  },
  socialization: {
    topic: INFO.socialization.category,
    title: INFO.socialization.title,
    duration: INFO.socialization.minutes,
    supplies: ["Sele og snor", "Små godbidder", "Et roligt udsigtspunkt"],
    intro:
      "Nye oplevelser behøver ikke være store. Asta må gerne bare kigge på afstand.",
    steps: [
      {
        title: "Find god afstand",
        body: "Vælg et roligt sted, hvor Asta kan se lidt af hverdagen uden at stå midt i den.",
      },
      {
        title: "Lad hende kigge",
        body: "Giv hende tid til at opdage en enkelt ny ting, for eksempel en cykel langt væk. Hun behøver ikke gå hen til den.",
      },
      {
        title: "Del en god oplevelse",
        body: "Giv en godbid, hvis hun har lyst, og tal roligt til hende. Beløn også, når hun selv vender opmærksomheden tilbage til dig.",
      },
      {
        title: "Gå, mens det er let",
        body: "Slut efter nogle få rolige øjeblikke. Hvis hun bliver utryg eller ikke kan finde ro, så øg afstanden og tag hjem.",
      },
    ],
    note: "Socialisering er gode oplevelser i et trygt tempo — ikke at hilse på alle eller nå en lang liste.",
  },
};

export const guides = {
  arrival: {
    title: "Lad Asta snuse",
    intro: "Giv Asta tid til selv at undersøge sit nye hjem.",
    image: "toilet" as const,
    category: "Hverdagen",
    sections: [
      [
        "Start ét sted",
        "Lad Asta snuse rundt i et roligt rum. Vis hende vandet og stedet, hvor hun kan hvile.",
      ],
      [
        "Giv plads til pauser",
        "Sid roligt i nærheden. Vent med at vise resten af hjemmet, til hun virker klar til flere indtryk.",
      ],
    ],
  },
  firstNight: {
    title: "Den første nat",
    intro: "Gør det trygt og enkelt, når Asta skal sove et nyt sted.",
    image: "settle" as const,
    category: "Søvn & ro",
    sections: [
      [
        "Gør sovepladsen klar",
        "Vælg en rolig plads tæt på dig, så Asta kan høre og mærke, at du er der.",
      ],
      [
        "Hvis hun vågner",
        "Giv rolig kontakt. Hvis hun virker klar til en tur ud, så hold turen kort og stille og gå tilbage til sovepladsen bagefter.",
      ],
    ],
  },
  biting: {
    title: "Hvorfor bider Asta så meget?",
    intro:
      "En lille mund møder en stor verden. Hjælp Asta med at finde noget godt at tygge i.",
    image: "biting" as const,
    category: "Adfærd",
    sections: [
      [
        "Giv munden en opgave",
        "Hav et egnet hvalpelegetøj inden for rækkevidde. Når Asta søger mod hænder eller tøj, tilbyd roligt legetøjet i stedet. Ros hende, når hun vælger det.",
      ],
      [
        "Gør legen lettere",
        "Hold legetøjet lidt væk fra dine hænder. Vælg korte, rolige lege, og hold en pause, hvis det bliver for vildt. Du behøver ikke skælde ud.",
      ],
      [
        "Læg mærke til mønstret",
        "Sker det især sidst på dagen eller efter mange indtryk? Prøv færre aktiviteter og et roligt sted at hvile. Notér, hvad der hjælper netop Asta.",
      ],
    ],
  },
  walks: {
    title: "En lille tur kan være et stort eventyr",
    intro: "En god gåtur handler også om at snuse, kigge og være tryg sammen.",
    image: "walks" as const,
    category: "Gåture",
    sections: [
      [
        "Lad næsen vise vej",
        "Vælg en rolig rute, og giv plads til at undersøge omgivelserne. Det er fint ikke at nå ret langt.",
      ],
      [
        "Hold øje med Asta",
        "Sæt tempoet ned, hvis hun virker overvældet eller tøver. Find mere afstand til det, der er svært, og lad hende selv være nysgerrig.",
      ],
      [
        "Slut med noget rart",
        "Vend hjem, mens turen stadig føles god. Hverdagens små, gode oplevelser er et fint udgangspunkt.",
      ],
    ],
  },
  alone: {
    title: "Tryghed før tid alene",
    intro:
      "Start med små afstande og en situation, hvor Asta allerede er rolig.",
    image: "alone" as const,
    category: "Hverdagen",
    sections: [
      [
        "Find et roligt øjeblik",
        "Dæk hendes behov for kontakt og en tur ud først. Begynd hjemme i et velkendt rum.",
      ],
      [
        "Gå kun et lille skridt",
        "Flyt dig kort, og vend tilbage, mens hun stadig er tryg. Øg kun afstanden, når de små forsøg er afslappede.",
      ],
      [
        "Gør det lettere igen",
        "Hvis Asta bliver urolig, så vend roligt tilbage og sænk sværhedsgraden næste gang. Målet er tryghed, ikke at udholde uro.",
      ],
    ],
  },
  feeding: {
    title: "Ro omkring Astas måltider",
    intro: "Gode rutiner gør måltidet til et genkendeligt øjeblik i dagen.",
    image: "feeding" as const,
    category: "Mad",
    sections: [
      [
        "Et fredeligt sted",
        "Stil skålen et sted, hvor Asta kan spise uden at blive forstyrret. Giv hende plads.",
      ],
      [
        "Brug den kendte rutine",
        "Følg den fodringsvejledning, I har fået til hendes foder og behov. Gem spørgsmål om mængder og ændringer til jeres dyrlæge.",
      ],
      [
        "Små belønninger tæller også",
        "Tænk træningsgodbidder med i dagens mad. En del af det sædvanlige foder kan også være en belønning.",
      ],
    ],
  },
  toilet: {
    title: "Lær Astas små signaler at kende",
    intro: "Det bliver lettere at hjælpe, når du ser mønstret i hendes dag.",
    image: "toilet" as const,
    category: "Hverdagen",
    sections: [
      [
        "Læg mærke til overgange",
        "Efter søvn, mad eller leg kan du tilbyde en rolig tur ud. Kig også efter snusen og søgen efter et sted.",
      ],
      [
        "Gør det genkendeligt",
        "Gå roligt til et velkendt sted. Giv Asta tid, og ros roligt, når hun er færdig.",
      ],
      [
        "Uheld er information",
        "Ryd op uden skældud. Brug oplevelsen til at tilbyde en tur lidt tidligere næste gang.",
      ],
    ],
  },
  rest: {
    title: "Plads til at gøre ingenting",
    intro: "Nye indtryk behøver også en stille pause.",
    image: "settle" as const,
    category: "Søvn & ro",
    sections: [
      [
        "En fast, rolig base",
        "Læg et tæppe et fredeligt sted tæt på dig. Lad Asta vælge at lægge sig, uden at det skal være en præstation.",
      ],
      [
        "Skru ned for indtrykkene",
        "Dæmp leg og aktivitet omkring hende. Du kan selv sidde roligt, så pausen bliver en fælles vane.",
      ],
    ],
  },
  socialization: {
    title: "Verden i Astas tempo",
    intro: "Tryg nysgerrighed er vigtigere end at hilse på alt og alle.",
    image: "socialization" as const,
    category: "Socialisering",
    sections: [
      [
        "Se på afstand",
        "Find et sted med plads. Lad Asta betragte noget nyt uden at skulle tæt på.",
      ],
      [
        "Giv hende et valg",
        "Ros kontakt og nysgerrighed. Hvis hun søger væk, følger du med og gør situationen lettere.",
      ],
    ],
  },
};
export type ArticleId = keyof typeof guides;
