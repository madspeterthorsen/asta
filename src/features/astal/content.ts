const park = require("../../../assets/photography/park.jpg");
const sleep = require("../../../assets/photography/sleep.jpg");
const contact = require("../../../assets/photography/contact.jpg");
const walk = require("../../../assets/photography/walk.jpg");
export const images = {
  avatar: park,
  hero: park,
  biting: contact,
  bitework: contact,
  meal: contact,
  walks: walk,
  alone: sleep,
  feeding: contact,
  toilet: walk,
  name: contact,
  settle: require("../../../assets/training/mat/pote.jpg"),
  recall: park,
  leash: walk,
  handling: contact,
  socialization: park,
  welcome: park,
  celebrate: park,
};
export const topics = [
  { id: "biting", title: "Bider i alt", sub: "Helt normalt" },
  {
    id: "walks",
    title: "Gåture & motion",
    sub: "Sunde vaner",
  },
  {
    id: "alone",
    title: "At være alene",
    sub: "Tryg og rolig",
  },
  {
    id: "feeding",
    title: "Mad & måltider",
    sub: "En god hverdag",
  },
  {
    id: "toilet",
    title: "Toilettræning",
    sub: "En god rutine",
  },
] as const;
import { guides, type ArticleId } from "./knowledge";
export type { ArticleId } from "./knowledge";
export const articles = Object.fromEntries(
  Object.entries(guides).map(([id, guide]) => [
    id,
    { ...guide, image: images[guide.image] },
  ]),
) as {
  [K in ArticleId]: Omit<(typeof guides)[K], "image"> & { image: number };
};
export const programs = [
  {
    title: "Den første uge",
    sub: "En tryg begyndelse sammen",
    lesson: "socialization",
    image: images.hero,
  },
  {
    title: "Grundtræning",
    sub: "Kontakt, navn og små sejre",
    lesson: "name",
    image: images.avatar,
  },
  {
    title: "Toilettræning",
    sub: "Lær hendes signaler",
    lesson: "toilet",
    image: images.toilet,
  },
  {
    title: "Gå pænt i snor",
    sub: "Et skridt ad gangen",
    lesson: "leash",
    image: images.leash,
  },
  {
    title: "Kom når jeg kalder",
    sub: "Hen til dig med glæde",
    lesson: "recall",
    image: images.recall,
  },
  {
    title: "Alene hjemme",
    sub: "Tryghed i det små",
    lesson: "alone",
    image: images.alone,
  },
  {
    title: "Stop hvalpebid",
    sub: "Gode alternativer til hænder",
    lesson: "bitework",
    image: images.biting,
  },
  {
    title: "Ro på tæppet",
    sub: "En pause fra verden",
    lesson: "settle",
    image: images.settle,
  },
  {
    title: "Mad i ro",
    sub: "En genkendelig rutine",
    lesson: "meal",
    image: images.meal,
  },
] as const;
