const surfaces = {D:"Dagbog",C:"Chat",U:"Udforsk",T:"Træningsplan",R:"Rejse",F:"Fremskridt",P:"Profil",H:"Hjem",W:"Widgets",Ø:"Øvelse"};
// 13 uger, start fredag. X er en dag uden app.
const scenes = [
[
"R På min første dag med Selma er hun allerede 19 uger. Hvor finder jeg vores første dage?",
"P Jeg oplyser, at Selma har skiftet hjem. Bliver det afspejlet i planen?",
"D Jeg vil skelne mellem to lure efter lyde i gården og se deres varighed.",
"U Jeg vil se, om Selma reagerer på sit navn i det nye køkken.",
"Ø En ladcykel rasler gennem porten. Vi går hjem midt i miljøtræningen.",
"C Hvordan finder jeg det sted i øvelsen, hvor vi stoppede i går?",
"U Jeg leder efter de små signaler før en tissetur i det nye hjem."
],[
"T Jeg vil vælge en enkelt opgave på en dag med håndværkere.",
"Ø Jeg prøver tæppet i stuen med døren til gangen lukket.",
"X Formiddagen går med besøg fra den tidligere ejer.",
"F Kan jeg se forskel på indendørs og udendørs forsøg?",
"U Jeg vil se, hvad håndtering indebærer, før jeg finder børsten.",
"H Jeg ser efter en måde at erstatte dagens tur med en opgave i stuen.",
"D Vil gemme en lur, der begyndte i går aftes."
],[
"U Jeg søger efter lineøvelser til det lille stykke vej ved porten.",
"C Hvad gør jeg, hvis Selma er utryg ved cykler, men ikke ved biler?",
"X Jeg lader telefonen blive i lommen.",
"Ø Ingen stor trafik i gården i dag. Jeg vil huske tidspunktet.",
"R Jeg gemmer den første rolige morgen i gården som et minde.",
"U Jeg leder efter et indkald, jeg kan afprøve indendørs.",
"T Jeg vil flytte dagens sidste opgave til en anden dag."
],[
"U Jeg åbner aleneøvelsen for at vurdere det første trin.",
"D Jeg glemte at notere et måltid i går og vil rette det.",
"W Jeg vil kun se det næste lille skridt på forsiden.",
"Ø Jeg prøver miljøtræning samme sted som sidste uge.",
"F Hvor finder jeg noten om gården fra sidste uge?",
"X Jeg tager en dag uden plan.",
"P Jeg ændrer dagsmålet for at få færre forslag på én gang."
],[
"H Hvor er dagens forslag om ro blevet af?",
"C Kan jeg vælge både socialisering og ro med én øvelse hver dag?",
"Ø En varebil lukker bagdøren tæt på. Jeg afslutter forsøget.",
"T Jeg søger et alternativ til miljøtræning på en regnvejrsdag.",
"X Appen bliver ikke åbnet under weekendbesøget.",
"F Vil se hvor mange gange vi har øvet i gården.",
"U Vi vælger selv tæppet fra biblioteket."
],[
"R Jeg leder efter et nyt mål for den anden måned sammen.",
"Ø Jeg prøver kun første del af øvelsen ved porten.",
"H Jeg vil vælge dagens sted, før jeg starter.",
"C Kan jeg bede appen om at huske en bestemt afstand til cykelstien?",
"X Ingen telefon på turen i dag.",
"T Jeg flytter forslaget, mens de lægger asfalt i gården.",
"F Hvilke af de seneste forsøg endte roligt?"
],[
"Ø Jeg sammenligner en cykel på modsatte fortov med en i porten.",
"D Vil gemme en kort lur efter et besøg og en længere om eftermiddagen.",
"U Jeg finder hjælp til nye lyde i opgangen.",
"X Jeg står med hænderne fulde på vej ud.",
"W Jeg vil se dagens valg uden at starte øvelsen.",
"C Hvilke øvelser har vi gennemført i denne uge?",
"P Jeg sætter dagsmålet op til to igen."
],[
"R Nu er Selma 26 uger. Hvad betyder unghundetiden for vores eget forløb?",
"Ø Jeg prøver navnet efter en lyd fra gaden.",
"T Hvordan bytter jeg forslaget ud med en kendt øvelse?",
"U Jeg søger efter hunde bag hegn.",
"F Jeg vil gemme forskellen mellem to møder med den samme hund.",
"X Ingen app på familiebesøg.",
"H Jeg vil se en kort oversigt efter afbrydelsen."
],[
"D Jeg ser tilbage på de første uger med Selma.",
"Ø Vi går hjem igen før sidste trin, da en knallert starter.",
"C Hvordan finder jeg et tidligere forsøg, jeg stoppede midt i?",
"U Vi prøver indkald i et velkendt rum.",
"T Jeg vil beholde en aftale med mig selv om en rolig dag i morgen.",
"X Jeg åbner ikke appen i dag.",
"F Hvad tæller som en træningsdag, når vi afbryder?"
],[
"H Jeg vil prioritere tæppet i en uge med byggestøj.",
"P Jeg ændrer rækkefølgen på vores to fokusområder.",
"Ø Jeg åbner tæppeøvelsen for at huske den første bevægelse.",
"R Kan jeg knytte en milepæl til selv at opsøge tæppet?",
"D Jeg vil kunne skelne en stille pause fra søvn.",
"X Dagen bruges på at flytte møbler.",
"U Jeg søger efter støj på trappen."
],[
"Ø Jeg går tilbage til gården efter en uge med indendørs fokus.",
"F Jeg vil sammenligne dagens tur med den første ved porten.",
"T Jeg vil lægge en bestemt øvelse på lørdag.",
"X Vi får gæster og åbner ikke appen.",
"U Jeg søger efter en kort øvelse ved cykelstien.",
"Ø Jeg bruger samme snor i en ny gård.",
"C Kan jeg få hjælp til at beskrive, hvorfor netop den tur gik godt?"
],[
"R Jeg leder efter alle minder fra gården.",
"D Jeg har glemt, hvornår jeg trykkede på måltid.",
"H Hvorfor dukker samme råd om hvalpebid stadig op?",
"X Jeg springer registreringen over.",
"F Jeg vil se, hvor vi oftest stoppede de seneste to måneder.",
"Ø Jeg prøver at genkende det øjeblik, hvor Selma selv kigger tilbage.",
"W Jeg vil se dagens vigtigste mål frem for det samlede antal."
],[
"T Jeg vil planlægge den næste uge ud fra de rolige forsøg.",
"X Vi er ude af byen uden brug af appen.",
"U Jeg vender tilbage til den samme miljøøvelse efter turen.",
"C Kan jeg dele vores observationer fra de tre måneder med en træner?",
"R Jeg gemmer et minde om en rolig tur forbi porten.",
"F Hvad er blevet lettere siden hjemkomsten, og hvad bør vi gentage?"
]].flat();
const extras={4:"name",7:"toilet",9:"settle",12:"handling",15:"leash",20:"recall",22:"alone",25:"socialization",35:"settle",51:"name",60:"recall",71:"socialization",76:"leash",87:"socialization"};
module.exports={
owner:"Malene",dog:"Selma",breed:"Shetland sheepdog",gender:"Hun",weeks:19,homeDay:1,topics:["Socialisering","Ro"],goal:2,household:["no_garden"],family:false,experience:"Jeg har haft hund før",background:"yes",
story:"Malene overtager en 19 uger gammel hvalp fra en anden familie og vil kende forskel på de steder i byen, hvor Selma bliver utryg, og dem, hvor hun falder til.",
day(n){
 const row=scenes[n-1],open=row[0]!=="X",move=[1,8,21,32,41,52,61].includes(n);
 const budget=!open||[1,32,41,57,79,85].includes(n)?0:n===58||extras[n]||move||n<=7||n>=28&&n<49||n%3===0?1:2;
 return {open,budget,move,toilet:open&&n<18? n%3+1:0,food:open&&(n<16||n===79)?1:0,rest:[3,44].includes(n)?2:[2,6,9,14,68].includes(n)?1:0,need:row.slice(2),surface:surfaces[row[0]]||"Hjem",...(extras[n]?{extra:extras[n]}:{}),...(n===28?{newGoal:1}:n===49?{newGoal:2}:n===65?{newTopics:["Ro","Socialisering"]}:{})}
},
result(n,id,attempt,gentle,extra){
 if(id==="socialization"){
  if([5,31,58].includes(n))return "stop";
  if(n<=7||[16,24,39,43,54,71].includes(n)) return "hard";
  if(gentle||n<40||n%4===0)return "okay";
  return "easy";
 }
 if(id==="leash"||id==="alone")return n<29||n===76?"hard":"okay";
 if(id==="handling"&&attempt===1)return "stop";
 if(id==="settle"&&n===64)return "hard";
 return attempt<=2||gentle?"okay":"easy";
},
findings:[
 {day:1,tag:"journey",need:"Kunne begynde vores første dag sammen, selv om Selma er 19 uger.",gap:"Rejsen viser På opdagelse. De første dage hjemme ligger bag Se hele rejsen og har allerede et flueben alene på grund af alder.",fix:"Vis dag siden hjemkomst ved siden af alder. Giv første hjemkomst sit eget aktive kort og lad ejeren markere det afsluttet.",evidence:"visual.tsx · Journey, current, start og past"},
 {day:2,tag:"relevance",need:"Lade hjemskiftet præge den første uge.",gap:"Profilvalget om tidligere hjem indgår hverken i startplanen eller den næste dags rækkefølge.",fix:"Spørg, hvilke situationer den nye ejer kender fra den tidligere familie. Lad ejeren vælge en rolig opstart og ændre den senere.",evidence:"Profile.tsx · background og model.ts · startingPlan og nextOrder"},
 {day:3,tag:"log",need:"Se hvornår Selma faldt i søvn efter to møder med gårdens lyde.",gap:"To tryk efter to lure efterlader ingen hvilemarkering. Varigheden og situationen går tabt.",fix:"Gør Lur til en valgfri hændelse med start og slut, mulighed for efterregistrering og en kort note.",evidence:"AstalApp.tsx · log og Dashboard.tsx · Week"},
 {day:5,tag:"feedback",need:"Registrere at vi gik hjem, da ladcyklen kom.",gap:"Øvelsen nævner at gå hjem ved utryghed. Lukker jeg midt i den, mangler forsøget i historikken.",fix:"Tilbyd Vi stoppede her med valgfrit stikord. Gem trinnet særskilt fra gennemført og giv en genvej til det næste gang.",evidence:"knowledge.ts · socialization, Lesson.tsx · onBack og AstalApp.tsx · finish"},
 {day:29,tag:"progression",need:"Skifte mellem ro og miljø med ét dagsmål.",gap:"Første valgte emne optager den eneste faste plads. Rotation får ingen plads, selv efter mange lette forsøg.",fix:"Vis en mulighed for at skifte mellem de valgte emner og en genvej til at bytte dagens øvelse.",evidence:"model.ts · nextOrder, priority og keep"},
 {day:43,tag:"tracking",need:"Sammenligne reaktionen på en cykel i porten og på den anden side af vejen.",gap:"Miljøtræningen beskriver afstand. En gennemførelse gemmer kun øvelse, dato, vurdering og normtid. Minder er adskilt fra forsøget.",fix:"Lad ejeren tilføje sted, indtryk og oplevet afstand til forsøget. Vis seneste lignende forsøg før start.",evidence:"model.ts · Completion og recordTraining, Dashboard.tsx · Memories"}
],
verdict:"Malene ville vende tilbage for at finde den situation, som lykkedes sidst. En lang række ens miljøøvelser uden sted og omstændigheder gør hendes egne noter mere nyttige."
};
