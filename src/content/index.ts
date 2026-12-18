import type { ContentItem, Course } from "../domain/models";
// Editorial estimate: round up at 180 words/minute, with a one-minute minimum.
// Includes title and lead; exercise duration is assigned separately below.
function readingMinutes(title: string, purpose: string, body: string[]) {
  const words = [title, purpose, ...body].join(" ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}
function article(
  id: string,
  title: string,
  tags: string[],
  purpose: string,
  body: string[],
): ContentItem {
  return {
    id,
    title,
    tags,
    purpose,
    body,
    kind: "article",
    audience: ["unknown"],
    minutes: readingMinutes(title, purpose, body),
    place: "Hjemme",
    equipment: "Ingen særligt udstyr",
    steps: [],
    editorialStatus: "draft",
  };
}
function exercise(
  id: string,
  title: string,
  tags: string[],
  purpose: string,
  steps: string[],
): ContentItem {
  return {
    ...article(id, title, tags, purpose, []),
    kind: "exercise",
    minutes: 3,
    equipment: "Små belønninger og et roligt sted",
    steps,
  };
}
export const content: ContentItem[] = [
  article(
    "prepare",
    "Gør plads til en ny begyndelse",
    ["Forberedelse", "Ro"],
    "Et overskueligt hjem giver plads til at lande.",
    [
      "Vælg et roligt hvilested, hvor hunden kan trække sig. Fjern ledninger, små genstande og andre ting, den kan komme til at tygge i. Afgræns gerne et enkelt rum til at begynde med.",
      "Aftal, hvem der tager imod hunden, går ud med den og sørger for ro. Hav vand, kendt foder, sele og line klar. Spørg opdrætteren eller internatet til de rutiner, hunden kender.",
      "Planlæg en rolig transport med sikker fastgørelse. Lad de første besøg vente, så I får tid til at lære hinanden at kende.",
    ],
  ),
  article(
    "door",
    "Lad hunden gå på opdagelse",
    ["Ankomst", "Ro"],
    "En stille velkomst på hundens præmisser.",
    [
      "Start med en rolig mulighed for at snuse udenfor. Gå derefter ind sammen og lad hunden undersøge et lille område i sit eget tempo.",
      "Sæt dig gerne ned og lad hunden søge kontakt. Undgå at løfte eller sende den fra arm til arm. En hund, som holder afstand, har brug for plads.",
      "Vis vand og hvilested. Mange nye indtryk kan være rigeligt for én dag; træning og gæster kan vente.",
    ],
  ),
  article(
    "evening",
    "Den første aften sammen",
    ["Ankomst", "Hvile"],
    "Gør aftenen lille og forudsigelig.",
    [
      "Hold lyd og aktivitet nede. Tilbyd kendt mad og adgang til vand uden at presse hunden til at spise.",
      "Giv hyppige, rolige muligheder for at komme ud. Beløn stille, når hunden besørger det ønskede sted; uheld indenfor skal blot ryddes op.",
      "Veksl mellem kort kontakt og hvile. Lad hunden sove, når den falder til ro.",
    ],
  ),
  article(
    "night",
    "En tryg første nat",
    ["Ankomst", "Hvile"],
    "Nærhed og rolige pauser i en ny hverdag.",
    [
      "Placér sovepladsen, så du kan være tæt på i begyndelsen. Det nye hjem dufter og lyder anderledes, og nærhed kan hjælpe hunden med at finde ro.",
      "Hvis hunden bliver urolig, undersøg roligt, om den skal ud eller har brug for kontakt. Hold en tur ud kort og uden leg.",
      "Undgå at lade hunden kæmpe sig igennem stor uro. Tilpas indretning og rutiner. Ved vedvarende bekymring bør du søge personlig faglig hjælp.",
    ],
  ),
  article(
    "toilet",
    "Toiletvaner uden have",
    ["Toiletvaner"],
    "En enkel plan fra lejlighed til luftetur.",
    [
      "Hav line, poser og sko ved døren. Gå til samme rolige sted efter søvn, mad og leg, og når hunden viser tegn på at skulle ud.",
      "Giv tid til at snuse. Beløn lige efter, at hunden er færdig, og lad den også få lidt rolig tid udenfor bagefter.",
      "Registrér mønstre i hverdagen og tilpas pauserne. Uheld er information om rutinen, ikke noget hunden skal skældes ud for.",
    ],
  ),
  exercise(
    "explore",
    "En lille ny oplevelse",
    ["Miljø", "Gåture"],
    "Opdag noget nyt med mulighed for at vælge afstand.",
    [
      "Vælg et roligt sted med én ny lyd eller genstand på afstand.",
      "Lad hunden kigge og snuse. Beløn frivillig kontakt med dig.",
      "Gå længere væk, hvis hunden stivner, søger væk eller mister lysten til belønninger.",
      "Afslut efter et par rolige øjeblikke. Gå hjem eller tilbage til et kendt sted.",
    ],
  ),
  exercise(
    "name",
    "Et navn, der betyder noget godt",
    ["Kontakt", "Navn"],
    "Gør navnet til en venlig invitation.",
    [
      "Stå tæt på hunden i et roligt rum. Hav en lille belønning klar.",
      "Sig navnet én gang med rolig stemme. Når hunden orienterer sig mod dig, beløn med det samme.",
      "Vent et øjeblik og prøv igen. Hvis hunden ikke reagerer, gør afstanden mindre og undgå at gentage navnet mange gange.",
      "Stop efter tre gode forsøg. Lad hunden vælge en pause.",
    ],
  ),
  exercise(
    "settle",
    "Find ro på et tæppe",
    ["Ro", "Hvile"],
    "Beløn de små øjeblikke af afslapning.",
    [
      "Læg et tæppe tæt på dig et sted uden megen trafik.",
      "Lad hunden undersøge tæppet frivilligt. Læg en belønning, når den står eller sætter sig der.",
      "Beløn stille, når kroppen bliver blødere eller hunden lægger sig. Undgå at kræve en bestemt stilling.",
      "Afslut, mens hunden er tilpas. Tæppet skal fortsat være et frivilligt hvilested.",
    ],
  ),
  exercise(
    "contact",
    "Kontakt uden at kalde",
    ["Kontakt", "Gåture"],
    "Læg mærke til, når hunden selv vælger dig.",
    [
      "Vælg et roligt sted og hold linen løs.",
      "Vent på, at hunden selv kigger i din retning.",
      "Sig et kort, venligt bekræftelsesord og giv en belønning.",
      "Lad hunden snuse igen. Gentag et par gange og slut med en pause.",
    ],
  ),
  article(
    "chew",
    "Plads til at tygge",
    ["Bid", "Ro"],
    "Giv tyggebehovet et passende sted.",
    [
      "Hav et egnet tyggelegetøj klar, når hunden bliver optaget af hænder eller tøj. Tilbyd det roligt uden at gøre hænderne til en del af legen.",
      "Hold øje med, om hunden egentlig er træt eller har fået mange indtryk. En rolig pause kan være mere hjælpsom end mere aktivitet.",
      "Vælg størrelse og materiale efter hunden og hold opsyn. Fjern legetøj, der går i stykker.",
    ],
  ),
  article(
    "walk",
    "En gåtur i snusetempo",
    ["Gåture", "Miljø"],
    "Turen må gerne være kort og fuld af dufte.",
    [
      "Vælg en rolig rute og giv plads til pauser. En gåtur behøver ikke handle om at nå langt.",
      "Brug en behagelig sele og hold linen så løs, som omgivelserne tillader. Skift retning roligt og beløn, når hunden følger med.",
      "Tilpas turen til hundens dagsform. Søg mere afstand fra det, der virker overvældende.",
    ],
  ),
  exercise(
    "handling",
    "En hånd, man kan sige nej til",
    ["Håndtering", "Kontakt"],
    "Byg tillid til en kort berøring.",
    [
      "Sæt dig roligt og lad hunden komme hen. Vis hånden uden at gribe fat.",
      "Berør skulderen ganske kort, hvis hunden bliver hos dig, og giv en belønning.",
      "Tag hånden væk og vent. Fortsæt kun, hvis hunden stadig virker tilpas og vælger kontakt.",
      "Stop efter få gentagelser. At hunden går væk, er et gyldigt svar.",
    ],
  ),
  article(
    "young-brain",
    "Når verden bliver mere spændende",
    ["Unghund", "Kontakt"],
    "Tilpas forventningerne til den hund, du har foran dig.",
    [
      "En unghund kan være mere optaget af dufte og omgivelser end tidligere. Vælg velkendte øvelser i lettere omgivelser, når kontakten er svær.",
      "Brug afstand, pauser og belønninger, som hunden er interesseret i. Gå et trin tilbage i træningen uden at gøre det til en konflikt.",
      "Udvikling varierer mellem hunde. Appens faser er en praktisk indholdsinddeling, ikke en præcis biologisk kalender.",
    ],
  ),
  exercise(
    "return",
    "Et nemt indkald",
    ["Unghund", "Kontakt"],
    "Øv en glad tur hen til dig på kort afstand.",
    [
      "Start indendørs eller i et sikkert, indhegnet område med hunden tæt på.",
      "Sig dit indkaldssignal én gang, når hunden er på vej til at orientere sig mod dig.",
      "Beløn tæt ved dig, når hunden kommer. Giv den derefter fri til at snuse igen.",
      "Lav tre lette gentagelser. Øg først sværhedsgraden gradvist, når situationen fungerer.",
    ],
  ),
  article(
    "pause",
    "Pauser i en aktiv hverdag",
    ["Unghund", "Hvile"],
    "Giv plads til at koble fra.",
    [
      "Læg rolige mellemrum ind mellem ture, gæster og træning. Mere aktivitet er ikke altid svaret på en urolig hund.",
      "Skab et sted, hvor hunden kan hvile uden at blive forstyrret. Lad også familien kende den aftale.",
      "Læg mærke til, hvilke dage hunden har nemmest ved at finde ro, og brug det til at justere rutinen.",
    ],
  ),
  article(
    "routine",
    "En hverdag, der er til at forstå",
    ["Rutiner", "Trivsel"],
    "Små faste holdepunkter skaber overblik.",
    [
      "Start med at lægge mærke til jeres nuværende rytme: ture, mad, kontakt og hvile. Vælg ét sted, hvor en mere forudsigelig rutine vil hjælpe.",
      "Aftal et enkelt signal eller en fast rækkefølge, for eksempel line på, ro ved døren og så ud. Beløn det, du gerne vil se mere af.",
      "Voksne hunde kan også lære nyt. Hold sessionerne korte, og tilpas til den enkelte hunds erfaring og behov.",
    ],
  ),
  exercise(
    "adult-mat",
    "En rolig pause sammen",
    ["Ro", "Trivsel"],
    "Find et lille pusterum i en almindelig dag.",
    [
      "Sæt dig med hunden et kendt og roligt sted. Hav et tæppe klar.",
      "Beløn frivillig ro tæt ved dig. Giv god tid mellem belønningerne.",
      "Hvis hunden går væk, så lad den. Prøv på et lettere tidspunkt næste gang.",
      "Slut efter få minutter og fortsæt dagen i et roligt tempo.",
    ],
  ),
  article(
    "alone",
    "Selvstændighed i små skridt",
    ["Alene hjemme", "Ro"],
    "Øv tryg afstand uden at presse hunden.",
    [
      "Begynd, mens hunden er tilpas og har fået sine almindelige behov dækket. Bevæg dig ganske kort væk i hjemmet og kom tilbage, før hunden bliver urolig.",
      "Øg kun lidt ad gangen, når hunden forbliver afslappet. En fast tidsplan passer ikke til alle hunde.",
      "Ved tydelig eller vedvarende uro er der brug for individuel hjælp fra en kvalificeret fagperson. Lad ikke en tæller i appen afgøre, hvor længe hunden skal være alene.",
    ],
  ),
  article(
    "cat",
    "Hund og kat: plads til begge",
    ["Kat i hjemmet"],
    "Giv katten frie flugtveje og hunden ro.",
    [
      "Indret adskilte områder, så katten kan spise, hvile og bruge sin bakke uforstyrret. Brug låger eller døre til at styre de første møder.",
      "Hold møder korte og på afstand. Beløn hunden for rolig kontakt med dig; lad katten vælge, om den vil nærme sig.",
      "Undgå jagt og tvungen kontakt. Adskil dyrene, når du ikke kan holde opsyn, og søg hjælp ved vedvarende konflikt.",
    ],
  ),
  article(
    "children",
    "Børn og hund med gode pauser",
    ["Børn", "Andre hunde"],
    "Gør plads til ro og voksne, der hjælper.",
    [
      "En voksen skal hjælpe med møder mellem børn og hund. Lad hunden vælge kontakt og sørg for, at den kan gå væk.",
      "Aftal, at hvilested og måltider er frizoner. Vis børnene rolige aktiviteter, for eksempel at lægge en belønning på gulvet.",
      "Har I flere hunde, så giv dem også separate hvilepladser og mulighed for pauser fra hinanden.",
    ],
  ),
  article(
    "food",
    "Ro omkring madskålen",
    ["Mad", "Trivsel"],
    "En enkel rutine ved måltiderne.",
    [
      "Find et roligt sted til madskålen, hvor hunden ikke bliver forstyrret af børn eller andre dyr. Sørg for adgang til frisk vand.",
      "Brug det foder, hunden kender, som udgangspunkt, og følg foderets vejledning. Individuelle behov og ændringer i appetit hører til hos dyrlægen.",
      "Lad hunden spise i fred. Du behøver ikke tage skålen væk for at træne tillid.",
    ],
  ),
];
export const items = Object.fromEntries(content.map((item) => [item.id, item]));
export const courses: Course[] = [
  {
    id: "new-home",
    title: "En god start i et nyt hjem",
    description: "Forbered hjemkomsten, og find rolige rutiner sammen — uanset hundens alder. I kan læse hele forløbet, allerede før hunden kommer hjem.",
    chapters: [
      { id: "before", title: "Før hjemkomst", items: ["prepare"] },
      { id: "arrival", title: "Velkommen hjem", items: ["door", "evening", "night"] },
      { id: "routine", title: "En hverdag sammen", items: ["routine", "pause"] },
    ],
  },
  {
    id: "arrival",
    title: "Ny hvalp — fra ind ad døren",
    description: "Fra de første forberedelser til en tryg start sammen.",
    chapters: [
      { id: "before", title: "Før hjemkomst", items: ["prepare"] },
      { id: "door", title: "Ind ad døren", items: ["door"] },
      { id: "evening", title: "Første aften", items: ["evening"] },
      { id: "night", title: "Første nat", items: ["night"] },
      { id: "days", title: "De første dage", items: ["toilet"] },
      { id: "weeks", title: "De første uger", items: ["explore"] },
    ],
  },
  {
    id: "puppy",
    title: "Hvalpens hverdag",
    description: "Små begyndelser. Mere kontakt, ro og nysgerrighed.",
    chapters: [
      {
        id: "connection",
        title: "En god forbindelse",
        items: ["name", "settle", "contact"],
      },
      {
        id: "everyday",
        title: "Ud i hverdagen",
        items: ["chew", "walk", "handling"],
      },
    ],
  },
  {
    id: "young",
    title: "Unghundens hverdag",
    description: "Find hinanden igen, når verden trækker.",
    chapters: [
      {
        id: "young",
        title: "Sammen i forandringen",
        items: ["young-brain", "return", "pause"],
      },
    ],
  },
  {
    id: "adult",
    title: "Hverdagen med en voksen hund",
    description: "Gode rutiner og nye vaner, hele livet.",
    chapters: [
      {
        id: "adult",
        title: "En god hverdag sammen",
        items: ["routine", "adult-mat", "alone"],
      },
    ],
  },
];
export const topics = [...new Set(content.flatMap((i) => i.tags))];
export function searchContent(query: string, topic = "") {
  const q = query.trim().toLocaleLowerCase("da");
  const includes = (text: string) => text.toLocaleLowerCase("da").includes(q);
  return content
    .filter((item) => !topic || item.tags.includes(topic))
    .map((item) => ({
      item,
      score: !q
        ? 1
        : includes(item.title)
          ? 4
          : item.tags.some(includes)
            ? 3
            : includes(item.purpose)
              ? 2
              : includes(
                    [
                      ...item.body,
                      ...item.steps,
                      item.equipment,
                      item.place,
                    ].join(" "),
                  )
                ? 1
                : 0,
    }))
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((result) => result.item);
}
