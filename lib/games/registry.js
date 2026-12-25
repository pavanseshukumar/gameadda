/**
 * Catalogue of party games on the platform. Add an entry here when a new game
 * gets its own route under app/games/<slug>.
 *
 * Keep `tagline` and `duration` in step with the game's rules on its setup screen.
 *
 * `shelf` is the group it sits in on the hub (GAME_SHELVES below), and `color` its card
 * colour, one of the `.hue-*` classes in app/globals.css. Never use a colour twice on
 * one shelf: that is what keeps neighbours easy to tell apart. `pop` is its second colour,
 * from the same set: inside the game it fills selected options, keys and props, so games
 * that share a card colour still look different. Give each pair to one game only. The drawing on the card
 * comes from components/hub/GameArt.js, by slug.
 *
 * `topic: "movies"` puts a game under the hub's Movies filter (Telugu films and their
 * songs); every other game is under Others.
 *
 * `online: true` is for games that can't be played without internet (posters, scene stills or
 * song clips). The rest work offline from the copy public/sw.js saves.
 *
 * `modes` drives the hub's "Solo only" switch: "solo" when one player can play
 * alone (TeamSetup's Solo switch), "teams" for team or group play.
 *
 * `hidden: true` takes a game off the site: the hub, Game Night, the guides and the sitemap, and
 * its own address says it isn't available (GameTheme). The code stays, for later.
 *
 * `theme` is the game's display face and props (a `.theme-<name>` class in
 * app/game-themes.css). components/game/GameTheme.js puts it on the game with its colours.
 */
