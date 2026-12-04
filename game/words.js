// BlendSmith word bank: real portmanteaus only — two everyday words melted into one.
// Each entry: the two source words, the blend, a clue, and a difficulty tier (1 easy, 2 medium, 3 hard).
// Every blend below is a genuine English word: smoke+fog=smog, breakfast+lunch=brunch, and so on.

const WORD_BANK = [
  // ---- tier 1: the classics everyone knows ----
  { a: "SMOKE", b: "FOG", blend: "SMOG", clue: "Fog mixed with smoke", tier: 1 },
  { a: "BREAKFAST", b: "LUNCH", blend: "BRUNCH", clue: "A late-morning meal", tier: 1 },
  { a: "MOTOR", b: "HOTEL", blend: "MOTEL", clue: "A roadside hotel for drivers", tier: 1 },
  { a: "SPOON", b: "FORK", blend: "SPORK", clue: "A spoon with fork tines", tier: 1 },
  { a: "STAY", b: "VACATION", blend: "STAYCATION", clue: "A holiday spent at home", tier: 1 },
  { a: "CHILL", b: "RELAX", blend: "CHILLAX", clue: "To relax completely", tier: 1 },
  { a: "HUNGRY", b: "ANGRY", blend: "HANGRY", clue: "Angry because you are hungry", tier: 1 },
  { a: "GLAMOUR", b: "CAMPING", blend: "GLAMPING", clue: "Luxury camping", tier: 1 },
  { a: "FRIEND", b: "ENEMY", blend: "FRENEMY", clue: "A friend who acts like an enemy", tier: 1 },
  { a: "WEB", b: "SEMINAR", blend: "WEBINAR", clue: "A seminar held online", tier: 1 },

  // ---- tier 2: familiar once you see them ----
  { a: "CHUCKLE", b: "SNORT", blend: "CHORTLE", clue: "A joyful, snorting laugh", tier: 2 },
  { a: "GIANT", b: "ENORMOUS", blend: "GINORMOUS", clue: "Huge beyond huge", tier: 2 },
  { a: "INFORMATION", b: "COMMERCIAL", blend: "INFOMERCIAL", clue: "A long TV ad that teaches", tier: 2 },
  { a: "BRO", b: "ROMANCE", blend: "BROMANCE", clue: "A close bond between men", tier: 2 },
  { a: "MOCK", b: "COCKTAIL", blend: "MOCKTAIL", clue: "A cocktail with no alcohol", tier: 2 },
  { a: "FROZEN", b: "YOGURT", blend: "FROYO", clue: "Frozen yogurt, for short", tier: 2 },
  { a: "JEANS", b: "LEGGINGS", blend: "JEGGINGS", clue: "Jean-looking leggings", tier: 2 },
  { a: "NET", b: "ETIQUETTE", blend: "NETIQUETTE", clue: "Good manners online", tier: 2 },
  { a: "WORK", b: "ALCOHOLIC", blend: "WORKAHOLIC", clue: "Someone addicted to work", tier: 2 },
  { a: "EMOTION", b: "ICON", blend: "EMOTICON", clue: "A smiley made of typed characters", tier: 2 },
  { a: "VIDEO", b: "BLOG", blend: "VLOG", clue: "A video diary", tier: 2 },
  { a: "WEB", b: "LOG", blend: "BLOG", clue: "An online journal", tier: 2 },

  // ---- tier 3: the deep cuts ----
  { a: "MODULATOR", b: "DEMODULATOR", blend: "MODEM", clue: "The box that connects you to the internet", tier: 3 },
  { a: "PICTURE", b: "ELEMENT", blend: "PIXEL", clue: "The tiniest dot on a screen", tier: 3 },
  { a: "BINARY", b: "DIGIT", blend: "BIT", clue: "The smallest piece of computer data", tier: 3 },
  { a: "COSTUME", b: "PLAY", blend: "COSPLAY", clue: "Dressing up as a character", tier: 3 },
  { a: "EDUCATION", b: "ENTERTAINMENT", blend: "EDUTAINMENT", clue: "Learning disguised as fun", tier: 3 },
  { a: "DOCUMENTARY", b: "DRAMA", blend: "DOCUDRAMA", clue: "A drama based on real events", tier: 3 },
  { a: "ROMANTIC", b: "COMEDY", blend: "ROMCOM", clue: "A funny love story", tier: 3 },
  { a: "BRITAIN", b: "EXIT", blend: "BREXIT", clue: "Britain leaving the EU", tier: 3 },
  { a: "IPOD", b: "BROADCAST", blend: "PODCAST", clue: "A show you listen to on demand", tier: 3 },
  { a: "CHOCOLATE", b: "ALCOHOLIC", blend: "CHOCOHOLIC", clue: "Someone who cannot resist chocolate", tier: 3 },
];

// Ranks handed out at the end of a game, by final score.
const RANKS = [
  { min: 1400, title: "Master BlendSmith" },
  { min: 1000, title: "Senior Word Smith" },
  { min: 650, title: "Journeyman Blender" },
  { min: 350, title: "Apprentice Blender" },
  { min: 0, title: "First-Day Forger" },
];
