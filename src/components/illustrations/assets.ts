// Shared Asta series, matched to the approved stick-carrying hero.
// Static bundled assets work offline in release builds.
export const astaArtwork = {
  discover: require("../../../assets/illustrations/asta-scenes/asta-discover-v2.png"),
  welcome: require("../../../assets/illustrations/asta-series/asta-welcome.png"),
  training: require("../../../assets/illustrations/asta-series/asta-training.png"),
  rest: require("../../../assets/illustrations/asta-series/asta-rest.png"),
  celebrate: require("../../../assets/illustrations/asta-series/asta-celebrate.png"),
  chew: require("../../../assets/illustrations/asta-series/asta-chew.png"),
  walk: require("../../../assets/illustrations/asta-series/asta-walk.png"),
  sniff: require("../../../assets/illustrations/asta-series/asta-sniff.png"),
  food: require("../../../assets/illustrations/asta-series/asta-food.png"),
};
export type AstaArtworkName = keyof typeof astaArtwork;
