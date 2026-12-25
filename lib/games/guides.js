/**
 * The written guide for every game, shown at /how-to-play/<slug>. Server only: it reads the
 * scoring numbers from each game's engine, so the text can't drift from the rules.
 *
 *   about    what the game is, in a paragraph or two
 *   need     what to have ready
 *   steps    how a game goes, in order
 *   scoring  what earns or costs points, one line each
 *   tips     for playing better, or for a better evening
 *
 * A game on the hub must have one: the build fails without it (app/how-to-play/[slug]/page.js).
 */
import * as castList from "./cast-list/engine";
import { CLUE_POINTS } from "./clue-cards/engine";
import * as journey from "./cricket/journey";
import * as statDuel from "./cricket/statDuel";
import * as fillTheFilm from "./fill-the-film/engine";
import * as frozenBrains from "./frozen-brains/engine";
import * as hotCold from "./hot-and-cold/engine";
import { PRIZES } from "./housie/calls";
import * as humIt from "./hum-it/engine";
import * as imposter from "./imposter/engine";
import * as jumble from "./jumble-rumble/engine";
import * as missingLink from "./missing-link/engine";
import * as musicQuiz from "./music-quiz/engine";
import * as oddOneOut from "./odd-one-out/engine";
import * as poster from "./pixel-poster/engine";
import * as ladder from "./release-ladder/engine";
import * as starCast from "./star-cast/engine";
import * as stopAtTen from "./stop-at-ten/engine";
import * as gist from "./the-gist/engine";
import * as treasure from "./treasure-map/engine";
import * as tuneIn from "./tune-in/engine";
import * as twinHunt from "./twin-hunt/engine";

const ONE_SCREEN = "One phone, tablet or laptop that everyone can see.";
const WITH_SOUND = "One device with the volume up, and an internet connection for the song clips.";
const [CLUE_1, CLUE_2, CLUE_3] = CLUE_POINTS;

