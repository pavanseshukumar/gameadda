/**
 * Catalogue of party games on the platform. Add an entry here when a new game
 * gets its own route under app/games/<slug>.
 *
 * Keep `tagline` and `duration` in step with the game's rules on its setup screen.
 *
 * `preview` drives the little tile strip on the home card:
 *   - style "hidden":   letters; empty strings render as hidden letter slots
 *   - style "jumble":   letters drawn tilted, like a scrambled rack
 *   - style "scramble": numbers = which strip of a poster sits in each slot, blurred
 *   - style "thermo":   numbers = temperature readings (0–100°), drawn as filled bars
 *   - style "wave":     numbers = equaliser bar heights (0–100%)
 *   - style "lineup":   letters; "?" is the imposter, the rest are crew silhouettes
 *   - style "chalk":    letters chalked over blanks; empty strings are blanks still to find
 *   - style "fill":     letters; empty strings are blanks, a filled-in movie title
 *   - style "ice":      letters on ice cubes; empty strings are gaps between words
 *   - style "marks":    "LETTER:mark" strings (mark = hit | near | miss), a marked guess
 *   - style "board":    hex colours = board spaces on a winding path; "★" marks the team token
 *   - style "swipe":    "✓" / "✗" = a turn's words, got it or passed
 *   - style "cards":    playing cards like "7H" / "KS" (rank + suit); empty strings are face down
 *   - style "spin":     hex colours as spinner weights; "*" before one marks where it stopped
 *   - style "emoji":    emoji on tilted stickers; empty strings are face-down stickers
 *   - style "ladder":   numbers = rung heights (0–100%); a rung lower than the one before is out of place
 *   - style "twins":   "emoji|colour" = a face-up card; empty strings are face-down cards
 *
 * `modes` drives the hub's All / Solo filter: "solo" when one player can play
 * alone (TeamSetup's Solo switch), "teams" for team or group play.
 *
 * `hidden: true` keeps a game off the hub (its route and code stay, for later).
 *
 * `theme` is the game's look (a `.theme-<name>` class in app/game-themes.css), used
 * by its route layout and by its card on the hub.
 */
