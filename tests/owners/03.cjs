const surfaces={D:"Dagbog",C:"Chat",U:"Udforsk",T:"Træningsplan",R:"Rejse",F:"Fremskridt",P:"Profil",H:"Hjem",W:"Widgets",Ø:"Øvelse"}
const scenes=[
// 1–10
"P Vi er to om Vera og regner med at skiftes ved hjemmearbejdspladsen.",
"H Hvad kan vi nå i pausen mellem to lure?",
"D Jeg vil registrere både luren under skrivebordet og den efter frokost.",
"U Hvilke dele af aleneøvelsen kræver overhovedet at jeg forlader rummet?",
"Ø Vera rejser sig med det samme jeg flytter stolen.",
"T Jeg har kun tid til første øvelse i dag.",
"D Hvor længe var hun vågen inden mødet i går?",
"Ø Vi prøver at bytte pladser, mens hun ligger ved tæppet.",
"P Hvordan inviterer jeg min kæreste til Veras profil?",
"C Hvad gør vi, når hun reagerer på kontorstolen, men ikke på fodtrin?",
// 11–20
"Ø Kan jeg nøjes med at lægge hånden på armlænet i dag?",
"Ø Vera følger efter mig og jeg afbryder midt i forsøget. Hvor gemmer jeg det?",
"C Kan jeg få hjælp til præcis det trin hvor jeg tabte hende i går?",
"F Vi vil sammenligne min kærestes forsøg med mine.",
"U Vi leder efter en lille øvelse til pausen udenfor.",
"Ø Vi prøver to korte forsøg med hver sin person.",
"D I dag sprang vi appen over, mens vi fik besøg.",
"H Hvad tager vi op igen efter den travle søndag?",
"W Kan vi se dagens næste opgave uden at åbne appen?",
"Ø Vera bliver liggende når min kæreste rejser sig.",
// 21–30
"F Hvor gemmer vi forskellen på at rejse sig og at gå et skridt?",
"T Hvilken øvelse kommer efter de første lette forsøg ved skrivebordet?",
"U Vi leder efter et alternativt trin ved døren.",
"R Vi vil huske første gang Vera blev på tæppet da vi byttede plads.",
"P Hvordan lægger jeg næste uges første kontordag i planen?",
"D Min kæreste tager morgenvagten. Jeg mangler tidspunktet for sidste tur.",
"T Jeg er tilbage ved skrivebordet efter frokost og vil udskyde resten.",
"C Hun følger efter ved nøglerne. Hvad var det vi gjorde i går?",
"Ø Jeg vil afbryde da hun piver og fortælle hvorfor.",
"F Viser de fem minutter tid sammen eller tid hun var alene?",
// 31–40
"R Hvordan ser vores første måned ud på tværs af arbejdsdage og weekender?",
"W Første mandag på kontoret. Har min kæreste allerede trænet?",
"T Vi har kun ét hul mellem møderne.",
"Ø Vi tager det lettere forsøg ved stolen.",
"H Under transporten fik vi ikke åbnet appen.",
"U Hvilken øvelse kan vi begge lave på gårdspladsen?",
"F Kan vi vise hvilke uger der gik bedre i stedet for at tælle forsøg?",
"D Vi vil dele dagens lur med den der kommer hjem sidst.",
"Ø Jeg prøver i entreen i stedet for på kontoret.",
"C Hun hopper op da dørtelefonen ringer. Hvordan gemmer jeg situationen?",
// 41–50
"T Vi skal begge ind på arbejde næste uge og leder efter en plads til pasning i kalenderen.",
"Ø Vi afbryder da døren smækker hos naboen.",
"C Hvor finder jeg hjælp til de mislykkede forsøg, jeg ikke har afsluttet?",
"R Vi vil gemme navnet på den hundepasser vi lige har mødt.",
"U Hvilke øvelser kan hundepasseren læse på sin egen telefon?",
"W Jeg vil kun se det vigtigste når jeg er på vej ud.",
"H Første hele dag med passer. Vi åbner ikke appen.",
"D Passeren sender dagens tider i en sms. Kan jeg lægge dem ind for i går?",
"Ø Jeg prøver igen derhjemme i den vante stol.",
"T Kan vi ændre én enkelt travl dag uden at justere hele profilen?",
// 51–60
"U Vi tager en ny øvelse med i gården.",
"Ø Min kæreste prøver samme trin i et andet rum.",
"F Hvordan sorterer jeg resultaterne på rum og person?",
"D Vi skriver kun tisseturene ind i dag.",
"H Vi lukker telefonerne ned på en travl arbejdsdag.",
"C Vi har passet Vera på skift. Kan chatten se hvem der har trænet?",
"T Vi sætter aleneøvelsen først inden eftermiddagens møde.",
"R Første morgen med helt rolige nøgler fortjener en note.",
"F Jeg vil se hvor mange af de seneste forsøg der var lette.",
"P Vi vil beholde to øvelser men have en anden prioritet som nummer to.",
// 61–70
"Ø Hvorfor er det samme første trin tilbage efter to måneder?",
"U Vi leder efter et længere forløb om at være alene hjemme.",
"F Kan jeg se forskellen mellem en pause og et svært forsøg?",
"T Min kæreste skal nå toget og flytter resten af planen.",
"R Vi læser vores første note fra kontoret igen.",
"C Hvad kan jeg vise vores træner om de dage der gik mindre godt?",
"Ø En håndværker kommer. Vi stopper og gemmer ikke øvelsen.",
"W Jeg vil vide hvem der har Vera mens jeg er på et kundebesøg.",
"H Ingen bruger appen i dag. Pasningen er aftalt på sms.",
"D Vi går tilbage til vores fælles kalender til dagens overdragelse.",
// 71–80
"U Vi genbesøger øvelsen om lyde efter arbejdet i opgangen.",
"Ø Kontoret hjemme fungerer igen, men det er straks sværere i entreen.",
"T Vi vil planlægge omkring en arbejdsrejse om fire dage.",
"F Jeg vil dele en oversigt med hundepasseren inden afrejse.",
"R Vi skriver ned hvad der virkede i går.",
"H Jeg er afsted og min kæreste bruger ikke min telefon.",
"H Dagens besked fra min kæreste ligger kun i vores sms-tråd.",
"H Jeg vælger endnu en dag uden at åbne appen.",
"F Hvad er der sket i de tre dage jeg var væk?",
"Ø Vi starter op i samme rum som før rejsen.",
// 81–90
"D Jeg har brug for at se sidste tur inden jeg overtager aftenens pasning.",
"C Hvor meget skal jeg genfortælle efter tre dages fravær?",
"T Kun én af dagens øvelser passer ind mellem møder.",
"Ø Kan vi sammenligne den samme bevægelse med og uden nøgler?",
"F Er de fem minutter et skøn selvom vi stoppede før?",
"U Vi genåbner ro på tæppet som alternativ til kontorøvelsen.",
"R Hvordan viser jeg alle minderne fra kontorstart til nu?",
"T Hvad skal vi prioritere i næste uge hvis det samme trin stadig er let?",
"F Jeg vil se sidste rolige situation ved døren og dele den med min kæreste.",
"R Vi vil beslutte om vi skal fortsætte med appen, når pasningsaftalen ændres."
]
const missed=new Set([17,35,47,55,69,76,77,78])
const extra={4:"alone",8:"settle",10:"name",15:"leash",16:"alone",23:"handling",26:"toilet",36:"recall",51:"socialization",71:"socialization",86:"settle"}
module.exports={
 owner:"Liv og Anders",dog:"Vera",breed:"Cocker spaniel",gender:"Hun",weeks:9,homeDay:1,topics:["Alene hjemme","Ro"],goal:2,household:["no_garden"],family:true,experience:"Min første hund",
 story:"Liv og Anders deler hjemmearbejdet den første måned, skiftes derefter til kontordage og får hjælp fra en hundepasser, når begge er ude.",
 day(n){
 const [key,...text]=scenes[n-1].split(" ")
 const open=!missed.has(n),busy=n>30&&[0,3,4,5].includes((n-1)%7)
 const move=[6,27,33,50,64,83].includes(n)
 const budget=!open||[38,48,70,79,90].includes(n)?0:move||busy||[1,2,12,29,42,67].includes(n)?1:2
 return {open,budget,move,toilet:!open?0:n<16?3:n<=38?2:[48,54,81].includes(n)?1:0,food:open&&n<21?1:0,
 rest:!open?0:[3,7,38].includes(n)?2:n<=5?1:0,need:text.join(" "),surface:surfaces[key],...(extra[n]?{extra:extra[n]}:{}),...(n===60?{newTopics:["Alene hjemme","Gåture"]}:{})}
 },
 result(n,id,attempt,gentle,extra){
 if(id==="alone"){
 if([12,29,42,67].includes(n))return "stop"
 if([5,10,28,32,39,40,49,72,80].includes(n))return "hard"
 if(gentle||n<16||n%7===0)return "okay"
 return "easy"
 }
 if(gentle)return "okay"
 if((id==="leash"||id==="socialization")&&attempt<3)return "hard"
 if(id==="settle"&&[2,8,21,30].includes(n))return "hard"
 return attempt<4||extra?"okay":"easy"
 },
 findings:[
 {day:3,tag:"log",need:"Se de to lure hver for sig.",gap:"To forsøg på at tilføje en lur slår først hvile til og derefter fra. Ingen af tidspunkterne bevares.",fix:"Brug Start lur og Afslut lur med tidspunkter som kan rettes. Gør funktionen valgfri.",evidence:"AstalApp.tsx · log og Dashboard.tsx · Week"},
 {day:9,tag:"sharing",need:"Lade Anders tage over uden at dele login.",gap:"Vi er flere gemmer kun et valg i profilen. Et forsøg har intet felt for personen der trænede.",fix:"Invitér en medtræner med egen adgang og vis hvem der gjorde hvad og hvornår.",evidence:"Profile.tsx · Hvem træner og model.ts · Completion"},
 {day:12,tag:"feedback",need:"Fortælle at Vera fulgte med, og vi derfor stoppede.",gap:"Feedback kræver at man når slutskærmen. Et afbrudt forsøg efterlader ingen observation til næste gang.",fix:"Tilbyd Stop og gem observation med trin og valgfri årsag uden at registrere gennemførelse.",evidence:"Lesson.tsx · onBack og onComplete"},
 {day:22,tag:"progression",need:"Finde næste relevante trin efter flere lette forsøg.",gap:"Øvelsen har fire faste trin. Efter Let gentages standardudgaven, og efter Svært viser appen kun det første trin.",fix:"Gør konkrete situationer til særskilte trin med fagligt validerede valg om gentagelse eller skift. Lad ejeren vælge.",evidence:"knowledge.ts · alone, Lesson.tsx · gentle og model.ts · trainingStatus"},
 {day:30,tag:"tracking",need:"Skelne mellem træningstid sammen og en observeret situation ved døren.",gap:"Øvelsen forklarer forskellen, men fremskridt summerer standardskønnet fem minutter eller ét minut. Der gemmes ingen observation om afstand eller reaktion.",fix:"Mærk tid som anslået træningstid og vis seneste situation, reaktion og valgfri varighed separat uden at belønne længst tid.",evidence:"knowledge.ts · alone.note, model.ts · recordTraining og AstalApp.tsx · minutter"},
 {day:41,tag:"journey",need:"Koordinere pasning på en bestemt kontordag i næste uge.",gap:"Planen viser i dag, i morgen og historik. Ingen fremtidig dato kan knyttes til en aftale.",fix:"Tilføj en enkel ugevisning med navngivne pasningsaftaler adskilt fra træning og en genvej til kalenderen.",evidence:"AstalApp.tsx · planDay og Dashboard.tsx · Week"}
 ],
 verdict:"Jeg ville beholde Asta, hvis vi på under et minut kunne se, hvor vi slap med Vera, og hvem der tager over. Ellers fortsætter vores fælles kalender og sms-tråd med at løse den vigtigste opgave."
}
