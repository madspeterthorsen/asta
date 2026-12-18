const surfaces={P:"Profil",D:"Dagbog",C:"Chat",U:"Udforsk",T:"Træningsplan",R:"Rejse",F:"Fremskridt",H:"Hjem",W:"Widgets",Ø:"Øvelse"}
const scenes=[
"P Jeg vil vælge indkald og løs line som mine to faste mål.",
"Ø Vi prøver navnet i bryggerset med døren til haven åben.",
"D Jeg har ført en formiddagslur i køkkenet og vil nu gemme den næste i bryggerset.",
"U Jeg leder efter en kort øvelse til den indhegnede have.",
"C Hvordan starter jeg indkald i haven med fugle på græsset?",
"D Jeg vil skelne en tur ud i haven fra en vellykket tissetur.",
"Ø Jeg vil vænne Sif til, at selen kommer frem.",
"T Vejret har ændret sig. Kan vi flytte dagens sidste opgave?",
"U Jeg vil se, hvilke dele af aleneøvelsen jeg kan lave i køkkenet.",
"H Jeg vil have tæppet klar, når naboen kommer forbi.",
"R Jeg vil huske Sifs første møde med traktoren fra gårdspladsen.",
"F Hvor ofte har vi faktisk prøvet indkald?",
"W Kan jeg se dagens opgave uden at åbne appen i regnen?",
"C Hvordan får jeg kontakt ved havelågen, når en bil passerer?",
"Ø Sif trækker for første gang ude ved stien. Jeg tager en kort runde.",
"D Jeg vil finde tidspunktet for sidste tur ud før bilturen.",
"U Hvilke øvelser kan jeg finde igen uden dækning ved skoven?",
"C Mit signal forsvinder på grusvejen. Kan jeg gemme spørgsmålet om cyklister til senere?",
"P Jeg vil tjekke, om træningen er gemt efter den tur.",
"F Kan jeg se forskel på indkald fra græs og grus?",
"T I morgen kører vi til byen. Hvad kan jeg pakke af øvelser?",
"Ø Den første bytur slutter ved en støjende parkeringsplads, inden vi når til belønningen.",
"F Jeg vil se det afbrudte forsøg fra i går.",
"Ø Indkald fungerer hjemme igen efter turen.",
"C Hvordan bruger jeg løs line ved en stille sidevej?",
"T Jeg vil vælge et lettere forsøg ved vejen og beholde det normale hjemme.",
"R Jeg vil huske vejen, hvor Sif hørte en bus for første gang.",
"U Jeg vil finde den samme guide som under første bytur.",
"Ø Vi er ved byens udkant igen og prøver miljøtræningen.",
"D Jeg prøver at notere to pauser efter dagens besøg.",
"H Hvad skal vi bygge videre på fra den første måned?",
"F Kan jeg sammenligne hvor let snoren var i haven og i byen?",
"U Jeg leder efter en ny version af indkald med en distraktion.",
"Ø Jeg vil træne, mens min nabo arbejder bag hegnet.",
"W Jeg vil kunne starte mit gemte indkald fra telefonens forside.",
"Ø Jeg vil notere, at Sif kunne gå i løs line ved en parkeret bil.",
"R Første besøg på en rolig villavej skal i minder.",
"T Jeg planlægger næste weekend og vil have to øvelser klar til turen.",
"C Hvilken øvelse passer til forbipasserende barnevogne?",
"Ø Jeg vil måle, om et indkald var lettere tæt på huset.",
"F Hvor mange indkald lykkedes ved første forsøg?",
"H Kan dagens øvelser skiftes ud, når vejen er spærret?",
"Ø Ved torvet gentager jeg forsøget med en bus længere væk.",
"F Hvordan gik det på de tre sidste byture?",
"T Jeg vil sætte indkald ind fast i stedet for navnetræning.",
"C Hvorfor er indkaldet sværere med vinden hen over marken?",
"D Jeg noterer kun det måltid, der lå før turen.",
"U Jeg vil hente en kort liste med øvelser til sommerhuset.",
"W Jeg tjekker den næste øvelse ude på terrassen.",
"Ø På en ny sti går Sif i stå ved en løber, og vi afbryder.",
"R Jeg vil gemme stedet, hvor vi sidst lykkedes.",
"T Jeg vil se, om næste bytur kan begynde med min sidste lette opgave.",
"H Efter en pause vil jeg finde tilbage til planen.",
"F Hvorfor ser en kort gentagelse og en hel træning ens ud i oversigten?",
"Ø Vi prøver indkald i en anden indhegnet have.",
"C Kan jeg få hjælp til vores seneste problem ved torvet?",
"Ø Sif møder samme bus som sidst. Hvordan gik det dengang?",
"F Jeg vil skille forsøg på villavejen fra dem på torvet.",
"R Jeg vil se februar samlet med mine egne noter.",
"T Vi går ind i tredje måned og jeg vil vælge nye udfordringer.",
"U Jeg leder efter et indkaldstrin ud over få skridt.",
"H Hvad er det næste efter flere lette forsøg?",
"Ø Vi vil bruge indkald ved en ny havelåge.",
"Ø På bytur vil jeg gentage samme snorøvelse som sidste lørdag.",
"D Jeg vil kunne se, hvor længe Sif sov efter den tur.",
"C Hvordan finder jeg mit tidligere spørgsmål om vinden?",
"F Jeg vil se vores bedste forsøg fra indhegningen.",
"T Denne uge bliver travl. Jeg vil planlægge to dage helt uden opgaver.",
"W Jeg vil se, om gårsdagens flyttede opgave er kommet med.",
"Ø Jeg har kun tid til en kort øvelse på gårdspladsen.",
"R Jeg vil notere det første rolige besøg ved en butik.",
"U Findes der en samlet tur med kontakt, indkald og løs line?",
"P Kan jeg vælge indkald som nyt fokus nu?",
"H Jeg vil genoptage træningen efter to dage uden app.",
"F Har vi trænet indkald oftere end navnetræning?",
"C Hvor ser jeg, om jeg skal gentage eller gå videre?",
"T Jeg vil selv vælge de to opgaver til byen i morgen.",
"Ø Jeg prøver at gå den samme strækning ved torvet som i februar.",
"R Jeg vil knytte dagens minde til den øvelse, vi trænede.",
"F Kan jeg sammenligne første og sidste bytur med løs line?",
"Ø Indkaldet sidder i haven. Jeg leder efter en ny variant.",
"H Hvad er blevet lettere siden starten?",
"U Jeg vil samle øvelser til en weekend uden stabilt net.",
"W Kan jeg se et gemt forløb fra min hjemmeskærm?",
"Ø En cyklist afbryder vores sidste forsøg ved stien.",
"F Jeg vil beskrive, hvorfor jeg stoppede i går.",
"T Jeg vil flytte et forsøg tilbage til haven.",
"C Hvilken af vores øvelser skal jeg tage med til hundetræning?",
"R Jeg vil samle de steder, hvor vi har haft en god oplevelse.",
"F Jeg vil vise træneren, hvad der lykkes i haven, og hvad der stadig er svært i byen."
]
const towns=[22,29,36,43,50,57,64,71,78,85]
const closed=[8,13,28,37,42,49,51,52,60,68,69,72,73,83,84]
const extras={2:"name",4:"recall",5:"recall",6:"toilet",7:"handling",9:"alone",10:"settle",11:"socialization",15:"leash",20:"recall",22:"leash",24:"recall",29:"socialization",33:"recall",34:"recall",36:"leash",40:"recall",43:"leash",46:"recall",50:"leash",55:"recall",57:"socialization",61:"recall",63:"recall",64:"leash",70:"recall",71:"socialization",78:"leash",81:"recall",85:"leash",87:"recall"}
module.exports={
 owner:"Rikke",dog:"Sif",breed:"Dansk-svensk gårdhund",gender:"Hun",weeks:9,homeDay:1,topics:["Gåture","Kontakt"],goal:2,household:[],family:false,experience:"Jeg har haft hund før",
 story:"Rikke bor på en gård med indhegnet have og ujævnt mobilsignal og vil kunne tage indkald og løs line med fra gården til byen.",
 day(n){
 const [code,...parts]=scenes[n-1].split(" "),open=!closed.includes(n)
 const budget=!open||[18,22,30,50,85].includes(n)?0:extras[n]||n%6===0||n>65&&n%3===0?1:2
 return {open,budget,move:open&&budget<2&&[12,18,24,30,45,54,67,70,77,87].includes(n),toilet:open&&n<17?2+(n%3):0,food:open&&(n<=12||n===47)?1:0,rest:open?([3,30,65].includes(n)?2:[2,6,9,16].includes(n)?1:0):0,need:parts.join(" "),surface:surfaces[code],...(extras[n]?{extra:extras[n]}:{})}
 },
 result(n,id,attempt,gentle,extra){
 if(towns.includes(n)&&["leash","socialization","name"].includes(id)){
 if([22,50,85].includes(n))return "stop"
 return n<45?"hard":n===78?"easy":"okay"
 }
 if(id==="recall")return [5,34,46,55].includes(n)?"hard":attempt<4||gentle?"okay":"easy"
 if(id==="leash")return [15,25,39].includes(n)?"hard":gentle||n<16?"okay":"easy"
 if(["alone","handling"].includes(id)&&attempt===1)return "hard"
 return attempt<3?"okay":"easy"
 },
 findings:[
 {day:1,tag:"relevance",need:"Vælge indkald og løs line som konkrete mål.",gap:"Kontakt giver navnetræning i startplanen. Indkald findes i biblioteket og rotationen, men kan ikke vælges som fokus.",fix:"Vis konkrete øvelser under Kontakt og lad ejeren vælge en fast favorit til planen.",evidence:"Profile.tsx · focusOptions og model.ts · startingPlan"},
 {day:3,tag:"log",need:"Registrere to forskellige lure.",gap:"Andet tryk slår dagens hvilemarkering fra. Hverken tidspunkt eller antal bevares.",fix:"Lad hver lur have et starttidspunkt og en valgfri afslutning. Vis sidste lur og en tydelig fortrydelse.",evidence:"AstalApp.tsx · log og model.ts · Diary"},
 {day:18,tag:"access",need:"Gemme et spørgsmål på grusvejen og tage det op igen hjemme.",gap:"Chatten kan svare lokalt, men kladden og samtalen ligger i komponentens tilstand. Spørgsmålet kan gå tabt, når chatten lukkes.",fix:"Gem en lokal kladde med øvelsens navn og lad ejeren selv sende den senere.",evidence:"useConversation.ts · draft, turns og send"},
 {day:22,tag:"feedback",need:"Huske at byturen blev afbrudt ved parkeringspladsen.",gap:"Ved lukning forlades øvelsen. Der findes ingen status for afbrudt forsøg i træningshistorikken.",fix:"Tilbyd Gem forsøg med en kort årsag, uden at tælle det som gennemført.",evidence:"AstalApp.tsx · back og finish samt model.ts · Completion"},
 {day:32,tag:"tracking",need:"Se om løs line også lykkes i byen.",gap:"Træningen har dato og sværhedsgrad, men mangler sted. En let runde i haven kan blive seneste svar og skjule behovet for et lettere byforsøg.",fix:"Tilføj frivillige mærker for have, sti og by. Vis seneste forsøg i samme miljø, før en øvelse starter.",evidence:"model.ts · trainingStatus og Dashboard.tsx · Practice"},
 {day:61,tag:"progression",need:"Gå videre efter mange lette indkald hjemme.",gap:"Indkald har en fast serie på fire trin. Svært forkorter næste forsøg, mens Let fører tilbage til samme serie.",fix:"Lad en træner beskrive næste variant, og tilbyd den efter lette forsøg i et valgt miljø. Behold muligheden for at gentage.",evidence:"knowledge.ts · recall, Lesson.tsx · gentle og model.ts · trainingStatus"}
 ],
 verdict:"Rikke kan bruge de korte øvelser på gården. Appen mister værdi, hvis hun stadig skal bruge telefonens noter for at huske, hvad der skete nær torvet."
}
