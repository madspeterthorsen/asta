const days = [
  // Uge 1
  'Fik Otto for tre uger siden. Jeg vælger Hvalpebid og vil have hjælp til ærmer nu.',
  'Otto bider mig i buksebenet igen. Hvad kan jeg gøre lige nu?',
  'Jeg åbner Stop hvalpebid. Hvorfor skal jeg øve at røre en pote?',
  'Han sover endelig. Jeg vil vide, om hvile betyder at han sover nu eller har sovet.',
  'Jeg har kun tid til at se det korte klip med tæppet.',
  'Det er roligt i stuen. Jeg bruger ingen tid på telefonen.',
  'Jeg har et minut i køkkenet og vil prøve hans navn.',
  // Uge 2
  'Jeg vil kunne åbne guiden om bid med én hånd næste gang.',
  'Jeg har travlt med overtøj og snor og lader telefonen ligge.',
  'Han bider stadig i mit ærme om aftenen. Kan jeg gemme, hvad vi allerede har prøvet?',
  'Jeg vil prøve en enkelt lille opgave fra planen inden arbejde.',
  'Jeg aner ikke, om jeg skal tælle alle vores ture ud, så jeg prøver kun én.',
  'Jeg får en ven på besøg og husker rådet fra sidst.',
  'Jeg vil se om vi er kommet videre med bideriet efter to uger.',
  // Uge 3
  'Jeg har ingen nye spørgsmål i dag.',
  'På en tur har jeg brug for at se de første få skridt i snor.',
  'Jeg har en lang arbejdsdag og dropper appen.',
  'Jeg bruger stadig det, jeg læste om turen i forgårs.',
  'En ven ringer, mens jeg er ved at prøve en øvelse fra dagsplanen.',
  'Jeg vil se, hvor jeg blev afbrudt i går.',
  'Jeg vil prøve indkald i haven hos min bror.',
  // Uge 4
  'Jeg bruger en huskeseddel fra min bror.',
  'Leg med legetøj fylder mere end registrering.',
  'Vi tager den korte tur vi kender.',
  'Jeg glemmer appen, da aftensmaden skal laves.',
  'Min bror passer Otto, og telefonen bliver hos mig.',
  'Vi har gæster hele dagen.',
  'Jeg holder fri fra påmindelser og skærme.',
  // Uge 5
  'Jeg genbruger den sædvanlige vej til parken.',
  'Jeg har en travl morgen og bruger kun én hånd til telefonen.',
  'Jeg prøver et kendt råd uden at slå det op igen.',
  'Jeg er stadig i tvivl om meningen med at gemme små øjeblikke.',
  'Jeg bruger tiden i stuen sammen med Otto.',
  'Jeg lader telefonen ligge i jakken under turen.',
  'Jeg har brug for at se, hvad der findes om lyde ved busstoppestedet.',
  // Uge 6
  'Hvor kan jeg fortsætte efter næsten to uger uden appen?',
  'Otto bider i snørebånd igen. Kan jeg se hvad der virkede sidst?',
  'Jeg afprøver en rutine fra i går uden at notere noget.',
  'Jeg planlægger et kort ærinde og vil forstå aleneøvelsen.',
  'Jeg bruger en note på køleskabet.',
  'Jeg har kun tid til det lette forsøg fra i går.',
  'Jeg skal ud ad døren og vil bare flytte dagens ene øvelse.',
  // Uge 7
  'Jeg følger aftalen fra i går, hvis jeg kan se hvad jeg flyttede.',
  'Jeg hører en podcast på turen og bruger ingen træningsapp.',
  'Jeg ser på en gammel video af Otto.',
  'Jeg taler med en ven om snørebåndene.',
  'Jeg forsøger at huske én konkret ændring fra sidste uge.',
  'Jeg har besøg af min bror hele eftermiddagen.',
  'Jeg holder en dag uden skærm i parken.',
  // Uge 8
  'Jeg har mere brug for en kort pause end endnu en opgave.',
  'Jeg finder en gammeldags kuglepen til huskelisten.',
  'Jeg går min vante tur og prøver en kendt leg.',
  'Jeg har glemt hvor jeg gemte det gamle råd.',
  'Jeg gentager en kort øvelse fra hukommelsen.',
  'Jeg får et spørgsmål om Otto fra en ven.',
  'Jeg savner nem adgang til ét råd, når der er gæster.',
  // Uge 9
  'Otto griber i gæsternes jakker. Hvor er det råd, jeg kunne bruge med det samme?',
  'Jeg kigger på det gamle tæppeklip og afbryder da døren ringer.',
  'Jeg vil se, om det gør en forskel at skifte fokus til kontakt.',
  'Jeg vil prøve dagens forslag, mens vi venter på kaffen.',
  'Jeg lader Otto og telefonen få en stille eftermiddag.',
  'Jeg har ikke brug for at følge et program hver dag.',
  'Jeg drikker kaffe med naboen og har ingen spørgsmål.',
  // Uge 10
  'Jeg har lært første navneøvelse. Er der en ny udgave til udenfor?',
  'Jeg gentager samme lille leg på gårdspladsen uden appen.',
  'Jeg har for travlt til at rette en dagbog.',
  'Jeg går tur et nyt sted med en ven.',
  'Jeg husker et godt råd fra tidligere.',
  'Min arbejdsdag bliver længere end planlagt.',
  'Jeg får ikke brug for hjælp på turen.',
  // Uge 11
  'Jeg har hænderne fulde på vej ud af døren.',
  'Jeg finder en ældre note på køleskabet.',
  'Jeg øver selv i under et minut, mens vandet koger.',
  'Jeg får besøg uden at nå at forberede noget.',
  'Jeg er ikke interesseret i at indhente gamle opgaver.',
  'Jeg går en anden rute og glemmer telefonen.',
  'Jeg taler med en anden hundeejer i gården.',
  // Uge 12
  'Jeg har ingen grund til at åbne appen i dag.',
  'Jeg har brug for at huske hvad der fungerede ved en dør.',
  'Jeg skriver en note på min egen telefon.',
  'Jeg vil kunne komme tilbage uden at starte forfra efter en lang pause.',
  'Jeg har tid til én konkret øvelse ved morgenkaffen.',
  'Jeg lader telefonen oplade under turen.',
  'Jeg vil se hvad der var nyt siden første uge.',
  // Dag 85–90
  'Jeg går en tur med min bror.',
  'Jeg husker at bruge det korte råd i entréen.',
  'Jeg har en travl morgen uden telefon.',
  'Jeg vil se om der er en næste kontaktøvelse.',
  'Jeg har kun tid til en kort leg inden et møde.',
  'Hvilke råd hjalp, når Otto bed, og hvad kan vi gøre næste gang?'
];
const visits={
  1:['Hjem'],2:['Chat'],3:['Udforsk','handling'],4:['Dagbog'],5:['Øvelse','settle'],7:['Øvelse','name'],
  8:['Hjem'],10:['Chat'],11:['Træningsplan',1],12:['Dagbog','toilet'],14:['Fremskridt'],
  16:['Udforsk','leash'],19:['Øvelse',1],20:['Hjem'],21:['Udforsk','recall'],
  35:['Udforsk','socialization'],36:['Rejse'],37:['Chat'],39:['Øvelse','alone'],41:['Øvelse','alone'],42:['Træningsplan'],
  43:['Træningsplan',1],57:['Hjem'],58:['Øvelse','settle'],59:['Profil'],60:['Hjem',1],64:['Træningsplan',1],
  81:['Rejse'],82:['Øvelse',1],84:['Fremskridt'],88:['Træningsplan',1],90:['Chat']
};
module.exports={
 owner:"Jonas",dog:"Otto",breed:"Gravhund",gender:"Han",weeks:11,homeDay:-20,topics:["Hvalpebid"],goal:1,household:["no_garden"],family:false,experience:"Min første hund",
 story:"Jonas henter Asta tre uger efter hjemkomsten, fordi Otto bider i hans tøj. Han har ét minut ad gangen og vil helst slippe for at føre dagbog.",
 day(n){
   const [surface,action]=visits[n]||['Hjem'];
   return {open:!!visits[n],budget:action===1?1:0,move:n===42,toilet:n===12?1:0,food:0,rest:n===4?1:0,
   need:days[n-1],surface,...(typeof action==='string'?{extra:action}:{}),...(n===59?{newTopics:['Kontakt']}:{})}
 },
 result(n,id,attempt,gentle,extra){
   if([3,19,58].includes(n))return 'stop'
   if(n===39||id==='leash'&&attempt===1)return 'hard'
   if(gentle)return 'okay'
   if(id==='name'&&attempt>1||id==='toilet')return 'easy'
   return 'okay'
 },
 findings:[
 {day:1,tag:'relevance',need:'Åbn hjælpen til hvalpebid med det samme.',gap:'Hvalpebid flytter Små tænder frem i anbefalingerne, men med tre uger hjemme og ét dagligt mål bliver den første hovedopgave toilettræning.',fix:'Vis det valgte problem øverst ved første besøg. Tilbyd en kort handling og et frivilligt forløb.',evidence:'AstalApp.tsx · priority og model.ts · startingPlan'},
 {day:3,tag:'progression',need:'Øv situationen hvor Otto hiver i ærmet.',gap:'Stop hvalpebid har en relevant guide, men de to øvelser er tæppe og håndtering, hvor et trin handler om en pote.',fix:'Giv forløbet en kort øvelse knyttet til tøjet og en enkel opfølgning på hvordan det gik.',evidence:'Program.tsx · sequences[6] og knowledge.ts · handling og biting'},
 {day:4,tag:'log',need:'Kunne springe registrering over, når Otto endelig sover.',gap:'Ét tryk giver Noteret og gemmer kun et ja for dagen. Dagbogen kan skjules, men indstillingen kræver Tilpas.',fix:'Tilbyd valget Hjælp når jeg spørger fra start med skjult dagbog og mulighed for at slå den til senere.',evidence:'visual.tsx · Diary og Dashboard.tsx · HomeOverview'},
 {day:19,tag:'feedback',need:'Kunne fortsætte efter telefonen ringer.',gap:'Et forsøg der afsluttes uden gemt vurdering mangler i træningshistorikken.',fix:'Gem en lokal kladde ved lukning. Tilbyd Fortsæt eller Start forfra ved næste åbning.',evidence:'Lesson.tsx · step og AstalApp.tsx · finish'},
 {day:64,tag:'progression',need:'Byg videre på navnetræning i et andet miljø.',gap:'Ét dagsmål og Kontakt beholder navnetræning. Flere lette vurderinger åbner ingen ny variant.',fix:'Efter gentagen let feedback kan ejeren vælge et nyt miljø eller beholde samme niveau.',evidence:'model.ts · nextOrder og trainingStatus'},
 {day:90,tag:'help',need:'Find det råd der hjalp sidst med ærmerne.',gap:'En guide kan gemmes, men træningshistorikken mangler en vurdering af selve rådet. Den lokale chat matcher ordene i spørgsmålet.',fix:'Tilbyd Virkede det? på rådet. Genvis kun sidst nyttige råd og situation når ejeren selv vil gemme det.',evidence:'advisor.ts · advise og model.ts · Data.saved'}
 ],
 verdict:'Jeg ville vende tilbage, hvis Asta kunne finde det ene råd der hjalp sidste gang, også efter tre ugers pause. Et dagligt flueben er ikke grund nok for mig.'
}
