import { CLUE_COST, READING_COST, STAR_COST, START_POINTS } from "@/lib/games/star-cast/engine";

/** Words and rules for each set of rules (the screens are shared). */
export const COPY = {
  trio: {
    name: "Star Trio",
    eyebrow: "Cast game · Telugu movies",
    titleTop: "Star",
    titleBottom: "Trio",
    emoji: "⭐",
    intro: "Two stars from one Telugu movie. Name it, or call in a third star for fewer points.",
    rules: [
      { title: "Read the billing", body: "You get two names from the cast of a Telugu movie (2000 onwards). Type the movie on the keys below, or tap it in the list that pops up. Guess as often as you like." },
      {
        title: "Ask for more",
        body: `Naming it is worth ${START_POINTS}. A third star (and more after that) costs ${STAR_COST} each; a clue (year, director or music) costs ${CLUE_COST}. Wrong guesses are free, they only cost time.`,
      },
      { title: "Steal it", body: "Playing in teams? Out of time, and the next team gets one steal: half the time, starting at half the points, with every name and clue still showing." },
    ],
    readyNote: `Two stars, one movie. It's worth ${START_POINTS} if you name it without help.`,
    puzzleLabel: "Starring",
    clueAria: "year, director or music",
    footnote: "Spelling is forgiving. Tap a suggestion to guess it.",
  },
  duo: {
    name: "Director's Cut",
    eyebrow: "Star + director · Telugu movies",
    titleTop: "Director's",
    titleBottom: "Cut",
    emoji: "🎬",
    intro: "One star and the director. Every wrong guess gets a Hot & Cold temperature: how close it is.",
    rules: [
      { title: "Star + director", body: "You get one star and the director of a Telugu movie (2000 onwards). Type the movie on the keys below." },
      {
        title: "Hot or cold",
        body: `A wrong guess that's a real Telugu movie gets a temperature from what it shares with the secret: director, cast, music, year and genre. Each reading costs ${READING_COST}.`,
      },
      {
        title: "Clues cost points",
        body: `Naming it is worth ${START_POINTS}. Another star costs ${STAR_COST}; a clue (year, music or genre) costs ${CLUE_COST}. In teams, running out of time gives the next team a steal at half the points.`,
      },
    ],
    readyNote: `A star and a director. It's worth ${START_POINTS}; each hot-or-cold reading costs ${READING_COST}.`,
    puzzleLabel: "A film by",
    clueAria: "year, music or genre",
    footnote: "Real movies get a temperature. Tap a suggestion to guess it.",
  },
};