export const GUIDES = {
  "jumble-rumble": {
    about: [
      "Jumble Rumble takes the title of a Telugu movie, breaks it into letter tiles and shuffles them. You put the letters back in order before the clock runs out. Titles use their usual English spelling.",
      "It is a good first game of the evening: the rules take ten seconds to explain, and everyone round the screen can shout at once.",
    ],
    need: ONE_SCREEN,
    steps: [
      "Choose Solo, or add two to six teams, and pick how many seconds each turn gets.",
      "When your team is ready, start the turn. The jumbled tiles appear and the clock begins.",
      "Tap the tiles in order to drop them into the slots. Tap a hint if you are stuck.",
      "If you get it wrong or run out of time, the next team has one chance to steal, with half the time.",
      "The next round starts with a new title. Keep going for as long as you like and end the game when you want the final scores.",
    ],
    scoring: [
      `Solving the title is worth ${jumble.BASE_POINTS} points, plus 1 for every second left.`,
      `Each hint takes off ${jumble.HINT_COST}, but a solved title is always worth at least ${jumble.MIN_BASE} before the time bonus.`,
      "A steal starts at half the points and drops as its clock runs.",
    ],
    tips: [
      "Look for common endings first. Many titles end in “-du”, “-am” or “-lu”, and placing those leaves far fewer letters to sort.",
      "A hint early on usually costs less than the seconds you would spend stuck.",
    ],
  },

  "pixel-poster": {
    about: [
      "Poster Puzzle shows you a Telugu movie poster that has been cut into tiles, shuffled and blurred. You name the film from whatever you can make out: a colour, a pose, half a face.",
      "Halfway through the turn the picture becomes much clearer, and the points drop. The game is about how early you dare to guess.",
    ],
    need: "One screen everyone can see, the bigger the better, and an internet connection to load the posters.",
    steps: [
      "Set up your teams or play solo, and pick the turn length and which films to include.",
      "Start the turn and look for colours, clothes and shapes you recognise.",
      "Type as many guesses as you like. A wrong guess costs only time.",
      "Buy a clue if you need one: the year, who is in it, the director or the music director.",
      "If time runs out, the next team gets one steal on the clearest version of the poster, with half the time.",
    ],
    scoring: [
      `Naming the film is worth ${poster.STAGE_POINTS[0]} points at first and ${poster.STAGE_POINTS.at(-1)} once the poster has cleared.`,
      `Each clue takes off ${poster.CLUE_COST}.`,
      "A steal starts at half the points and drops halfway through.",
    ],
    tips: [
      "Step back from the screen, or squint. Blurred shapes are easier to read from further away.",
      "Guess early even if you are not sure, since wrong guesses are free.",
    ],
  },

  "hot-and-cold": {
    about: [
      "Somewhere in the game is one secret Telugu movie. You find it by guessing other movies. Every guess gets a temperature that tells you how much it has in common with the secret: the director, the cast, the music, the year and the genre.",
      "All the guesses stay on one shared board, so every team learns from everyone else’s tries. It is slower and more thoughtful than the other movie games.",
    ],
    need: ONE_SCREEN,
    steps: [
      "The first team guesses any Telugu movie it can think of.",
      "Read the temperature and the details the two films share.",
      "The turn passes to the next team after each guess, or when the time runs out.",
      "Use what is on the board to move closer. Any team can spend points on a hint: the decade, the star, the director or the music.",
      "The first team to name the secret film wins the pot.",
    ],
    scoring: [
      `The pot starts at ${hotCold.POT_START}. Every guess takes off ${hotCold.GUESS_COST} and every hint ${hotCold.HINT_COST}.`,
      `It never falls below ${hotCold.MIN_POT}, so a long round is still worth winning.`,
    ],
    tips: [
      "Open with films from different decades and different stars. Two cold guesses can rule out a lot.",
      "When a guess comes up warm, change one thing at a time: same director with another star, then same star with another director.",
      "Be careful what you reveal. A very hot guess helps the next team as much as it helps you.",
    ],
  },

  "tune-in": {
    about: [
      `Tune In plays a clip of up to ${tuneIn.CLIP_SECONDS} seconds from a Telugu film song. You name the movie the song is from, not the song itself.`,
      "What counts is how much of the clip you have heard. You can pause at any point to argue about it, and your points are held while you do.",
    ],
    need: WITH_SOUND,
    steps: [
      "Set up your teams, choose a turn length and turn the volume up.",
      "Tap the record to play. The song and your clock start together.",
      "Pause whenever you like. You can still type guesses while the song is paused.",
      "Type the name of the movie. Wrong guesses cost only time.",
      "Out of time? The next team can steal. The clip starts again from the beginning for them, with half the time.",
    ],
    scoring: [
      ...tuneIn.LISTEN_TIERS.map(([upTo, points], i) =>
        Number.isFinite(upTo) ? `Named within ${upTo} seconds of the clip: ${points} points.` : `Named after ${tuneIn.LISTEN_TIERS[i - 1][0]} seconds: ${points} points.`,
      ),
      `A clue takes off ${tuneIn.CLUE_COST}. A steal is worth half.`,
    ],
    tips: [
      "Pause after two or three seconds. The opening instruments often give a film away before anyone sings.",
      "If you know the singer or composer but not the film, work through the films they did together.",
    ],
  },

  "music-director": {
    about: [
      "Music Director plays a Telugu film song without telling you its name or the movie. You decide who composed it, from four names.",
      "It suits people who say “that is so obviously Thaman” within two seconds, and it settles whether they are right.",
    ],
    need: WITH_SOUND,
    steps: [
      "Set up your teams and choose how long each song gets.",
      "Press play. The clock starts with the song.",
      "Pick one of the four music directors. You get a single try.",
      "See the answer, with the song and the film it came from.",
      "Every team gets one song a round, always in the same order.",
    ],
    scoring: [
      `A right answer is worth ${musicQuiz.START_POINTS} points at the start, sliding down to ${musicQuiz.END_POINTS} by the end of the clock.`,
      "A wrong answer, or no answer, scores nothing.",
    ],
    tips: [
      "Listen to the percussion and the way the song is arranged as well as the tune.",
      "You only get one pick, so spend a few seconds if two names both seem possible.",
    ],
  },

  "name-the-singer": {
    about: [
      "Name the Singer plays a Telugu film song and asks whose voice it is. Four playback singers are on the screen, and one of them is right.",
      "You do not see the title or the film until after you have answered, so the voice is all you have to go on.",
    ],
    need: WITH_SOUND,
    steps: [
      "Set up your teams and choose how long each song gets.",
      "Press play and wait for the voice to come in.",
      "Tap one of the four singers. There is no second try.",
      "See who it was, along with the song and the film.",
      "Pass to the next team. Everyone gets one song a round.",
    ],
    scoring: [
      `A right answer is worth ${musicQuiz.START_POINTS} points at the start, sliding down to ${musicQuiz.END_POINTS}.`,
      "A wrong answer, or running out of time, scores nothing.",
    ],
    tips: [
      "Rule out the names that cannot be right first. Four choices often become two straight away.",
      "Listen to how a line ends. Singers are often easiest to tell apart on long, held notes.",
    ],
  },

  "hi-lo": {
    about: [
      "Hi-Lo is the old higher-or-lower card game with one decision added: you choose which of your own cards to play. A king makes “lower” a safe call, an ace makes “higher” a safe call, and a seven is close to a coin toss.",
      "Each player has a small hand and tries to keep a run of right calls going for as long as possible.",
    ],
    need: "One phone to pass round. It deals the cards, so you don’t need a real deck.",
    steps: [
      "Play alone or with two to eight players, and choose how many cards everyone is dealt.",
      "On your turn, look at your hand and tap a card to put it on top.",
      "Call whether the next card from the deck will be higher or lower.",
      "If you are right, you win the card and it becomes the new top card. Call again.",
      "If you are wrong, that run ends. Play your next card. When your hand is empty, pass the phone.",
    ],
    scoring: [
      "Every right call wins one card, and the player with the most cards wins.",
      "Aces are low. A card of the same rank counts as a miss, whichever way you called.",
      "Playing solo, your best result is saved for each hand size.",
    ],
    tips: [
      "Save your aces and kings for when you need a safe start.",
      "Remember which cards have gone. The deck is shared, so late calls get easier if you have been paying attention.",
    ],
  },

  housie: {
    about: [
      "Housie, also called Tambola, is a family classic. Players mark numbers on their tickets as they are called, and shout when they complete a prize.",
      "PlayGarage does the caller’s job. It calls the numbers from 1 to 90, reads them out loud if you want, and keeps a record of which prizes have been won and by whom. You bring the tickets.",
    ],
    need: "A Housie ticket and a pen for each player, and one device as the caller. A TV or laptop works well.",
    steps: [
      "Add the players’ names and choose which prizes you are playing for.",
      "Choose a pace: a new number every few seconds, or only when you tap.",
      "Start calling. Everyone marks the numbers on their own ticket.",
      "When someone shouts a prize, pause and check their ticket against the board of called numbers.",
      "Record the winner on the prize sheet and carry on. If you tapped the wrong name, you can undo it.",
      "Calling stops once every prize has been won.",
    ],
    scoring: PRIZES.map((p) => `${p.label} (${p.note.charAt(0).toLowerCase()}${p.note.slice(1)}): ${p.points} points.`),
    tips: [
      "Agree before you start what happens if two people shout at the same time.",
      "Choose a slower pace if children or grandparents are marking their own tickets.",
      "PlayGarage only keeps track of prizes. It does not handle money.",
    ],
  },

  "treasure-map": {
    about: [
      "Treasure Map is hide and seek with the phone as the treasure. One player hides it, and everyone else finds it by listening: it chirps at a steady beat until somebody picks it up.",
      "It works in one room or across a whole house, and children can play it with adults on equal terms.",
    ],
    need: "One phone with the volume all the way up and silent mode off, and somewhere safe to hide it.",
    steps: [
      "Add two to eight players, then choose the hunt time and how often the phone chirps.",
      "Everyone except the hider closes their eyes.",
      "The hider hides the phone, taps Start and walks away. A horn begins the hunt.",
      "Follow the chirps. With tricky volume on, some are loud and some are barely there.",
      "Whoever finds it taps Found it! and picks their name.",
      "Pass the phone to the next hider until everyone has had a turn.",
    ],
    scoring: [
      "The finder gets 3, 2 or 1 points, depending on how quickly they found it.",
      `If nobody finds it in time, the hider gets ${treasure.HIDER_POINTS}.`,
    ],
    tips: [
      "Soft things such as cushions muffle the sound, and hard corners bounce it around.",
      "Never hide the phone where it could fall, get wet, get hot or be sat on.",
      "With small children, choose a shorter gap between chirps.",
    ],
  },

  "steady-hands": {
    about: [
      "Steady Hands puts a marble on the screen that rolls whenever the phone tilts. You keep it inside a circle while the phone is passed from hand to hand.",
      "Each pass makes the circle smaller and the marble livelier, so the game always ends in a wobble.",
    ],
    need: "One phone with a tilt sensor, held in portrait. It doesn’t work on a laptop. Your phone may ask for permission to use motion.",
    steps: [
      "Sit or stand in a circle, so it is obvious who comes next, and add two to eight players.",
      "The first player holds the phone flat on their palm and starts.",
      "Keep the marble away from the edge.",
      "When the phone calls “Pass!”, hand it to the next player without letting the marble touch the edge.",
      "If the marble hits the edge, whoever is responsible loses a life and the marble goes back to the middle.",
    ],
    scoring: [
      "There are no points. Everyone starts with one to three lives, and the last player left wins.",
      "For the first couple of seconds of a pass, the marble is still the passer’s responsibility.",
    ],
    tips: [
      "Pass with a flat palm under the phone. Handing it over by the edges is what tips it.",
      "Make small corrections. Most lives are lost by overreacting to a slow roll.",
    ],
  },

  "stop-at-ten": {
    about: [
      "How long is ten seconds? Stop at 10 asks you to start a hidden clock and stop it when you think the time is up. Most people are much further out than they expect.",
      "Twists can change things from round to round, such as a clock that runs at the wrong speed or a ticking sound that isn’t quite in seconds.",
    ],
    need: "One phone to pass round. Up to eight can play, and you can practise alone.",
    steps: [
      "Choose the number of rounds, and whether the target is always ten seconds or changes each round.",
      "On your turn, read the twist if there is one, then tap Start.",
      "Tap again when you think the target time has passed.",
      "Pass the phone on. Nobody sees a time until everyone has played.",
      "The whole round is then shown at once, closest first.",
    ],
    scoring: [
      `The closest three players get ${stopAtTen.PLACE_POINTS.join(", ")} points.`,
      `Stopping within ${stopAtTen.BULLSEYE_MS / 1000} seconds of the target adds a ${stopAtTen.BULLSEYE_POINTS}-point bullseye bonus.`,
    ],
    tips: [
      "Say a steady phrase in your head for each second instead of counting fast.",
      "On the ticking twist, ignore the sound completely. It is there to throw you off.",
    ],
  },

  scorecard: {
    about: [
      "Scorecard gives you an IPL player’s career in numbers, and you work out who it is. You start with whether he bats or bowls, the years he played and his best figures.",
      "The numbers cover every player with at least 30 IPL matches. You can keep to the biggest names or include everyone.",
    ],
    need: ONE_SCREEN,
    steps: [
      "Choose Stars or all players, and a time limit if you want one.",
      "Read the numbers and type a name. A surname is enough if only one player has it.",
      "Stuck? Ask for the teams he played for.",
      "Still stuck? Ask for four names and tap one. You only get one try at this stage.",
      "Pass to the next team for a new card.",
    ],
    scoring: [
      `Named from the numbers alone: ${CLUE_1} points.`,
      `After seeing his teams: ${CLUE_2} points.`,
      `Picked from four names: ${CLUE_3} points.`,
    ],
    tips: [
      "Start with the years. They rule out more players than the runs do.",
      "Small spelling slips are fine, and wrong typed guesses cost only time, so try the name you are thinking of.",
    ],
  },

  "stat-duel": {
    about: [
      "Stat Duel puts two IPL players side by side with one career number, such as runs, sixes, wickets or catches. You can see the first player’s number. You decide whether the second player has more or fewer.",
      "Every right call brings in a new player to compare, so one good turn can run and run.",
    ],
    need: ONE_SCREEN,
    steps: [
      "Set up your teams, or play solo for your best streak.",
      "Check which number this turn is about.",
      "Look at the player whose number is showing, and call More or Fewer for the other one.",
      "If you are right, his number becomes the one to beat and another player comes in.",
      "The turn ends when you miss. Then pass the phone.",
    ],
    scoring: [
      `Every right call is worth ${statDuel.CALL_POINTS} points.`,
      `A turn ends after ${statDuel.MAX_STREAK} right calls in a row, so the most you can score is ${statDuel.CALL_POINTS * statDuel.MAX_STREAK}.`,
    ],
    tips: [
      "Think about how long someone played. A long career often beats a brilliant short one.",
      "Two players never have the same number, so there is always a right answer.",
    ],
  },

  "jersey-journey": {
    about: [
      "Jersey Journey shows you the IPL teams one player turned out for, in order, one at a time. You name him as early as you can.",
      "Only players who changed teams are included. Franchises that changed their name are shown under the current one, so Delhi Daredevils appear as Delhi Capitals.",
    ],
    need: ONE_SCREEN,
    steps: [
      "Choose Stars or all players, and a time limit if you want one.",
      "You see the player’s first IPL team. Type who you think he is.",
      "A wrong guess shows his next team. You can also ask for the next team without guessing.",
      "When every team is showing, wrong guesses give you hints instead, such as the years he played.",
      "Pass to the next team for a new player.",
    ],
    scoring: [
      `Naming him from the first team is worth ${journey.START_POINTS} points.`,
      `Each extra team takes off ${journey.STOP_COST} and each hint ${journey.HINT_COST}.`,
      `A right answer is never worth less than ${journey.MIN_POINTS}.`,
    ],
    tips: [
      "The order matters as much as the teams. Say the journey out loud and someone will often finish it.",
      "A surname is enough if only one player has it.",
    ],
  },

  "quick-draw": {
    about: [
      "Quick Draw is a reaction game for two to four people on one phone. The screen waits, then turns green, and the first thumb down wins the point.",
      "It also tries to trick you with yellow flashes, “TAP!” on the wrong colour and a buzz with no green at all. Holding back matters as much as being fast.",
    ],
    need: "One phone or tablet, flat on a table, that everyone can reach.",
    steps: [
      "Add the players, the score to reach and how many fakes you want.",
      "Lay the phone flat. Two players face each other, and three or four each take a slice of the screen.",
      "Hold a thumb just above your own part of the screen and wait.",
      "Tap only when the screen turns green.",
      "If you tap too early or fall for a fake, you sit out until the next draw.",
    ],
    scoring: [
      "The first tap on green wins 1 point.",
      "If everyone else jumps early, the last player still waiting gets the point.",
      "The first player to reach the target score wins.",
    ],
    tips: [
      "Watch the colour of the whole screen and ignore the words.",
      "Turn the fakes off for young children, and set them to Lots for people who think they are quick.",
    ],
  },

  "hum-it": {
    about: [
      "In Hum It, one player looks at the name of a Telugu film song and hums it while their team guesses. Words are not allowed.",
      "You don’t need to be a good singer. A badly hummed song that everyone still recognises is the best part of the game.",
    ],
    need: "One phone and at least two people. No internet is needed, because you make the music.",
    steps: [
      "Pass the phone to one player on the team. Only they look at the song.",
      "They hide the song and start the clock.",
      "They hum, whistle or “la la” the tune. No lyrics and no acting.",
      "The team shouts guesses. Tap the button when someone gets it.",
      "If time runs out, every other team gets one shout to steal it.",
    ],
    scoring: [
      `Your own team names it in time: ${humIt.GUESS_POINTS} points.`,
      `Another team steals it: ${humIt.STEAL_POINTS} point.`,
      "The group decides whether a guess was close enough.",
    ],
    tips: [
      "Go straight to the chorus. It is the part people know.",
      "Tap the beat with your hand if the tune alone isn’t working.",
      "Take turns humming, so the same person isn’t doing it all evening.",
    ],
  },

  "pass-the-bomb": {
    about: [
      "Pass the Bomb is a hot-potato word game. The phone is the bomb, and the screen shows a challenge such as “Something in a kitchen”. You answer out loud and get rid of the phone.",
      "Nobody knows how long the fuse is, and it gets shorter every round.",
    ],
    need: "One phone and two to twelve players sitting in a circle.",
    steps: [
      "Add the players, then choose the lives, the fuse length and the challenge packs.",
      "Light the fuse and read the challenge out loud.",
      "Give an answer that fits, then hand the phone to the player on your left.",
      "No repeats. If the group shouts “Nope!”, you keep the phone until you give a good answer.",
      "Whoever is holding the phone when it goes off loses a life and starts the next round.",
    ],
    scoring: ["There are no points. When your lives run out, you are out.", "The last player left wins."],
    tips: [
      "Listen for answers while you wait, and have two ready in case someone says yours first.",
      "Agree on how strict you will be before you start. Quick, generous judging keeps the game moving.",
    ],
  },

  "odd-one-out": {
    about: [
      "Odd One Out shows four Telugu movies. Three of them share a director, a music director or a lead actor. You find the one that doesn’t belong.",
      "Spotting it is half the job. For the bonus, you also say who the other three have in common.",
    ],
    need: ONE_SCREEN,
    steps: [
      "Set up your teams or play solo, and choose the turn length.",
      "Start the turn and compare the four films.",
      "Tap the odd one out. You get one tap.",
      "If you are right, choose the link between the other three from four names.",
      "The next team gets four new films.",
    ],
    scoring: [
      `Finding the odd one out is worth ${oddOneOut.SPOT_START} points at first, sliding down to ${oddOneOut.SPOT_END}.`,
      `Naming the link adds ${oddOneOut.LINK_BONUS}.`,
      `A hint that tells you what kind of link it is costs ${oddOneOut.HINT_COST}.`,
      "A wrong first tap ends the round with nothing.",
    ],
    tips: [
      "Look for two films you are sure share someone, then test the other two against them.",
      "If no star links them, think about who made the music.",
    ],
  },

  "the-gist": {
    about: [
      "The Gist tells you the story of a Telugu movie in a few lines, with the title and every name blanked out. You work out which film it is.",
      "Some plots give themselves away in one sentence. Others turn out to describe half the films you have ever seen.",
    ],
    need: `${ONE_SCREEN} It helps to have one person read the story out loud.`,
    steps: [
      "Set up your teams and choose the turn length.",
      "Start the turn and read the story.",
      "Type as many guesses as you like. Wrong ones cost only time.",
      "Buy a clue if you need one: the stars, the year, the director or the music.",
      "If time runs out, the next team gets one steal with half the time.",
    ],
    scoring: [
      `Naming the film is worth ${gist.START_POINTS} points at the start, sliding down to ${gist.END_POINTS} as the clock runs.`,
      `Each clue takes off ${gist.CLUE_COST}.`,
      "A steal is worth half.",
    ],
    tips: [
      "Look for the unusual detail, such as a job, a place or an object, and ignore the love story and the revenge.",
      "Ask who is starring before you ask for the year. It usually narrows things down faster.",
    ],
  },

  "cast-list": {
    about: [
      "Cast List gives you the names of characters in a Telugu movie, one at a time, and you name the film. If you see Kattappa, you know it is Baahubali.",
      "The names are the characters’, not the actors’, so it rewards people who really watched the film.",
    ],
    need: ONE_SCREEN,
    steps: [
      "Set up your teams or play solo.",
      "Start the turn. The first character name appears.",
      "Type the film, or ask for another name.",
      "You can also buy a clue: the year, who is starring, the director or the music.",
      "If time runs out, the next team gets one steal, with the same names still showing.",
    ],
    scoring: [
      `The film is worth ${castList.NAME_WORTH.join(", then ")} points as more names are shown.`,
      `Each clue takes off ${castList.CLUE_COST}.`,
      "A steal gets half the time and half the points.",
    ],
    tips: [
      "Say the name out loud the way it is said in the film. Hearing it helps more than reading it.",
      "Common first names could be from anywhere. Ask for the next name early when you get one.",
    ],
  },

  "star-trio": {
    about: [
      "Star Trio gives you two names from the cast of one Telugu movie. You name the film they were in together.",
      "The pair is picked at random from the cast, so it might be the two leads, or a villain and a comedian who shared one scene.",
    ],
    need: ONE_SCREEN,
    steps: [
      "Set up your teams or play solo, and choose the turn length.",
      "Read the two names and think of films they share.",
      "Type your guess. You can guess as often as you like.",
      "Ask for a third star, or a clue such as the year, director or music, if you need it.",
      "If time runs out, the next team can steal with everything still showing.",
    ],
    scoring: [
      `Naming the film is worth ${starCast.START_POINTS} points.`,
      `Each extra star takes off ${starCast.STAR_COST}, and each clue ${starCast.CLUE_COST}.`,
      `A steal starts at ${starCast.STEAL_START}.`,
    ],
    tips: [
      "Start with the less famous name. They have fewer films to check.",
      "If the pair have worked together often, the year is the clue to buy.",
    ],
  },

  "directors-cut": {
    about: [
      "Director’s Cut gives you one star and the director of a Telugu movie. That sounds easy until you remember how often some of them have worked together.",
      "Wrong guesses help. If you name a real Telugu film, you get a temperature that shows how close it is to the answer.",
    ],
    need: ONE_SCREEN,
    steps: [
      "Set up your teams or play solo, and choose the turn length.",
      "Read the two names and type a film.",
      "If it is wrong, check the temperature and what the two films have in common.",
      "Ask for another star, or for the year, music or genre, if you are stuck.",
      "If time runs out, the next team can steal with half the time.",
    ],
    scoring: [
      `Naming the film is worth ${starCast.START_POINTS} points.`,
      `Each temperature reading takes off ${starCast.READING_COST}. Another star costs ${starCast.STAR_COST}, and a clue ${starCast.CLUE_COST}.`,
      "A steal starts at half the points.",
    ],
    tips: [
      "Use your first guess to test a period of the director’s career, even if you doubt it is right.",
      "Pick films from the list that appears as you type, so you are sure to get a reading.",
    ],
  },

  "missing-link": {
    about: [
      "Missing Link shows three Telugu movies. One person worked on all of them: an actor, the director or the music director. You name that person.",
      "If the three films really share more than one person, any of them is a right answer.",
    ],
    need: ONE_SCREEN,
    steps: [
      "Set up your teams or play solo, and choose the turn length.",
      "Read the three films and type a name. Wrong guesses cost only time.",
      "Buy a clue if you need one: the kind of link, a fourth film or the person’s initials.",
      "Still stuck? Ask for four names and choose one.",
      "If time runs out, the next team gets one steal, with every clue still showing.",
    ],
    scoring: [
      `Naming the link is worth ${missingLink.START_POINTS} points.`,
      `Each clue takes off ${missingLink.CLUE_COST}, and four names to choose from takes off ${missingLink.CHOICES_COST}.`,
      `A steal starts at ${missingLink.STEAL_START}.`,
    ],
    tips: [
      "If the three films have different heroes, think about the director and the music before supporting actors.",
      "The fourth film is often the most useful clue, because it can rule out several names at once.",
    ],
  },

  "lost-in-translation": {
    about: [
      "Lost in Translation turns Telugu movie titles into English, word for word, and you turn them back. “Doll’s house” is Bommarillu.",
      "Some translations are beautiful and some are very silly. Either way, you need both languages in your head at once.",
    ],
    need: `${ONE_SCREEN} At least one Telugu speaker on each team helps a lot.`,
    steps: [
      "Set up your teams or play solo, with a time limit if you want one.",
      "Read the English title out loud.",
      "Type the original Telugu title in English letters, or pick it from the list as you type.",
      "Stuck? Ask for the year and the story, then for the stars and the director.",
      "Pass to the next team for a new card.",
    ],
    scoring: [
      `Named from the translation alone: ${CLUE_1} points.`,
      `With the year and story: ${CLUE_2} points.`,
      `With the stars and director: ${CLUE_3} points.`,
    ],
    tips: [
      "Translate each word separately, then try other Telugu words with the same meaning.",
      "Don’t worry about exact spelling. Small slips are accepted.",
    ],
  },

  "tagline-trail": {
    about: [
      "Tagline Trail shows the line printed on a Telugu movie’s poster, and you name the film it was selling. “The Ultimate Revenge Story.” is Eega.",
      "If a tagline mentions a name from the film, it is blanked out.",
    ],
    need: ONE_SCREEN,
    steps: [
      "Set up your teams or play solo, with a time limit if you want one.",
      "Read the tagline and type the film.",
      "Stuck? Ask for the year and the genre.",
      "Still stuck? Ask for the stars and four films to choose from. You then get a single try.",
      "Pass to the next team for a new card.",
    ],
    scoring: [
      `Named from the tagline alone: ${CLUE_1} points.`,
      `With the year and genre: ${CLUE_2} points.`,
      `With the stars and four films to choose from: ${CLUE_3} points.`,
    ],
    tips: [
      "Read it in the voice of a trailer. The tone often tells you the genre.",
      "Wrong typed guesses are free, so try a few before you ask for the four films.",
    ],
  },

  "scene-stealer": {
    about: [
      "Scene Stealer starts with one small spot of a still from a Telugu movie, zoomed right in. You name the film from a sleeve, a wall or a bit of sky.",
      "Every clue zooms out, so you see more of the scene for fewer points.",
    ],
    need: "One screen everyone can see, and an internet connection to load the stills.",
    steps: [
      "Set up your teams or play solo, with a time limit if you want one.",
      "Start the card and look closely at the detail.",
      "Type the film. Wrong guesses cost only time.",
      "Zoom out halfway to see more of the scene, and the year.",
      "Zoom out fully to see the whole still and who is in the film.",
    ],
    scoring: [
      `Named from the close-up: ${CLUE_1} points.`,
      `Halfway out, with the year: ${CLUE_2} points.`,
      `The whole scene, with the stars: ${CLUE_3} points.`,
    ],
    tips: [
      "Look at the colours and the light. A film often has its own look from start to finish.",
      "Put it on a TV if you can. The close-ups are hard to read on a small phone.",
    ],
  },

  "dumb-charades": {
    about: [
      "Dumb Charades is the party game everyone already knows. One player acts out a film without speaking, and their team shouts guesses. Here the films are Telugu, from 2000 on.",
      "The app picks the film, hides it from everyone else, keeps time and adds up the score. You don’t need slips of paper, and nobody has to think up titles.",
    ],
    need: "One phone, at least two teams of two, and some space to move.",
    steps: [
      "Add two to six teams, then choose the turn length, the number of rounds and which years the films come from.",
      "The team picks an actor, who takes the phone, looks at the film and hides the screen.",
      "The actor shows the number of words on their fingers, then acts out each word or the whole story.",
      "No speaking, no mouthing words and no pointing at things that spell it out.",
      "Tap Guessed it when the team gets it. If time runs out, the film is shown to everyone.",
    ],
    scoring: ["Each film guessed in time is worth 1 point.", "The team with the most points after the last round wins."],
    tips: [
      "Agree on signs before you start, such as “sounds like”, “short word” and “the whole thing”.",
      "If a word is hard to act, skip it and come back. Teams often guess the title from the other words.",
    ],
  },

  "head-rush": {
    about: [
      "In Head Rush you hold the phone to your forehead with a word on the screen. Everyone can see it except you. Your team describes it, acts it out or hums it, and you guess as many as you can before time runs out.",
      "Categories include Telugu movies, Tollywood stars, food, animals and actions, so you can match the words to the people in the room.",
    ],
    need: "One phone and at least two teams of two.",
    steps: [
      "Choose the categories, the turn length, the words per turn and the number of rounds.",
      "The guesser holds the phone sideways on their forehead, with the screen facing the team.",
      "The team gives clues without saying the word itself.",
      "Got it? Swipe right. Stuck? Swipe left to pass.",
      "After the turn, check the list and fix any wrong swipes. Then pass the phone to the next team.",
    ],
    scoring: ["Every word guessed is worth 1 point. Passing costs nothing.", "The team with the most words after the last round wins."],
    tips: [
      "Pass quickly. Ten seconds on one hard word can cost you three easy ones.",
      "One person giving clear clues beats five people shouting.",
    ],
  },

  "head-rush-kids": {
    about: [
      "Head Rush Kids is a gentler version of Head Rush, made for children of about 5 to 7. Every card has a big picture as well as the word, so children who can’t read yet can still give clues.",
      "The words come from their world: animals, food, things at home, things that go, and actions that are fun to do.",
    ],
    need: "One phone, two teams and a grown-up to help with the swiping.",
    steps: [
      "Pick the categories and a turn length that suits the children.",
      "One child holds the phone on their forehead, with the picture facing their friends. No peeking.",
      "The friends act it out, make the sound or say what it does, without saying the word.",
      "Guessed it? Swipe right for a star. Too tricky? Swipe left for the next one.",
      "Pass the phone to the next team when the time is up.",
    ],
    scoring: ["Every right guess earns a star.", "The team with the most stars at the end wins."],
    tips: [
      "Start with animals. Everybody can do an animal noise.",
      "Mix ages within a team, so that older children help the younger ones.",
      "Have the children sit or stand still while they hold the phone.",
    ],
  },

  imposter: {
    about: [
      "In Imposter, everyone is shown the same secret word except one player, who is only told that they are the imposter. Each player gives a one-word clue, and then the group votes on who was faking it.",
      "The clues are where the fun is. If yours is too obvious, the imposter works out the word. If it is too vague, everyone thinks the imposter is you.",
    ],
    need: "One phone to pass round and three to twelve players.",
    steps: [
      `Add the players in the order they are sitting. With ${imposter.TWO_IMPOSTERS_FROM} or more, you can have two imposters.`,
      "Pass the phone round. Each player looks at their card alone, then hides it.",
      "Go round the circle. Each player says one word about the secret.",
      "Talk it over, with a timer if you want one, and vote for one player.",
      "If you caught an imposter, they get one guess at the secret word.",
    ],
    scoring: [
      `Imposter caught, and they miss the word: everyone else gets ${imposter.CREW_WIN} points.`,
      `Imposter caught, but they guess the word: the imposter gets ${imposter.STEAL_WIN}.`,
      `Imposter not caught: the imposter gets ${imposter.ESCAPE_WIN}.`,
    ],
    tips: [
      "As the imposter, listen to the first few clues and say something that would fit them all.",
      "New players find it easier when the imposter is told the category. Turn that off for a harder game.",
    ],
  },

  "frozen-brains": {
    about: [
      "Frozen Brains shows you words that make no sense together, such as FRY DRY ICE. Say them out loud, quickly, and you start to hear something real: Fried Rice.",
      "Reading silently doesn’t work. The whole room has to mutter nonsense until somebody’s brain unfreezes.",
    ],
    need: ONE_SCREEN,
    steps: [
      "Choose your categories, the difficulty and the turn length.",
      "Read the card out loud. The clock starts as soon as it appears.",
      "Say it again, faster, and run the words together.",
      "Type the real phrase. You can guess as often as you like, or take a hint.",
      "If you pass or run out of time, the next team gets one steal with half the time.",
    ],
    scoring: [
      `A solved card is worth ${frozenBrains.BASE_POINTS} points, plus 1 for every second left.`,
      `A hint takes off ${frozenBrains.HINT_COST}.`,
      "A steal starts at half the points and drops as its clock runs.",
    ],
    tips: [
      "Have one person read while the others only listen. It is easier to hear when you aren’t looking at the words.",
      "Ignore the gaps between the words. The real phrase often breaks in different places.",
    ],
  },

  "release-ladder": {
    about: [
      "Release Ladder gives you a handful of Telugu movies in the wrong order. You drag them into the order they were released, with the oldest at the top.",
      "It sounds simple until two films you saw in the same year turn out to be five years apart.",
    ],
    need: ONE_SCREEN,
    steps: [
      `Choose how many films you get (${ladder.SIZE_OPTIONS.join(", ")}), how close together their years can be and the time limit.`,
      "Start the turn. The films appear with their stars.",
      "Drag them into order, oldest first.",
      "Lock it in when you are happy. If the clock runs out, your ladder is locked as it is.",
      "See the real years, then pass to the next team.",
    ],
    scoring: [`Every film in the right place is worth ${ladder.SLOT_POINTS} points.`, `A perfect ladder adds ${ladder.PERFECT_BONUS}.`],
    tips: [
      "Place the oldest and the newest first, then fit the others between them.",
      "Tie films to your own life: where you watched it, and who you were with.",
    ],
  },

  "twin-hunt": {
    about: [
      "Twin Hunt is the classic memory game. All the cards lie face down, and each has one twin with the same picture on the same colour. You turn over two at a time and try to find the pairs.",
      "Every pair has its own background colour, so you can remember a card by its picture, its colour or both.",
    ],
    need: ONE_SCREEN,
    steps: [
      `Choose a board of ${twinHunt.BOARD_OPTIONS.join(", ")} pairs, and what is on the cards.`,
      "Tap two cards to turn them over.",
      "If they are twins, they stay face up and you go again.",
      "If not, look carefully before they turn back. Then it is the next team’s turn.",
      "The game ends when every pair has been found.",
    ],
    scoring: [
      `Each pair is worth ${twinHunt.PAIR_POINTS} points, plus ${twinHunt.STREAK_BONUS} for every extra pair in the same turn.`,
      "Playing solo, you try to clear the board in the fewest moves. Your best is saved for each board size.",
    ],
    tips: [
      "Turn over a card you haven’t seen first. If you know where its twin is, you can still go and get it.",
      "Give each team member one part of the board to remember.",
    ],
  },

  "fill-the-film": {
    about: [
      "In Fill the Film, every team gets its own list of Telugu movie titles with most of the letters missing. You fill them in from top to bottom.",
      "The titles are linked: each one starts with the last letter of the one before. Solving a film gives you a head start on the next.",
    ],
    need: ONE_SCREEN,
    steps: [
      "Set up your teams and choose how many films are on each list.",
      "On your turn, type the film you are on straight into its blanks.",
      "Get it right and you move on to the next film in the same turn.",
      "If you are stuck, ask to see one letter or a clue. That ends your turn.",
      "A wrong guess also passes the turn. You can give up on a film to open the next one.",
    ],
    scoring: [
      `A film is worth ${fillTheFilm.POINTS_PER_HIDDEN} points for every letter still hidden when you solve it.`,
      `The first team to finish its list gets ${fillTheFilm.FIRST_FINISH_BONUS} extra.`,
    ],
    tips: [
      "Ask for a letter in the middle of the longest word. It tells you more than one near the start.",
      "Think about your next film while the other teams are playing.",
    ],
  },

  "doodle-derby": {
    about: [
      "Doodle Derby runs a drawing game night while you draw on real paper. The phone holds the board, the dice, the word cards, the timer and the score.",
      "Play the Classic Board, where right answers move you towards the finish, or Quick Play, where teams simply collect points for a set number of rounds.",
    ],
    need: "One phone, some paper and pens, and two to four teams of at least two people.",
    steps: [
      "Set up the teams, then choose Classic Board or Quick Play, the categories and the timer.",
      "Pass the phone to the drawer, who looks at the word in private and hides it.",
      "Start the timer. The drawer sketches while their team shouts guesses.",
      "Tap when the team gets it. On the Classic Board, you roll the dice and move.",
      "On All Play turns, one person draws and every team guesses at once.",
    ],
    scoring: [
      "Classic Board: the first team to reach the finish wins.",
      "Quick Play: 1 point for each right guess, or more for hard words if you turn the difficulty bonus on.",
      "The drawer can’t speak, write letters or numbers, or use gestures.",
    ],
    tips: [
      "Draw the biggest, simplest shape first. Details can wait.",
      "If nobody is getting it, start a new drawing instead of adding to the old one.",
      "Try the optional drawing challenges once everyone has warmed up.",
    ],
  },
};
