/**
 * Pass the Bomb challenges, in packs. A challenge stays up for the whole round:
 * everyone answers it in turn ("Something in a kitchen": "Spoon!", "Tawa!"…)
 * until the bomb goes off. Answers can't repeat; the group is the judge.
 *
 * Letter challenges are built at draw time from a template and a letter.
 */

export const PACKS = Object.freeze([
  {
    key: "everyday",
    label: "Everyday",
    items: [
      "Something in a kitchen",
      "An animal",
      "Something you pack for a trip",
      "A part of the body",
      "Something red",
      "A job",
      "Something in a classroom",
      "A sport",
      "Something with wheels",
      "Something in a bathroom",
      "Something you wear",
      "A musical instrument",
      "Something in the sky",
      "A bird",
      "A colour",
      "A country",
      "A city in India",
      "An app on your phone",
      "Something cold",
      "Something you can open",
      "Something that makes noise",
      "Something with buttons",
      "Something in a hospital",
      "Something you find at a beach",
      "Something made of wood",
      "Something round",
      "A brand",
      "Something in a wedding hall",
      "An insect",
      "Something you plug in",
      "A sea creature",
      "Something on a farm",
      "A board or card game",
      "Something sticky",
      "A famous cricketer",
      "Something in a school bag",
      "A superhero",
      "Something people collect",
      "A shape",
      "Something that smells nice",
    ],
  },
  {
    key: "food",
    label: "Food",
    items: [
      "A sweet",
      "A street food",
      "A fruit",
      "A vegetable",
      "A spice",
      "A drink",
      "An ice cream flavour",
      "Something you put on a pizza",
      "A snack in a packet",
      "Something you eat for breakfast",
      "A type of rice dish",
      "A curry",
      "A chutney or pickle",
      "Something fried",
      "A dessert",
      "A dal or lentil",
      "A fast food chain",
      "Something you put in a sandwich",
      "A juice",
      "Something you eat with your hands",
    ],
  },
  {
    key: "telugu",
    label: "Telugu",
    items: [
      "A Telugu hero",
      "A Telugu heroine",
      "A Telugu movie with a one-word title",
      "A dish at a Telugu wedding",
      "A town in Andhra or Telangana",
      "A family word (Amma, Atha…)",
      "A pachadi",
      "A festival",
      "A Telugu sweet",
      "A Telugu music director",
      "A Telugu comedian",
      "A Telugu word for a body part",
      "A Telugu number word (okati, rendu…)",
      "A Telugu colour word",
      "A Hyderabad landmark",
      "A Telugu movie director",
      "Something you see at a jatara",
      "A Telugu word for a fruit or vegetable",
      "A temple town",
      "A Telugu song you can hum",
    ],
  },
  {
    key: "letters",
    label: "Letters",
    // Built with a letter at draw time: "A word starting with K".
    templates: [
      "Any word starting with {L}",
      "A name starting with {L}",
      "A place starting with {L}",
      "Food starting with {L}",
      "An animal starting with {L}",
      "Something in the house starting with {L}",
    ],
  },
  {
    key: "rhymes",
    label: "Rhymes",
    items: [
      "A word that rhymes with CAT",
      "A word that rhymes with DAY",
      "A word that rhymes with LIGHT",
      "A word that rhymes with CAKE",
      "A word that rhymes with RING",
      "A word that rhymes with COOL",
      "A word that rhymes with FUN",
      "A word that rhymes with BEAR",
      "A word that rhymes with BALL",
      "A word that rhymes with PIN",
      "A word that rhymes with GO",
      "A word that rhymes with RED",
      "A word that rhymes with NOSE",
      "A word that rhymes with STAR",
      "A word that rhymes with TREE",
    ],
  },
]);

export const PACK_KEYS = PACKS.map((p) => p.key);
export const DEFAULT_PACKS = ["everyday", "food", "telugu", "letters"];

/** Letters that start plenty of words (no Q, X, Z…). */
const LETTERS = "ABCDEGHKLMNPRSTV";

/** Every challenge id for these packs: "everyday:3", "letters:2:K"… */
export function challengeIds(packs) {
  const ids = [];
  for (const pack of PACKS) {
    if (!packs.includes(pack.key)) continue;
    if (pack.items) pack.items.forEach((_, i) => ids.push(`${pack.key}:${i}`));
    if (pack.templates) pack.templates.forEach((_, i) => [...LETTERS].forEach((l) => ids.push(`${pack.key}:${i}:${l}`)));
  }
  return ids;
}

/** The text for a challenge id, or "" if it isn't one. */
export function challengeText(id) {
  const [key, index, letter] = String(id ?? "").split(":");
  const pack = PACKS.find((p) => p.key === key);
  const i = Number(index);
  if (!pack || !Number.isInteger(i)) return "";
  if (pack.templates) return letter ? (pack.templates[i]?.replace("{L}", letter) ?? "") : "";
  return pack.items?.[i] ?? "";
}

export const packLabel = (id) => PACKS.find((p) => p.key === String(id).split(":")[0])?.label ?? "";
