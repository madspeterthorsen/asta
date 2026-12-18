const surface={P:"Profil",H:"Hjem",R:"Rejse",T:"Træningsplan",F:"Fremskridt",D:"Dagbog",C:"Chat",U:"Udforsk",W:"Widgets",Ø:"Øvelse"}
const scenes=[
// 1–14
"P Jeg opretter Frida og angiver, at katten Otto allerede bor her.",
"H Hvad skal være klart inden afhentningen om tretten dage?",
"C Hvordan forbereder jeg Otto på en hvalp?",
"U Jeg leder efter en huskeliste til køreturen fra opdrætteren.",
"H Jeg køber udstyr og åbner ikke appen.",
"R Jeg vil markere, at sovepladsen er klar.",
"T Kan jeg se en prøve på den første dag, før jeg vælger antal øvelser?",
"W Jeg vil hellere se dage til afhentning end en tom træningsuge.",
"U Jeg læser om den første nat og vil gemme guiden.",
"H Kan jeg finde gårsdagens guide uden at søge?",
"H Jeg får billeder fra opdrætteren og bruger ikke appen.",
"C Hvor placerer jeg kattens ting, når Frida kommer?",
"R Hvad mangler jeg at forberede i morgen?",
"H Jeg pakker bilen og vil krydse det sidste af.",
// 15–28
"P Vi er kommet hjem. Jeg vil bekræfte datoen med én hånd.",
"D Jeg forsøger at notere to lure og finde det seneste opvågningstidspunkt.",
"Ø Jeg har tæppet fremme og vil se videoen lydløst.",
"C Otto bliver på toppen af reolen. Hvor finder jeg hjælp til det?",
"Ø Jeg prøver navnet i stuen, mens Otto er i køkkenet.",
"D Jeg vil koble en tissetur til en lur fra tidligere i dag.",
"F Jeg vil se, hvilke dage jeg har gemt en lur.",
"Ø Jeg vil prøve en øvelse, før vi tager på første besøg.",
"T En besøgende afbryder os. Hvad kan flyttes til i morgen?",
"H Jeg har gæster hele dagen og springer appen over.",
"U Jeg leder efter en øvelse om børstning.",
"R Jeg vil gemme mindet om den første stille aften med begge dyr.",
"Ø Jeg prøver at kalde på Frida fra gangen.",
"C Hvad gør jeg, når Frida opgiver godbidden ved døren?",
// 29–42
"U Jeg vil se, om der er en øvelse med line i gården.",
"F Jeg vil vide, hvad Frida er blevet tryggere ved siden hjemkomsten.",
"Ø Jeg undersøger et kort forsøg med en lukket dør.",
"D Jeg vil se sidste måltid og sidste tur ved siden af hinanden.",
"H Arbejdsdagen trækker ud. Jeg åbner ikke appen.",
"T Jeg vil flytte den sidste øvelse til en fridag.",
"P Jeg ændrer førsteprioritet til socialisering, fordi vi skal mere ud.",
"Ø Jeg vil gemme forskellen mellem en cykel og en knallert som to oplevelser.",
"C Frida kigger efter Otto i stedet for at kigge på mig.",
"R Jeg vil se en uge med hjemlige og udendørs oplevelser hver for sig.",
"H Jeg er optaget af et familiebesøg og bruger ikke appen.",
"U Jeg søger efter øvelser med gæster i entréen.",
"Ø Jeg prøver tæppet i et andet rum.",
"F Jeg vil genfinde dagen med knallerten og det konkrete udfald.",
// 43–56
"T Jeg har kun tid til første punkt før arbejde.",
"Ø Frida går væk under en øvelse. Kan jeg gemme, hvor vi stoppede?",
"C Jeg vil spørge om det ufærdige forsøg fra i går.",
"H Vi er på udflugt uden telefonen.",
"U Jeg leder efter en variant af miljøtræning til indendørs brug.",
"R Jeg vil gemme min første træning hos min søster.",
"F Jeg vil sammenligne denne weekend med sidste weekend.",
"W Jeg vil tjekke, hvad der mangler, inden jeg tager hjemmefra.",
"H Jeg lader telefonen ligge under dagens tur.",
"Ø Jeg gentager øvelsen på et velkendt sted i gården.",
"Ø En cykel tættere på end sidst får os til at stoppe.",
"T Hvilken del af gårsdagens øvelse vil planen gentage?",
"R Jeg vil huske den første afslappede eftermiddag med Otto og Frida.",
"F Kan jeg se både vores forsøg og det, der gik godt?",
// 57–70
"P Jeg skruer ned til ét punkt om dagen i en travl periode.",
"H Jeg springer over i dag på grund af arbejde.",
"T Jeg vil have en kort øvelse, der passer til regnvejr.",
"Ø Jeg vil prøve at følge den nye plan på en kendt rute.",
"H Jeg bruger ikke appen på rejsedagen.",
"H Telefonen ligger i tasken hele dagen.",
"R Jeg vil finde tilbage efter to dage uden træning i appen.",
"Ø Jeg gentager miljøtræning ved en butik.",
"C Hvorfor står der stadig miljøtræning, når jeg har valgt let?",
"U Jeg vælger selv en øvelse om kontakt i stedet for den faste.",
"F Jeg vil se, hvor ofte jeg vælger noget uden for planen.",
"H Jeg klarer hverdagen uden at åbne appen.",
"W Hvilket andet emne kan jeg vælge fra oversigten?",
"R Jeg vil se mine egne minder samlet omkring katten.",
// 71–84
"Ø Jeg prøver det kendte sted igen efter en pause.",
"H På besøg har jeg ikke brug for at åbne appen.",
"P Jeg sætter fokus på gåture og kontakt i stedet.",
"T Hvilke af mine nye ønsker får plads ved ét punkt om dagen?",
"Ø Jeg vil skelne en stille gade fra myldretid.",
"C Hvordan finder jeg sidste forsøg med kontakt omkring andre hunde?",
"H Jeg bruger kun mine egne noter i dag.",
"U Jeg prøver selv indkald igen fra biblioteket.",
"R Jeg vil tilføje et minde fra en tidligere dato.",
"F Jeg leder efter udvikling i gåture siden uge fem.",
"H Jeg holder en skærmfri eftermiddag.",
"Ø Jeg ser efter næste variant af løs line.",
"T Jeg vil have plads til kontakt i samme uge uden at hæve målet.",
"H En familietur tager hele dagen.",
// 85–90
"R Jeg vil markere, at Frida nu selv lægger sig, når Otto går forbi.",
"D Jeg vil finde tiden mellem de første to lure fra dag 16.",
"H Jeg prioriterer en tur uden telefon i dag.",
"F Hvilke mål har vi nået ud over antal træningsdage?",
"T Jeg vil planlægge næste uge ud fra det, vi har lært.",
"R Jeg vil vælge et nyt mål for næste måned og se vores første tre måneder."
]
const off=new Set([5,11,24,33,39,46,51,58,61,62,68,72,77,81,84,87])
const extras={17:"settle",19:"name",20:"toilet",22:"socialization",25:"handling",27:"recall",29:"leash",31:"alone",41:"settle",66:"name",78:"recall"}
module.exports={
owner:"Freja",dog:"Frida",breed:"Bichon havanais",gender:"Hun",weeks:6,homeDay:15,topics:["Ro","Socialisering"],goal:2,household:["cats"],family:false,experience:"Min første hund",story:"Freja har to uger til at gøre hjemmet klar og vil følge de første møder mellem Frida og katten Otto.",
day(n){
 const row=scenes[n-1],open=!off.has(n),here=open&&n>=15,early=n<23
 const d={open,budget:!here||n===15?0:n>=57||extras[n]||[16,18,23,34,43,44].includes(n)?1:2,move:[23,34,43].includes(n),
 toilet:!here?0:early?2+n%3:n<35?n%3:0,food:!here?0:early?1+n%2:n<35?1:0,rest:!here?0:({16:2,17:1,18:3,20:2,21:1,26:1,32:1}[n]||0),
 need:row.slice(2),surface:surface[row[0]]}
 if(extras[n])d.extra=extras[n]
 if(n===35)d.newTopics=["Socialisering","Ro"]
 if(n===57)d.newGoal=1
 if(n===73)d.newTopics=["Gåture","Kontakt"]
 return d
},
result(n,id,attempt,gentle,extra){
 if(n===44||n===53||n===18&&id==="settle")return "stop"
 if(id==="socialization"&&[22,36,64].includes(n))return "hard"
 if(gentle)return "okay"
 if(["alone","handling","leash","socialization"].includes(id)&&attempt<=2)return "hard"
 if(id==="settle"&&attempt===1)return "hard"
 if(id==="leash"&&n===75)return "hard"
 return attempt<5||n%9===0?"okay":"easy"
},
findings:[
{day:2,tag:"journey",need:"Vide, hvad jeg kan nå før afhentning.",gap:"Før hjemkomst fører hovedkortet til Den første nat. Milepælen kræver en gennemført øvelse, mens dagsplanen er tom.",fix:"Vis en nedtælling og en tjekliste med egne punkter, som kan afsluttes før hjemkomst.",evidence:"AstalApp.tsx · start og dayIds, Dashboard.tsx · Memories"},
{day:3,tag:"help",need:"Gøre hjemmet klar til både kat og hvalp.",gap:"Profilen har et kattevalg. Den lokale chat har hverken et katteemne eller en særlig velkomst til husstande med kat.",fix:"Vis en fagligt gennemgået guide om kat og hvalp og lad den være et chatforslag, når Katte er valgt.",evidence:"Profile.tsx · homes, advisor.ts · greeting og emnesøgning"},
{day:15,tag:"navigation",need:"Bekræfte hjemkomsten uden at gennemgå min profil igen.",gap:"Vi er kommet hjem åbner redigering fra trin ét. Forventet og faktisk dato er adskilt.",fix:"Foreslå dagens dato i en lille dialog med mulighed for at rette eller udsætte og åbn dagens plan efter bekræftelse.",evidence:"AstalApp.tsx · setEditing, Profile.tsx · ProfileWizard"},
{day:16,tag:"log",need:"Se hvornår Frida vågnede efter anden lur.",gap:"Andet tryk slår dagens hvile fra. Der er intet tidspunkt eller antal lure.",fix:"Brug Start lur og Afslut lur samt muligheden for at tilføje en afsluttet lur bagud i tid.",evidence:"AstalApp.tsx · log, model.ts · Diary"},
{day:36,tag:"tracking",need:"Huske hvilke lyde Frida mødte, og hvordan hun reagerede.",gap:"Miljøtræning er én aktivitet. Resultatet gemmer ingen situation, selv om øvelsen nævner forskellige indtryk.",fix:"Tillad en valgfri mærkat og kort reaktion efter hvert forsøg, som kan genfindes i rejsen.",evidence:"knowledge.ts · socialization, model.ts · Completion"},
{day:83,tag:"progression",need:"Skifte mellem gåtur og kontakt uden at fordoble dagsmålet.",gap:"Med ét punkt og to genkendte fokusområder har første fokus hele pladsen på normale dage.",fix:"Fordel valgte emner over en uge og vis næste planlagte kontaktdag.",evidence:"model.ts · startingPlan og nextOrder"}],
verdict:"Den første nat er et godt udgangspunkt. Min grund til at vende tilbage ville være at kunne følge konkrete fremskridt med Otto og vælge næste lille opgave."
}
