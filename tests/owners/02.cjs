// 1. januar 2027 er fredag. Seks dage i uge 13. Hver linje er en særskilt scenarieantagelse.
const scenes = [
  ["Profil","Vi vælger Hvalpebid og Mad. Hvor er de i dagens tre øvelser?"],
  ["Dagbog","Jeg prøver at registrere to lure og vise den anden voksne, hvornår Buster vågnede."],
  ["Hjem","Min partner skal kunne finde samme råd om ærmer som mig."],
  ["Træningsplan","Skolen er startet igen. Jeg flytter det sidste punkt til i morgen."],
  ["Dagbog","Vi har begge noteret morgenmad. Hvilket tryk skal jeg fjerne?"],
  ["Udforsk","Kan Stop hvalpebid bruges, når Buster napper i flyverdragten?"],
  ["Fremskridt","Jeg vil se, hvilke af os der har øvet navnet inden aftensmaden."],
  ["Chat","Hvad gør vi, når Buster hænger i børnenes bukseben i gangen?"],
  ["Øvelse","Min partner tager over midt i dagens toiletøvelse."],
  ["Rejse","Jeg vil gemme den første rolige morgen med begge børn."],
  ["Profil","Vi har valgt Vi er flere. Hvordan får min partner adgang fra sin egen konto?"],
  ["Dagbog","Jeg prøver igen at notere en lur før og en efter afhentning."],
  ["Udforsk","Jeg leder efter et kort eksempel på en rolig situation ved madskålen."],
  ["Træningsplan","Jeg skal finde ud af, om min partner nåede sidste punkt inden håndbold."],
  ["Øvelse","Vi åbner håndtering efter at have læst om hvalpebid. Hvad er koblingen?"],
  ["Chat","Hvordan får vi begge voksne til at reagere ens, når han tager fat i vanterne?"],
  ["Hjem","Vi vil have en genvej til rådet om måltider på begge telefoner."],
  ["Fremskridt","Er der flere episoder med bid efter lange skoledage?"],
  ["Dagbog","Jeg vil notere, at morgenmaden blev delt mellem to aktiviteter."],
  ["Widgets","En voksen er tidligt ude ad døren. Har den anden givet morgenmad?"],
  ["Hjem","Jeg bruger kun tiden på at aflevere børnene og åbner ikke Asta."],
  ["Træningsplan","Hvor starter jeg efter en dag uden appen?"],
  ["Chat","Vi får gæster. Jeg vil kunne sende samme korte besked videre til den anden voksne."],
  ["Øvelse","I dag vil vi bruge navnet i haven, mens de andre er indenfor."],
  ["Udforsk","Vi sammenligner artiklen om bid med programmets to opgaver."],
  ["Hjem","Hvordan får jeg det gemte råd frem med én hånd i entreen?"],
  ["Dagbog","Jeg vil notere tidspunkt og situation for et nap i et ærme."],
  ["Fremskridt","Kan jeg sammenligne bid efter skole med bid om aftenen?"],
  ["Træningsplan","Vi holder fast i tre korte opgaver på en fredag."],
  ["Rejse","Vi noterer den første weekend uden bid i snørebånd på vej ud."],
  ["Profil","Mormor passer for første gang. Jeg vil dele dagens rutine uden at dele login."],
  ["Widgets","Mormor skal kun have et hurtigt blik på sidste måltid og næste aftale."],
  ["Dagbog","Jeg prøver at tilføje et måltid fra i går, som mormor glemte."],
  ["Chat","Jeg vil kunne forklare, hvad vi allerede har prøvet ved afhentning."],
  ["Træningsplan","En sen skolefest betyder, at vi ikke når at åbne appen."],
  ["Træningsplan","Jeg vil selv vælge den ene øvelse, vi når inden sengetid."],
  ["Øvelse","Kan vi prøve samme øvelse med en anden voksen uden at starte forfra?"],
  ["Udforsk","Vi prøver programmet fra sidste måned. Hvor langt nåede vi sidst?"],
  ["Dagbog","Jeg vil kende varigheden af eftermiddagsluren, når mormor tager hjem."],
  ["Hjem","Vi har hænderne fulde på vej fra skole. Jeg bruger ingen tid i Asta i dag."],
  ["Chat","Buster tager kun fat i ærmet hos den ene voksne. Kan vi notere forskellen?"],
  ["Fremskridt","Hvor mange aftener fik vi brugt det samme alternativ til hænder?"],
  ["Profil","Tre øvelser kolliderer med hverdagen. Jeg ændrer dagsmålet til to."],
  ["Træningsplan","Kan vi fordele dagens to øvelser mellem os?"],
  ["Øvelse","Min partner afbryder, fordi et barn kalder. Vi vil fortsætte fra samme sted."],
  ["Dagbog","Vi vil skelne et helt måltid fra en enkelt håndfuld til træning."],
  ["Udforsk","Jeg leder efter næste trin til madro i en travl familie."],
  ["Hjem","I dag bruger vi beskedtråden med mormor i stedet for appen."],
  ["Rejse","Jeg gemmer en tur med begge børn og vil føje et billede til mindet."],
  ["Widgets","Jeg vil have en markering, når min partner har klaret sin øvelse."],
  ["Profil","Vi vil ændre fokus til kontakt og bevare det gamle mål om færre nap."],
  ["Fremskridt","Jeg vil se, om episoderne ved overtøj er blevet sjældnere siden januar."],
  ["Træningsplan","Jeg vil gentage kontakt i gangen, før vi tager sko på."],
  ["Øvelse","En af os oplever kontakt som let i stuen og svær i gangen. Hvor gemmes forskellen?"],
  ["Dagbog","Den anden voksne tager aftenen. Vi bruger de gamle papirnoter."],
  ["Chat","Kan rådet om ærmer kobles direkte til det, der skete ved hoveddøren?"],
  ["Hjem","Morgenmaden er registreret, men vi kan ikke se, hvornår den blev givet."],
  ["Rejse","Jeg vil samle ugens små fremskridt til mormor."],
  ["Øvelse","Min partner prøver indkald i haven og vil markere, hvor det lykkedes."],
  ["Hjem","En travl mandag uden appen. Vi aftaler opgaverne ved morgenbordet."],
  ["Dagbog","Efter en lang pause vil jeg afprøve, om vi kan se to lure samme dag."],
  ["Fremskridt","Jeg leder efter mormors notat fra sidste måned."],
  ["Træningsplan","Vi vil bytte en velkendt øvelse ud med noget, der handler om måltider."],
  ["Udforsk","Hvilket trin følger efter de to opgaver i Stop hvalpebid?"],
  ["Rejse","Jeg vil gemme første gang Buster slap et ærme på eget initiativ."],
  ["Hjem","Vi holder en skærmfri søndag med børnene."],
  ["Widgets","Kan vi se, hvem der står for Buster efter skole?"],
  ["Chat","Jeg vil gemme et svar om leg, så mormor også kan finde det."],
  ["Udforsk","Vi prøver navnetræning igen og leder efter en sværere udgave."],
  ["Hjem","Jeg vil skjule dagbogen i weekenden, men beholde træningsplanen."],
  ["Dagbog","Vi bruger den fælles familiekalender i stedet for at åbne Asta."],
  ["Fremskridt","Kan vi adskille nye forsøg fra øvelser, han allerede kan?"],
  ["Træningsplan","Vi vil have én fælles opgave inden søndagens fødselsdag."],
  ["Øvelse","Vi må afbryde, da der ringes på. Hvor noterer vi årsagen?"],
  ["Hjem","En aftale trækker ud. I dag vælger vi appen fra."],
  ["Rejse","Jeg vil vise et barn de tre minder fra januar uden mine egne noter."],
  ["Dagbog","Jeg vil rette, at gårsdagens måltid er registreret to gange."],
  ["Chat","Jeg vil kunne følge op på spørgsmålet om overtøj fra januar."],
  ["Udforsk","Vi leder efter øvelser til næste familiebesøg i nye omgivelser."],
  ["Hjem","Mormor har vagten. Vi bruger en besked om dagens opgaver."],
  ["Profil","Hvor kan jeg styre, hvilke oplysninger en midlertidig passer ser?"],
  ["Widgets","Jeg vil se sidste registrering før et tidligt skift mellem os."],
  ["Træningsplan","Vores planer ændres igen. Hvad bør vi springe over i dag?"],
  ["Fremskridt","Kan vi dokumentere ændringen i bid ved overtøj i stedet for antal træninger?"],
  ["Hjem","Familien er på påskebesøg og undlader at åbne Asta."],
  ["Udforsk","Jeg søger efter en kort øvelse om kontakt med gæster."],
  ["Rejse","Vi vil lave en lille samling af familiens bedste øjeblikke."],
  ["Dagbog","Vi har valgt at holde styr på måltiderne i vores fælles noter i dag."],
  ["Træningsplan","Vi vil vælge et nyt fælles mål for april."],
  ["Fremskridt","Vi evaluerer, om Asta kan erstatte vores papirnoter om måltider og nap."]
]
const closed=new Set([21,35,40,48,55,60,66,71,75,80,85,88])
const extras={3:"name",6:"settle",9:"handling",13:"toilet",16:"socialization",19:"alone",23:"leash",24:"recall",37:"handling",53:"name",59:"recall",69:"name",79:"socialization"}
module.exports={
 owner:"Sara og Emil",dog:"Buster",breed:"Labrador retriever",gender:"Han",weeks:9,homeDay:1,topics:["Hvalpebid","Mad"],goal:3,household:["children"],family:true,experience:"Min første hund",
 story:"To voksne med børn på seks og ni år skiftes til Buster, og mormor tager enkelte eftermiddage. De ønsker færre nap i overtøj og en sikker overlevering ved spisetid.",
 day(n){
   const [surface,need]=scenes[n-1]
   if(closed.has(n))return {open:false,budget:0,move:false,toilet:0,food:0,rest:0,need,surface}
   const weekend=[2,3].includes(n%7),busy=[4,0].includes(n%7)
   let budget=n<43?(weekend||n<=3?3:busy?1:2):(weekend?2:1)
   if([11,30,31,32,38,39,42,49,58,62,64,76,77,81,84,87,90].includes(n))budget=0
   if([9,45,54,74].includes(n))budget=1
   return {open:true,budget,move:[4,14,27,36,45,63,74,83].includes(n),
    toilet:n<10?3:n<25&&!busy?1:0,food:n===5?4:n<15?3:n<=34?2:n<58&&n%3!==0?1:[67,77,82].includes(n)?1:0,
    rest:[2,12,61].includes(n)?2:[3,7,9,15,39].includes(n)?1:0,
    need,surface,...(extras[n]?{extra:extras[n]}:{}),...(n===43?{newGoal:2}:{}),...(n===51?{newTopics:["Kontakt","Hvalpebid"]}:{})}
 },
 result(n,id,attempt,gentle,extra){
   if([9,45,74].includes(n)&&!extra)return "stop"
   if(n===54&&id==="name")return "hard"
   if(id==="handling"&&n<18)return "hard"
   if(["alone","socialization","leash"].includes(id)&&attempt<=2&&!gentle)return "hard"
   if(id==="settle"&&n%7===4)return "hard"
   if(gentle)return "okay"
   if(id==="toilet"&&attempt>3||id==="name"&&attempt>5)return "easy"
   return attempt>8&&n%3?"easy":"okay"
 },
 findings:[
  {day:1,tag:"relevance",need:"Vores første plan skal afspejle Hvalpebid og Mad.",gap:"Begge valg prioriterer artikler, men ingen af dem er koblet til dagsplanens øvelser.",fix:"Vis et første trin til hvert valg i planen. Kald valget et læseemne, hvis det kun udløser en artikel.",evidence:"model.ts · startingPlan og nextOrder, AstalApp.tsx · recommendations"},
  {day:2,tag:"log",need:"Vi vil se, hvornår de to lure sluttede.",gap:"Andet tryk fjerner dagens eneste hvilemarkering. Ingen af lurene får et tidspunkt.",fix:"Vis Start lur og Vågen med klokkeslæt, gem hver afsluttet lur separat og tillad rettelse bagefter.",evidence:"AstalApp.tsx · log, model.ts · Diary, Dashboard.tsx · Week"},
  {day:11,tag:"sharing",need:"Partneren skal kunne se, hvem der gav morgenmad og hvornår.",gap:"Vi er flere er et ja eller nej i profilen. Dagbogen tæller måltider uden tidspunkt eller afsender, og kontoen henter hunde på ejer-id.",fix:"Indfør invitation til én hund med personlig adgang. Vis tidspunkt og fornavn på sidste måltid, og giv mulighed for at rette en dobbeltregistrering.",evidence:"Profile.tsx · familievalg, supabase.ts · owner_id, model.ts · Diary"},
  {day:27,tag:"tracking",need:"Vi vil opdage, om nap især sker i gangen efter skole.",gap:"Guiden beder os notere et mønster. Dagbogen tilbyder kun tissetur, mad og hvile. Rejse gemmer frie minder uden struktureret situation.",fix:"Tilbyd et frivilligt notat fra guiden med tidspunkt, situation og hvad der hjalp. Skeln i overblikket mellem nul episoder og dage uden registrering.",evidence:"knowledge.ts · biting, Dashboard.tsx · Week og Memories"},
  {day:38,tag:"progression",need:"Vi vil genoptage Stop hvalpebid efter en pause.",gap:"Forløbet har en artikel, Ro på tæppet og Håndtering. Markeringerne viser kun øvet i dag, så tidligere forløbstrin er svære at se.",fix:"Vis seneste forsøg pr. trin på tværs af dage og et næste trin knyttet til netop bideriet.",evidence:"Program.tsx · sequences og completed, AstalApp.tsx · todays"},
  {day:45,tag:"feedback",need:"Vi vil fortsætte, hvor vi slap, når et barn afbryder.",gap:"Trin ligger i øvelsens lokale tilstand. Den gemte træningshistorik omfatter færdige forsøg.",fix:"Gem afbrudt trin og vis en diskret Fortsæt-knap uden at tælle afbrydelsen som gennemført.",evidence:"Lesson.tsx · step, model.ts · Completion og recordTraining"}
 ],
 verdict:"For familien er det afgørende, om begge voksne kan tage over uden en ekstra besked. Hvis vi stadig skal bruge papir til måltider og nap, bliver Asta mest en opslagsbog."
}