const ALL_GAMES = [
  {
    slug: "guess-the-song",
    modes: ["solo", "teams"],
    href: "/games/guess-the-song",
    title: "Guess the Telugu Song",
    tagline: "Every team gets its own hidden song title. Call letters, guard your 3 lives, and name the song for a 5× bonus.",
    players: "Solo · 2–6 teams",
    duration: "~2 min per song",
    accent: ["#f6bd4a", "#ff8aa1"],
    theme: "songbook",
    preview: { style: "hidden", tiles: ["V", "E", "", "", "", "L", "A"] },
  },
  {
    slug: "jumble-rumble",
    modes: ["solo", "teams"],
    href: "/games/jumble-rumble",
    title: "Jumble Rumble",
    tagline: "Unscramble a Telugu movie title against the clock. Miss it, and the next team gets a steal.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    accent: ["#ef6448", "#0d7470"],
    theme: "tabletop",
    preview: { style: "jumble", tiles: ["K", "O", "D", "A", "U", "K", "D"] },
  },
  {
    // The slug predates the shuffle-and-blur reveal; kept so saved games and links still work.
    slug: "pixel-poster",
    modes: ["solo", "teams"],
    href: "/games/pixel-poster",
    title: "Poster Puzzle",
    tagline: "Name the movie from a shuffled, blurred poster. Guess early for 100, or wait for it to clear for 50.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    accent: ["#f5c542", "#ff5a4e"],
    theme: "marquee",
    preview: { style: "scramble", tiles: [4, 1, 6, 0, 3, 5, 2] },
  },
  {
    slug: "hot-and-cold",
    modes: ["solo", "teams"],
    href: "/games/hot-and-cold",
    title: "Hot & Cold",
    tagline: "Hunt down a secret Telugu movie. Every guess gets a temperature from shared cast, director and music.",
    players: "Solo · 2–6 teams",
    duration: "~5 min / round",
    accent: ["#4cc9f0", "#ff7043"],
    theme: "thermal",
    // Readings climbing toward the secret.
    preview: { style: "thermo", tiles: [4, 12, 9, 31, 53, 78, 100] },
  },
  {
    slug: "tune-in",
    modes: ["solo", "teams"],
    href: "/games/tune-in",
    title: "Tune In",
    tagline: "Play and pause a 30-second song clip, then name the Telugu movie. Guess within 5 seconds for 100.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    accent: ["#2346e0", "#e2432a"],
    theme: "dial",
    // Equaliser bar heights.
    preview: { style: "wave", tiles: [35, 70, 100, 55, 85, 40, 65] },
  },
  {
    slug: "music-director",
    modes: ["solo", "teams"],
    href: "/games/music-director",
    title: "Music Director",
    tagline: "Just listen: no song name, no movie. Pick the music director from four. Quick answers score more.",
    players: "Solo · 2–6 teams",
    duration: "~30 s / song",
    accent: ["#4c3bc9", "#f2c14e"],
    theme: "studio",
    // A mixing desk's level meters.
    preview: { style: "wave", tiles: [60, 85, 45, 100, 70, 55, 90] },
  },
  {
    slug: "name-the-singer",
    modes: ["solo", "teams"],
    href: "/games/name-the-singer",
    title: "Name the Singer",
    tagline: "Hear the voice, pick the playback singer from four. Sid Sriram or Anurag Kulkarni?",
    players: "Solo · 2–6 teams",
    duration: "~30 s / song",
    accent: ["#b8325a", "#5ee0b4"],
    theme: "mic",
    preview: { style: "wave", tiles: [30, 55, 80, 100, 80, 55, 30] },
  },
  {
    slug: "hi-lo",
    modes: ["solo", "teams"],
    href: "/games/hi-lo",
    title: "Hi-Lo",
    tagline: "Play a card and call higher or lower. Every right call wins a card and becomes the new top card, until you miss.",
    players: "Solo · 2–8 players",
    duration: "~30 s / hand",
    accent: ["#f2c14e", "#b8102b"],
    theme: "felt",
    // A run of calls, then the rest of the hand face down.
    preview: { style: "cards", tiles: ["4C", "9H", "6S", "JD", "AS", "", ""] },
  },
  {
    slug: "housie",
    modes: ["solo", "teams"],
    href: "/games/housie",
    title: "Housie",
    tagline: "Tambola for the whole family. Bring your tickets: we call the numbers out loud and keep track of who won what.",
    players: "1–12 players",
    duration: "~20 min / game",
    accent: ["#9f1239", "#f59e0b"],
    theme: "tambola",
    // A strip of ticket with a few numbers dabbed.
    preview: { style: "housie", tiles: ["*7", "", "22", "*41", "", "*68", "90"] },
  },
  {
    slug: "finger-tangle",
    modes: ["teams"],
    href: "/games/finger-tangle",
    title: "Finger Tangle",
    tagline: "Everyone’s fingers on one screen. Put a finger on your dot, keep it there, move when told. Let go and you’re out.",
    players: "2–5 players",
    duration: "~5 min / game",
    accent: ["#4f46e5", "#e11d48"],
    theme: "tangle",
    // Coloured dots scattered on the mat.
    preview: { style: "dots", tiles: ["#ef4444", "", "#3b82f6", "#eab308", "", "#22c55e", "#a855f7"] },
  },
  {
    slug: "tug-of-war",
    modes: ["teams"],
    href: "/games/tug-of-war",
    title: "Tug of War",
    tagline: "Two sides, one phone, all the thumbs you’ve got. Tap like mad to drag the knot over your line.",
    players: "2 players or teams",
    duration: "~3 min / game",
    accent: ["#92400e", "#dc2626"],
    theme: "rope",
    // Red pulls, the knot, blue pulls.
    preview: { style: "tug", tiles: ["r", "r", "-", "k", "-", "b", "b"] },
  },
  {
    slug: "code-breaker",
    modes: ["solo", "teams"],
    href: "/games/code-breaker",
    title: "Code Breaker",
    tagline: "Crack the phone’s secret colour code from exact and near clues. Work it out together, or race to be the one who cracks it.",
    players: "1–8 players",
    duration: "~10 min / game",
    accent: ["#4f46e5", "#db2777"],
    theme: "vault",
    // A guess: four pegs, then the clue dots.
    preview: { style: "pegs", tiles: ["#ef4444", "#3b82f6", "#eab308", "#22c55e", "", "●", "○"] },
  },
  {
    slug: "treasure-map",
    modes: ["teams"],
    href: "/games/treasure-map",
    title: "Treasure Map",
    tagline: "Hide the phone, tap Start, and let everyone hunt it by ear. It chirps on a beat you choose until someone finds it.",
    players: "2–8 players",
    duration: "~15 min / game",
    accent: ["#0f766e", "#b91c1c"],
    theme: "treasure",
    // A strip of map: parchment, a dotted trail, and X marks the spot.
    preview: { style: "map", tiles: ["", "·", "·", "·", "·", "X", ""] },
  },
  {
    slug: "steady-hands",
    modes: ["teams"],
    href: "/games/steady-hands",
    title: "Steady Hands",
    tagline: "Pass the phone round the circle without letting the marble touch the edge. Every pass shrinks the circle.",
    players: "2–8 players",
    duration: "~10 min / game",
    accent: ["#2f7d5b", "#c2410c"],
    theme: "marble",
    // A marble rolling across the felt.
    preview: { style: "marble", tiles: ["", "", "", "●", "", "", ""] },
  },
  {
    slug: "stop-at-ten",
    modes: ["solo", "teams"],
    href: "/games/stop-at-ten",
    title: "Stop at 10",
    tagline: "Start a hidden clock, stop it when you think ten seconds are up. Closest wins; twists hide the clock or tick off the beat.",
    players: "1–8 players",
    duration: "~10 min / game",
    accent: ["#d9481c", "#0f766e"],
    theme: "stopwatch",
    // An LCD readout, one digit hidden.
    preview: { style: "lcd", tiles: ["0", "9", ".", "9", "?"] },
  },
  {
    slug: "quick-draw",
    modes: ["teams"],
    href: "/games/quick-draw",
    title: "Quick Draw",
    tagline: "Up to four thumbs, one phone, one green light. First tap wins the point; jump early and you sit the draw out.",
    players: "2–4 players",
    duration: "~10 min / game",
    accent: ["#b45309", "#16a34a"],
    theme: "saloon",
    // Wait… wait… GO.
    preview: { style: "draw", tiles: ["w", "w", "w", "y", "w", "w", "g"] },
  },
  {
    slug: "hum-it",
    modes: ["solo", "teams"],
    href: "/games/hum-it",
    title: "Hum It",
    tagline: "One player hums a Telugu film song, no words allowed. The team shouts guesses; the others can steal.",
    players: "Solo · 2–6 teams",
    duration: "~45 s / song",
    accent: ["#7c3aed", "#db2777"],
    theme: "hum",
    // A hum, as sound bars.
    preview: { style: "hum", tiles: ["3", "6", "9", "5", "8", "4", "2"] },
  },
  {
    slug: "pass-the-bomb",
    modes: ["teams"],
    href: "/games/pass-the-bomb",
    title: "Pass the Bomb",
    tagline: "One phone is the bomb. Answer the challenge, pass it on, and don't be holding it when the secret fuse runs out.",
    players: "2–12 players",
    duration: "~15 min / game",
    accent: ["#dc2626", "#f97316"],
    theme: "fuse",
    // A fuse burning toward the bomb.
    preview: { style: "fuse", tiles: ["", "", "", "", "*", "", "💣"] },
  },
  {
    slug: "odd-one-out",
    modes: ["solo", "teams"],
    href: "/games/odd-one-out",
    title: "Odd One Out",
    tagline: "Four Telugu movies: three share a director, a composer or a star. Tap the one that doesn't, then name the link.",
    players: "Solo · 2–6 teams",
    duration: "~30 s / round",
    accent: ["#d42a4c", "#161a20"],
    theme: "prints",
    // Four prints, the odd one ringed.
    preview: { style: "odd", tiles: ["", "🎬", "🎬", "*🎸", "🎬", "", ""] },
  },
  {
    slug: "the-gist",
    modes: ["solo", "teams"],
    href: "/games/the-gist",
    title: "The Gist",
    tagline: "Read a short gist of a Telugu movie, or of one scene from it, and name the film. Stuck? Ask who's starring, or for another clue.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    accent: ["#b3261e", "#1b1a17"],
    theme: "script",
    // "A fly…", then the title blacked out.
    preview: { style: "script", tiles: ["A", "FLY", "…", "", "", "", ""] },
  },
  {
    slug: "cast-list",
    modes: ["solo", "teams"],
    href: "/games/cast-list",
    title: "Cast List",
    tagline: "Character names from a Telugu movie, read out one at a time. Name the film on the first name for 100.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    accent: ["#1e3a8a", "#f5a524"],
    theme: "callsheet",
    // "Bantu" being written on the cast list.
    preview: { style: "roll", tiles: ["B", "A", "N", "T", "U", "", ""] },
  },
  {
    slug: "emoji-talkies",
    modes: ["solo", "teams"],
    href: "/games/emoji-talkies",
    title: "Emoji Talkies",
    tagline: "A Telugu movie, told in emojis. Name it fast: it's worth 100 at the start and slides as the clock runs.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    accent: ["#ffcf3f", "#b8266a"],
    theme: "sticker",
    // ☂️👑 = Chatrapathi, then a few still face down.
    preview: { style: "emoji", tiles: ["☂️", "👑", "🌊", "", "", "", ""] },
  },
  {
    slug: "star-trio",
    modes: ["solo", "teams"],
    href: "/games/star-trio",
    title: "Star Trio",
    tagline: "Two stars from one Telugu movie. Name it, or call in a third star or a clue for fewer points.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    accent: ["#f2b632", "#8c1c2b"],
    theme: "billing",
    // Two names on the poster, the rest of the cast still hidden.
    preview: { style: "emoji", tiles: ["⭐", "⭐", "", "", "", "", ""] },
  },
  {
    slug: "directors-cut",
    modes: ["solo", "teams"],
    href: "/games/directors-cut",
    title: "Director's Cut",
    tagline: "One star and the director. Every wrong guess gets a hot-or-cold temperature on the way to the movie.",
    players: "Solo · 2–6 teams",
    duration: "~2 min / round",
    accent: ["#ffd23f", "#c2362b"],
    theme: "clapper",
    // Readings warming up toward the movie.
    preview: { style: "thermo", tiles: [6, 18, 30, 44, 61, 83, 100] },
  },
  {
    slug: "missing-link",
    modes: ["solo", "teams"],
    href: "/games/missing-link",
    title: "Missing Link",
    tagline: "Three Telugu movies, one person behind all of them: an actor, the director or the music director. Name the link.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    accent: ["#e2493b", "#c9a774"],
    theme: "corkboard",
    // Three movies pinned up, the link still to find.
    preview: { style: "emoji", tiles: ["🎬", "🎬", "🎬", "🔗", "", "", ""] },
  },
  {
    slug: "lost-in-translation",
    modes: ["solo", "teams"],
    href: "/games/lost-in-translation",
    title: "Lost in Translation",
    tagline: "A Telugu movie title, translated into English. Say the original Telugu title out loud. Fewer clues, more points.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / card",
    accent: ["#ffd84a", "#2c4fa8"],
    theme: "subtitle",
    // “Doll's house” → Bommarillu, half spelled out.
    preview: { style: "hidden", tiles: ["B", "O", "M", "", "", "", ""] },
  },
  {
    slug: "dumb-charades",
    modes: ["teams"],
    href: "/games/dumb-charades",
    title: "Dumb Charades",
    tagline: "Act out a Telugu film from 2000 on without a single word. Your team shouts, the clock ticks, and nobody’s allowed to pass.",
    players: "2–6 teams",
    duration: "~2 min / turn",
    accent: ["#b91c1c", "#b45309"],
    theme: "curtain",
    // Curtains either side of a lit stage with the word count.
    preview: { style: "curtain", tiles: ["c", "c", "", "🎬", "", "c", "c"] },
  },
  {
    slug: "head-rush",
    modes: ["teams"],
    href: "/games/head-rush",
    title: "Head Rush",
    tagline: "Phone on your forehead, team shouting clues. Swipe right for every word you get before the clock runs out.",
    players: "2–6 teams",
    duration: "~1 min / turn",
    accent: ["#ff8a4c", "#b3245f"],
    theme: "carnival",
    // A turn's words: got it, got it, passed…
    preview: { style: "swipe", tiles: ["✓", "✓", "✗", "✓", "✓", "✗", "✓"] },
  },
  {
    slug: "head-rush-kids",
    modes: ["teams"],
    href: "/games/head-rush-kids",
    title: "Head Rush Kids",
    tagline: "Head Rush for ages 5–7. Every card has a big picture, so little ones who can’t read yet can still act it out.",
    players: "2–6 teams",
    duration: "~90 s / turn",
    accent: ["#2563eb", "#9333ea"],
    theme: "crayon",
    // A turn's picture cards.
    preview: { style: "picture", tiles: ["🐘", "🍌", "🚌", "🦁", "☀️", "🐸", "🍦"] },
  },
  {
    slug: "imposter",
    modes: ["teams"],
    href: "/games/imposter",
    title: "Imposter",
    tagline: "Everyone knows the secret word except one of you. Give one-word clues, then vote out the faker.",
    players: "3–12 players",
    duration: "~5 min / round",
    accent: ["#c6f432", "#ff4d6d"],
    theme: "hideout",
    // A line-up of players; the "?" is the imposter.
    preview: { style: "lineup", tiles: ["", "", "", "?", "", "", ""] },
  },
  {
    slug: "word-swap",
    modes: ["solo", "teams"],
    href: "/games/word-swap",
    title: "Word Swap",
    tagline: "Set a sneaky secret word for the next team, then crack the one set for you. Six tries; every letter tells you something.",
    players: "Solo · 2–6 teams",
    duration: "~3 min / turn",
    accent: ["#2dd4bf", "#f472b6"],
    theme: "arcade",
    // A guess with every kind of mark.
    preview: { style: "marks", tiles: ["S:hit", "W:miss", "A:near", "P:hit", "S:miss", "", ""] },
  },
  {
    slug: "frozen-brains",
    modes: ["solo", "teams"],
    href: "/games/frozen-brains",
    title: "Frozen Brains",
    tagline: "FRY DRY ICE? Say the nonsense out loud, fast, until the real words pop out. Miss it and the next team steals.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / card",
    accent: ["#38bdf8", "#0b2236"],
    theme: "frost",
    // "FRY DRY ICE", squeezed onto ice cubes.
    preview: { style: "ice", tiles: ["F", "R", "Y", "", "I", "C", "E"] },
  },
  {
    slug: "release-ladder",
    modes: ["solo", "teams"],
    href: "/games/release-ladder",
    title: "Release Ladder",
    tagline: "Which came first? Drag a handful of Telugu movies into release order. 10 a rung, +20 for a perfect ladder.",
    players: "Solo · 2–6 teams",
    duration: "~1 min / round",
    accent: ["#ffb547", "#0f6b63"],
    theme: "boxoffice",
    // Rungs climbing in order, with one out of place.
    preview: { style: "ladder", tiles: [22, 35, 48, 86, 61, 74, 100] },
  },
  {
    slug: "twin-hunt",
    modes: ["solo", "teams"],
    href: "/games/twin-hunt",
    title: "Twin Hunt",
    tagline: "Flip two cards and find the twins: same picture, same colour. Match one and go again; miss and the next team pounces.",
    players: "Solo · 2–6 teams",
    duration: "~3 min / board",
    accent: ["#ff9f6b", "#3b44b0"],
    theme: "playroom",
    // Face-down cards with two twins turned up.
    preview: { style: "twins", tiles: ["", "🦊|oklch(0.88 0.12 50)", "", "", "🦊|oklch(0.88 0.12 50)", "🐸|oklch(0.8 0.12 140)", ""] },
  },
  {
    slug: "fill-the-film",
    modes: ["solo", "teams"],
    href: "/games/fill-the-film",
    title: "Fill the Film",
    tagline: "Every team works down its own list of Telugu movie blanks. Guess right to go again; ask for a letter or clue and the turn passes.",
    players: "Solo · 2–6 teams",
    duration: "~15 min / game",
    accent: ["#c32f27", "#1d1a16"],
    theme: "listings",
    // A title with a few letters filled in.
    preview: { style: "fill", tiles: ["O", "", "K", "", "", "U", ""] },
  },
  {
    slug: "hangman",
    modes: ["solo", "teams"],
    href: "/games/hangman",
    title: "Hangman",
    tagline: "Every team gets its own hidden word. Call letters and solve it before six misses finish the stick figure.",
    players: "Solo · 2–6 teams",
    duration: "~2 min / word",
    accent: ["#f6d65c", "#ff9ab8"],
    theme: "chalkboard",
    // A half-solved word on the chalkboard.
    preview: { style: "chalk", tiles: ["G", "", "L", "", "", "W", "S"] },
  },
  {
    slug: "pictionary",
    modes: ["teams"],
    href: "/games/pictionary",
    title: "Pictionary Party",
    tagline: "Draw on real paper while the phone runs the board, dice, word cards and timer. First team to the finish wins.",
    players: "2–4 teams",
    duration: "60 s per turn",
    accent: ["#f0603d", "#f2b01e"],
    theme: "paper",
    // Board spaces in category colours; the "★" space holds a team token.
    preview: { style: "board", tiles: ["#F4A62A", "#3D8BF2", "#2FAE72", "★", "#8E63E6", "#EF6A43", "#E2508E"] },
  },
];

/** Games shown on the hub. */
export const GAMES = ALL_GAMES.filter((game) => !game.hidden);

/** Hub filter options, in order. (Every game can be played in teams, so there is no Teams filter.) */
export const GAME_MODES = [
  { value: "all", label: "All" },
  { value: "solo", label: "Solo" },
];