const ALL_GAMES = [
  {
    slug: "jumble-rumble",
    shelf: "film",
    color: "mango",
    pop: "cobalt",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/jumble-rumble",
    title: "Jumble Rumble",
    tagline: "Unscramble a Telugu movie title against the clock. Miss it, and the next team gets a steal.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    theme: "tabletop",
  },
  {
    // The slug predates the shuffle-and-blur reveal; kept so saved games and links still work.
    slug: "pixel-poster",
    online: true,
    shelf: "film",
    color: "violet",
    pop: "mango",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/pixel-poster",
    title: "Poster Puzzle",
    tagline: "Name the movie from a shuffled, blurred poster. Guess early for 100, or wait for it to clear for 50.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    theme: "marquee",
  },
  {
    slug: "hot-and-cold",
    shelf: "stars",
    color: "sky",
    pop: "coral",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/hot-and-cold",
    title: "Hot & Cold",
    tagline: "Hunt down a secret Telugu movie. Every guess gets a temperature from shared cast, director and music.",
    players: "Solo · 2–6 teams",
    duration: "~5 min / round",
    theme: "thermal",
    // Readings climbing toward the secret.
  },
  {
    slug: "tune-in",
    // Hidden for now: Apple's terms don't allow song previews to be used for entertainment.
    hidden: true,
    online: true,
    shelf: "songs",
    color: "cobalt",
    pop: "coral",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/tune-in",
    title: "Tune In",
    tagline: "Play and pause a 30-second song clip, then name the Telugu movie. Guess within 5 seconds for 100.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    theme: "dial",
    // Equaliser bar heights.
  },
  {
    slug: "music-director",
    // Hidden for now: Apple's terms don't allow song previews to be used for entertainment.
    hidden: true,
    online: true,
    shelf: "songs",
    color: "mango",
    pop: "violet",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/music-director",
    title: "Music Director",
    tagline: "Just listen: no song name, no movie. Pick the music director from four. Quick answers score more.",
    players: "Solo · 2–6 teams",
    duration: "~30 s / song",
    theme: "studio",
    // A mixing desk's level meters.
  },
  {
    slug: "name-the-singer",
    // Hidden for now: Apple's terms don't allow song previews to be used for entertainment.
    hidden: true,
    online: true,
    shelf: "songs",
    color: "mint",
    pop: "pink",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/name-the-singer",
    title: "Name the Singer",
    tagline: "Hear the voice, pick the playback singer from four. Sid Sriram or Anurag Kulkarni?",
    players: "Solo · 2–6 teams",
    duration: "~30 s / song",
    theme: "mic",
  },
  {
    slug: "hi-lo",
    shelf: "cards",
    color: "pine",
    pop: "mango",
    modes: ["solo", "teams"],
    href: "/games/hi-lo",
    title: "Hi-Lo",
    tagline: "Play a card and call higher or lower. Every right call wins a card and becomes the new top card, until you miss.",
    players: "Solo · 2–8 players",
    duration: "~30 s / hand",
    theme: "felt",
    // A run of calls, then the rest of the hand face down.
  },
  {
    slug: "housie",
    shelf: "cards",
    color: "pink",
    pop: "mango",
    modes: ["solo", "teams"],
    href: "/games/housie",
    title: "Housie",
    tagline: "Tambola for the whole family. Bring your tickets: we call the numbers out loud and keep track of who won what.",
    players: "1–12 players",
    duration: "~20 min / game",
    theme: "tambola",
    // A strip of ticket with a few numbers dabbed.
  },
  {
    slug: "treasure-map",
    shelf: "phone",
    color: "sky",
    pop: "mango",
    modes: ["teams"],
    href: "/games/treasure-map",
    title: "Treasure Map",
    tagline: "Hide the phone, tap Start, and let everyone hunt it by ear. It chirps on a beat you choose until someone finds it.",
    players: "2–8 players",
    duration: "~15 min / game",
    theme: "treasure",
    // A strip of map: parchment, a dotted trail, and X marks the spot.
  },
  {
    slug: "steady-hands",
    shelf: "phone",
    color: "coral",
    pop: "sky",
    modes: ["teams"],
    href: "/games/steady-hands",
    title: "Steady Hands",
    tagline: "Pass the phone round the circle without letting the marble touch the edge. Every pass shrinks the circle.",
    players: "2–8 players",
    duration: "~10 min / game",
    theme: "marble",
    // A marble rolling across the felt.
  },
  {
    slug: "stop-at-ten",
    shelf: "phone",
    color: "plum",
    pop: "lime",
    modes: ["solo", "teams"],
    href: "/games/stop-at-ten",
    title: "Stop at 10",
    tagline: "Start a hidden clock, stop it when you think ten seconds are up. Closest wins; twists hide the clock or tick off the beat.",
    players: "1–8 players",
    duration: "~10 min / game",
    theme: "stopwatch",
    // An LCD readout, one digit hidden.
  },
  {
    slug: "scorecard",
    shelf: "cricket",
    color: "lime",
    pop: "cobalt",
    modes: ["solo", "teams"],
    href: "/games/scorecard",
    title: "Scorecard",
    tagline: "An IPL player's career in numbers. Name him. Stuck? See the teams he played for, then pick from four names.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / card",
    theme: "pitch",
    // A career line on the scoreboard, the name still to call.
  },
  {
    slug: "stat-duel",
    shelf: "cricket",
    color: "violet",
    pop: "lime",
    modes: ["solo", "teams"],
    href: "/games/stat-duel",
    title: "Stat Duel",
    tagline: "Two IPL players, one career number: runs, sixes, wickets. Has the next one got more or fewer? Keep calling until you miss.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / turn",
    theme: "pitch",
    // One number showing, the next hidden: higher or lower?
  },
  {
    slug: "jersey-journey",
    shelf: "cricket",
    color: "sky",
    pop: "lime",
    modes: ["solo", "teams"],
    href: "/games/jersey-journey",
    title: "Jersey Journey",
    tagline: "An IPL player's teams, one at a time. Guess him early; every wrong guess shows his next team.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / player",
    theme: "pitch",
    // From one jersey to the next, and who's wearing them?
  },
  {
    slug: "quick-draw",
    shelf: "phone",
    color: "lime",
    pop: "coral",
    modes: ["teams"],
    href: "/games/quick-draw",
    title: "Quick Draw",
    tagline: "Up to four thumbs, one phone, one green light. First tap wins the point; jump early and you sit the draw out.",
    players: "2–4 players",
    duration: "~10 min / game",
    theme: "saloon",
    // Wait… wait… GO.
  },
  {
    slug: "hum-it",
    shelf: "songs",
    color: "pink",
    pop: "violet",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/hum-it",
    title: "Hum It",
    tagline: "One player hums a Telugu film song, no words allowed. The team shouts guesses; the others can steal.",
    players: "Solo · 2–6 teams",
    duration: "~45 s / song",
    theme: "hum",
    // A hum, as sound bars.
  },
  {
    slug: "pass-the-bomb",
    shelf: "loud",
    color: "pink",
    pop: "sky",
    modes: ["teams"],
    href: "/games/pass-the-bomb",
    title: "Pass the Bomb",
    tagline: "One phone is the bomb. Answer the challenge, pass it on, and don't be holding it when the secret fuse runs out.",
    players: "2–12 players",
    duration: "~15 min / game",
    theme: "fuse",
    // A fuse burning toward the bomb.
  },
  {
    slug: "odd-one-out",
    shelf: "stars",
    color: "pine",
    pop: "pink",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/odd-one-out",
    title: "Odd One Out",
    tagline: "Four Telugu movies: three share a director, a composer or a star. Tap the one that doesn't, then name the link.",
    players: "Solo · 2–6 teams",
    duration: "~30 s / round",
    theme: "prints",
    // Four prints, the odd one ringed.
  },
  {
    slug: "the-gist",
    shelf: "film",
    color: "coral",
    pop: "cobalt",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/the-gist",
    title: "The Gist",
    tagline: "Read a Telugu movie's story in a few lines, every name blanked out, and name the film. Stuck? Ask who's starring, or for another clue.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    theme: "script",
    // "A fly…", then the title blacked out.
  },
  {
    slug: "cast-list",
    shelf: "stars",
    color: "lime",
    pop: "pink",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/cast-list",
    title: "Cast List",
    tagline: "Character names from a Telugu movie, read out one at a time. Name the film on the first name for 100.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    theme: "callsheet",
    // "Bantu" being written on the cast list.
  },
  {
    slug: "star-trio",
    shelf: "stars",
    color: "plum",
    pop: "mango",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/star-trio",
    title: "Star Trio",
    tagline: "Two stars from one Telugu movie. Name it, or call in a third star or a clue for fewer points.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    theme: "billing",
    // Two names on the poster, the rest of the cast still hidden.
  },
  {
    slug: "directors-cut",
    shelf: "stars",
    color: "lilac",
    pop: "coral",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/directors-cut",
    title: "Director's Cut",
    tagline: "One star and the director. Every wrong guess gets a hot-or-cold temperature on the way to the movie.",
    players: "Solo · 2–6 teams",
    duration: "~2 min / round",
    theme: "clapper",
    // Readings warming up toward the movie.
  },
  {
    slug: "missing-link",
    shelf: "stars",
    color: "coral",
    pop: "lilac",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/missing-link",
    title: "Missing Link",
    tagline: "Three Telugu movies, one person behind all of them: an actor, the director or the music director. Name the link.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    theme: "corkboard",
    // Three movies pinned up, the link still to find.
  },
  {
    slug: "lost-in-translation",
    shelf: "film",
    color: "cobalt",
    pop: "mango",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/lost-in-translation",
    title: "Lost in Translation",
    tagline: "A Telugu movie title, translated into English. Name the original Telugu film. Fewer clues, more points.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / card",
    theme: "subtitle",
    // “Doll's house” → Bommarillu, half spelled out.
  },
  {
    slug: "tagline-trail",
    shelf: "film",
    color: "lime",
    pop: "violet",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/tagline-trail",
    title: "Tagline Trail",
    tagline: "The line from a Telugu movie poster. Name the film it sells. Stuck? Get the year, then the stars and four films to pick from.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / card",
    theme: "onesheet",
    // “The Ultimate Revenge Story.”, poster type, title still to name.
  },
  {
    slug: "scene-stealer",
    online: true,
    shelf: "film",
    color: "plum",
    pop: "sky",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/scene-stealer",
    title: "Scene Stealer",
    tagline: "A still from a Telugu movie, zoomed right in. Name it up close for 100, or zoom out for the year, then the whole scene and its stars.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / card",
    theme: "viewfinder",
    // One scene, seen tighter to wider left to right; the last frame is the film to name.
  },
  {
    slug: "dumb-charades",
    shelf: "loud",
    color: "coral",
    pop: "mango",
    topic: "movies",
    modes: ["teams"],
    href: "/games/dumb-charades",
    title: "Dumb Charades",
    tagline: "Act out a Telugu film from 2000 on without a single word. Your team shouts, the clock ticks, and nobody’s allowed to pass.",
    players: "2–6 teams",
    duration: "~2 min / turn",
    theme: "curtain",
    // Curtains either side of a lit stage with the word count.
  },
  {
    slug: "head-rush",
    shelf: "loud",
    color: "violet",
    pop: "pink",
    modes: ["teams"],
    href: "/games/head-rush",
    title: "Head Rush",
    tagline: "Phone on your forehead, team shouting clues. Swipe right for every word you get before the clock runs out.",
    players: "2–6 teams",
    duration: "~1 min / turn",
    theme: "carnival",
    // A turn's words: got it, got it, passed…
  },
  {
    slug: "head-rush-kids",
    shelf: "loud",
    color: "mango",
    pop: "pink",
    modes: ["teams"],
    href: "/games/head-rush-kids",
    title: "Head Rush Kids",
    tagline: "Head Rush for ages 5–7. Every card has a big picture, so little ones who can’t read yet can still act it out.",
    players: "2–6 teams",
    duration: "~90 s / turn",
    theme: "crayon",
    // A turn's picture cards.
  },
  {
    slug: "imposter",
    shelf: "loud",
    color: "mint",
    pop: "violet",
    modes: ["teams"],
    href: "/games/imposter",
    title: "Imposter",
    tagline: "Everyone knows the secret word except one of you. Give one-word clues, then vote out the faker.",
    players: "3–12 players",
    duration: "~5 min / round",
    theme: "hideout",
    // A line-up of players; the "?" is the imposter.
  },
  {
    slug: "frozen-brains",
    shelf: "cards",
    color: "mango",
    pop: "sky",
    modes: ["solo", "teams"],
    href: "/games/frozen-brains",
    title: "Frozen Brains",
    tagline: "FRY DRY ICE? Say the nonsense out loud, fast, until the real words pop out. Miss it and the next team steals.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / card",
    theme: "frost",
    // "FRY DRY ICE", squeezed onto ice cubes.
  },
  {
    slug: "release-ladder",
    shelf: "stars",
    color: "cobalt",
    pop: "mint",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/release-ladder",
    title: "Release Ladder",
    tagline: "Which came first? Drag a handful of Telugu movies into release order. 10 a rung, +20 for a perfect ladder.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    theme: "boxoffice",
    // Rungs climbing in order, with one out of place.
  },
  {
    slug: "twin-hunt",
    shelf: "cards",
    color: "lilac",
    pop: "lime",
    modes: ["solo", "teams"],
    href: "/games/twin-hunt",
    title: "Twin Hunt",
    tagline: "Flip two cards and find the twins: same picture, same colour. Match one and go again; miss and the next team pounces.",
    players: "Solo · 2–6 teams",
    duration: "~3 min / board",
    theme: "playroom",
    // Face-down cards with two twins turned up.
  },
  {
    slug: "fill-the-film",
    shelf: "film",
    color: "mint",
    pop: "coral",
    topic: "movies",
    modes: ["solo", "teams"],
    href: "/games/fill-the-film",
    title: "Fill the Film",
    tagline: "Every team works down its own list of Telugu movie blanks. Guess right to go again; ask for a letter or clue and the turn passes.",
    players: "Solo · 2–6 teams",
    duration: "~15 min / game",
    theme: "listings",
    // A title with a few letters filled in.
  },
  {
    // Was "Pictionary Party", a name that belongs to Mattel. The code folders and saved games keep
    // the old word; next.config.mjs sends the old address here.
    slug: "doodle-derby",
    shelf: "loud",
    color: "sky",
    pop: "plum",
    modes: ["teams"],
    href: "/games/doodle-derby",
    title: "Doodle Derby",
    tagline: "Draw on real paper while the phone runs the board, dice, word cards and timer. First team to the finish wins.",
    players: "2–4 teams",
    duration: "60 s per turn",
    theme: "paper",
    // Board spaces in category colours; the "★" space holds a team token.
  },
];

/** One game's entry, hidden ones included. */
export function findGame(slug) {
  return ALL_GAMES.find((game) => game.slug === slug);
}

/** Games shown on the hub. */
export const GAMES = ALL_GAMES.filter((game) => !game.hidden);

/** The hub's Movies / Others filter (a game's `topic`, "others" when it has none). */
export const GAME_TOPICS = [
  { value: "all", label: "All" },
  { value: "movies", label: "Movies" },
  { value: "others", label: "Others" },
];

/** The hub's shelves, top to bottom. */
export const GAME_SHELVES = [
  { value: "film", label: "Name the film" },
  { value: "stars", label: "Stars and clues" },
  { value: "songs", label: "Songs" },
  { value: "loud", label: "Act, draw, shout" },
  { value: "phone", label: "Quick hands" },
  { value: "cards", label: "Cards and puzzles" },
  { value: "cricket", label: "Cricket" },
];
