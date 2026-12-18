import { EMOJI_MOVIES } from "../emoji-talkies/movies";

/**
 * The Gist — the puzzle list. Each Telugu movie is told two ways, in our own
 * words: `story`, the plot in two or three sentences, and `scene`, one moment
 * people remember. Neither names the movie or the characters whose names give it
 * away (the title, or a translation of it, never appears).
 *
 * The year, starring, director, music and other spellings come from the shared
 * movie list (lib/games/emoji-talkies/movies.js), keyed by `id`.
 *
 * @typedef {{ story: string, scene: string }} Gist
 * @typedef {import("../emoji-talkies/movies").EmojiMovie & Gist} GistMovie
 */

/** @type {Record<string, Gist>} */
const GISTS = {
  eega: {
    story: "A young man is murdered by a rich businessman who wants the woman he loves. He's reborn as a tiny insect, and with her help sets out to make his killer's life hell.",
    scene: "An insect no bigger than a fingernail writes a threat on a car's windscreen, then keeps a powerful man awake night after night.",
  },
  magadheera: {
    story: "A bike racer feels a strange pull towards a girl whose hand brushed his. The memory leads back four hundred years, to a royal bodyguard who died protecting a princess from a scheming commander.",
    scene: "Alone on a cliff edge, one warrior takes on a hundred soldiers, counting them off as they come.",
  },
  "baahubali-1": {
    story: "A baby saved from a river by a woman who drowns grows up at the foot of a giant waterfall. Climbing it, he finds a kingdom ruled by a tyrant and a queen kept in chains, waiting for her son.",
    scene: "A woman sinking in a rushing river holds a baby high above the water with one hand.",
  },
  "baahubali-2": {
    story: "A loyal slave-warrior tells the story of the beloved prince he was ordered to kill, and of the queen mother, the jealous cousin and the princess caught up in the fight for the throne.",
    scene: "A prince walks into the royal court and beheads a commander who had dared to touch a princess.",
  },
  rrr: {
    story: "In 1920s Delhi, a tribal man comes to rescue a little girl taken by a British governor. He becomes best friends with a police officer who has secretly been sent to catch him; neither knows who the other really is.",
    scene: "At a British party, two friends out-dance every Englishman in the room until they are the last ones standing.",
  },
  pushpa: {
    story: "A daily-wage labourer, taunted all his life for not having a family name, rises through the red sandalwood smuggling ring in the forests of Seshachalam.",
    scene: "A smuggler brushes the back of his hand under his chin and tells the police he will never bow down.",
  },
  "arjun-reddy": {
    story: "A brilliant, short-tempered medical student falls deeply in love with a junior. When her family marries her off, he spirals into drink and drugs while still working as a surgeon.",
    scene: "A surgeon is caught after operating under the influence and loses his licence at the hearing.",
  },
  mahanati: {
    story: "A young journalist digs into the life of a legendary actress and pieces together her rise from a small-town girl to the queen of South Indian cinema, and her lonely fall.",
    scene: "A young girl told she can't act is asked to cry on cue, and lets a single tear roll from one eye.",
  },
  jersey: {
    story: "A gifted cricketer who quit the game years ago is now jobless and in his late thirties. He makes a comeback just to buy his son the team shirt the boy asked for.",
    scene: "After finally making the team, a father stands alone on a railway platform and screams as a train thunders past.",
  },
  "ala-vaikunthapurramuloo": {
    story: "A clerk swaps two newborns so his own son will grow up rich. Years later, the boy raised in the clerk's middle-class home starts working for his real family without telling them who he is.",
    scene: "In a hospital ward, a clerk quietly switches two newborn babies in their cradles.",
  },
  pokiri: {
    story: "A Hyderabad tough guy takes contracts from rival gang lords and falls for an aerobics teacher. But he isn't who everyone thinks he is.",
    scene: "A man says that once he commits to something, he won't listen even to himself.",
  },
  okkadu: {
    story: "A kabaddi player goes to Kurnool for a match and rescues a girl from a factionist who wants to marry her by force. He hides her in his family's home in Hyderabad.",
    scene: "A young man hides a girl in his own house, right under the nose of his police-officer father.",
  },
  athadu: {
    story: "A professional killer is framed for shooting a politician. On the run, he takes the place of a man who died on a train and walks into that man's family in a village.",
    scene: "A stranger arrives at a big house in a village, and the whole family welcomes him as the grandson who left twenty years ago.",
  },
  simhadri: {
    story: "A kind-hearted young man raised by a wealthy family in Visakhapatnam hides a violent past in Kerala.",
    scene: "The gentle young man everyone in the house adores is recognised far away as a feared avenger.",
  },
  rangasthalam: {
    story: "In a 1980s village, a partly deaf young man watches his brother stand against the village president who has ruled unopposed for thirty years.",
    scene: "A young man who can't hear well reads lips and cups his ear, never quite catching what the village whispers about him.",
  },
  major: {
    story: "The life of an NSG commando, from a boy who dreamed of the army to the officer who gave his life saving hostages during the 26/11 attack on Mumbai.",
    scene: "Inside a burning hotel, an officer tells his men not to come up, he'll handle them.",
  },
  "sita-ramam": {
    story: "In 1985, a student must deliver a letter written twenty years earlier by a soldier. Tracing it uncovers the love story of an orphaned army officer and the woman who wrote to him.",
    scene: "An orphaned soldier on the Kashmir border starts getting letters from a woman who says she is his wife.",
  },
  "hi-nanna": {
    story: "A photographer raises his young daughter, who has a lung condition, on his own. A woman who befriends the girl turns out to be tied to their past.",
    scene: "A little girl asks her father to tell their story with her mother in it, and he keeps changing the subject.",
  },
  dasara: {
    story: "In a coal-mining village where everyone drinks at one bar, a young man's friendship and love are torn apart by the village's power games.",
    scene: "On his best friend's wedding night, the groom is murdered, and a timid, drunk young man turns into something else.",
  },
  kalki: {
    story: "In a dystopian future, a bounty hunter chases a pregnant woman whose unborn child is said to be a god. An immortal warrior from the Mahabharata comes out of hiding to protect her.",
    scene: "A giant, ancient warrior with a long beard steps out of a cave after thousands of years to guard a pregnant woman.",
  },
  hanuman: {
    story: "In a small village called Anjanadri, a petty thief finds a magical gem that gives him the strength of a god, and a rich villain wants it for himself.",
    scene: "A small-time thief knocks a grown man flying with one punch and stares at his own hand in disbelief.",
  },
  "karthikeya-2": {
    story: "A doctor who doesn't believe in superstition goes to Dwarka and stumbles into a hunt for Krishna's anklet, with a secret society on his heels.",
    scene: "A doctor follows ancient clues from Dwarka to Mathura while a secret society tries to stop him.",
  },
  bheeshma: {
    story: "A carefree young man who has never had a girlfriend ends up heading an organic farming company, while a rival firm wants it gone.",
    scene: "A man who's never been on a date proudly says he's single forever, and then meets the one.",
  },
  "geetha-govindam": {
    story: "A polite lecturer gets into trouble with a young woman on a bus, and then finds she's the sister of the man his own sister is marrying.",
    scene: "On a night bus, a man leans in for a selfie with a sleeping stranger and things go badly wrong.",
  },
  shiva: {
    story: "A college student takes on a gang lord who controls the students and politics of Vijayawada.",
    scene: "A student rips the chain off a bicycle and swings it at the goons who came for him.",
  },
  manam: {
    story: "Love stories reborn across three generations: a man finds his parents reborn as young people and sets out to bring them together again.",
    scene: "A businessman meets a young couple and realises they are his late parents, reborn.",
  },
  bommarillu: {
    story: "A young man whose father decides everything for him, from his clothes to his bride, falls for a carefree girl and brings her home for a week to win his family over.",
    scene: "A son finally tells his father that all his life the father did what he thought was best, and never asked him.",
  },
  "happy-days": {
    story: "Eight friends at an engineering college live through four years of ragging, crushes, fights and farewells.",
    scene: "Seniors rag a nervous group of freshers on their first day of engineering college.",
  },
  drushyam: {
    story: "A cable TV operator with a fourth-grade education uses everything he's learned from movies to protect his family after his daughter accidentally kills a police officer's son.",
    scene: "A father takes his family to a prayer meeting and a film, so they'll all remember the same date.",
  },
  srimanthudu: {
    story: "A billionaire's son adopts his father's ancestral village and sets out to rebuild it.",
    scene: "A rich young man cycles into a poor village and tells everyone he plans to stay.",
  },
  "bharat-ane-nenu": {
    story: "A young man studying in London returns when his father dies and becomes Chief Minister, then refuses to break a single promise.",
    scene: "A new Chief Minister fines everyone breaking traffic rules, even the people in his own party.",
  },
  maharshi: {
    story: "A successful CEO in America returns to India to help the farmers of the village where his best friend gave everything up for him.",
    scene: "A billionaire sits in a farmer's field and joins the protest against a company that wants the land.",
  },
  temper: {
    story: "A corrupt police officer who will do anything for money turns around after a crime against a girl he knows.",
    scene: "A police officer famous for taking bribes stands in court and confesses to a crime he didn't commit.",
  },
  "janatha-garage": {
    story: "An environmental science student from Mumbai joins his uncle's group in Hyderabad, which helps people the law can't.",
    scene: "A young man who talks to plants takes over a mechanic shop that fixes people's problems.",
  },
  yamadonga: {
    story: "A petty thief dies and ends up in the court of Yama, the god of death, then outwits him and returns to earth.",
    scene: "A thief who dies in an accident wakes up in hell and starts causing trouble in the court of the god of death.",
  },
  chatrapathi: {
    story: "A boy separated from his mother when refugees flee Sri Lanka grows up as a worker at the Visakhapatnam port and becomes the protector of its labourers.",
    scene: "Bullied for years, a refugee labourer at a port finally hits back, and the whole camp rallies behind him.",
  },
  mirchi: {
    story: "A young man in Italy falls for a girl from a feuding family and goes to her village to end the violence between two clans.",
    scene: "A stranger wins over a violent family by teaching them to laugh, before they learn whose son he is.",
  },
  "maryada-ramanna": {
    story: "A simple man goes to a village to claim his land and is invited into the home of his family's sworn enemies. By their own rules, they can't touch a guest as long as he's inside the house.",
    scene: "A guest keeps inventing reasons not to step out of the house where everyone is waiting to kill him.",
  },
  sye: {
    story: "Two rival college gangs must play rugby together to save their college's land from a gangster.",
    scene: "Two student gangs who hate each other step onto a muddy field as one team.",
  },
  kick: {
    story: "A man who only does things for the thrill of it becomes a thief, and it turns out he's stealing to pay for sick children's operations.",
    scene: "A young man quits every job the moment it stops being fun.",
  },
  idiot: {
    story: "A carefree young man falls for a police commissioner's daughter and refuses to give up on her.",
    scene: "A young man is beaten up by the police for chasing the commissioner's daughter, and still won't give up.",
  },
  "jathi-ratnalu": {
    story: "Three clueless friends from a small town move to Hyderabad and land in jail, framed for trying to kill a minister.",
    scene: "Three friends in a courtroom have no idea what's happening and keep cracking jokes to their lawyer.",
  },
  "pelli-choopulu": {
    story: "An unambitious young man meets an ambitious young woman at a bride-viewing that goes wrong, and together they start a food truck.",
    scene: "A couple gets locked in a room at a bride-viewing and ends up telling each other their whole lives.",
  },
  "ee-nagaraniki-emaindi": {
    story: "Four friends who once dreamed of making films reunite for a bachelor party in Goa and end up making a short film there.",
    scene: "Four friends, drunk in Goa, wake up with no idea how they got there.",
  },
  "race-gurram": {
    story: "Two brothers who never got along: the elder is a strict police officer, the younger a carefree troublemaker who takes on a corrupt politician.",
    scene: "Two brothers who live in the same house haven't spoken to each other in years.",
  },
  "aditya-369": {
    story: "A young man and a girl climb into a professor's time machine and land in the court of the great emperor Krishnadevaraya, then in a strange future.",
    scene: "A machine built by a scientist sends a couple back to a medieval kingdom where the king wants a stolen diamond back.",
  },
  arundhati: {
    story: "A young woman returns to her family's palace and learns she is the rebirth of a queen who once trapped an evil sorcerer, and he's back.",
    scene: "A queen has an evil sorcerer sealed alive in a tomb, and centuries later he waits for her to return.",
  },
  "bhale-bhale-magadivoy": {
    story: "An absent-minded young man who forgets everything tries to win over a woman and her strict father without letting them find out.",
    scene: "A man keeps forgetting things mid-way, and has to cover every slip in front of his girlfriend's strict father.",
  },
  indra: {
    story: "A taxi driver in Varanasi hides his past as the leader who ended faction violence in Rayalaseema, until his niece asks him to come home.",
    scene: "A quiet driver in Kashi stops a riot with one look, and everyone learns who he really is.",
  },
  "shankar-dada-mbbs": {
    story: "A local don pretends to be a doctor to please his parents, then joins a medical college to become one for real, and changes the hospital along the way.",
    scene: "A goon in a doctor's coat cures a patient with a hug instead of medicine.",
  },
  jvas: {
    story: "A celestial woman loses her magical ring on earth while visiting. A tour guide finds it, and she has to win it back from him.",
    scene: "A goddess from the heavens comes down to earth and has to live in a tour guide's house.",
  },
  "khaidi-no-150": {
    story: "A small-time thief escapes prison and takes the place of his lookalike, who was fighting for farmers against a cola company.",
    scene: "A thief poses as a man he resembles and suddenly finds himself the hero of a farmers' fight.",
  },
  balagam: {
    story: "When the grandfather of a Telangana family dies, the crows refuse to touch the food offered at his rites, until the quarrelling family patches things up.",
    scene: "A family waits beside a plate of food on a rooftop, begging the crows to eat it.",
  },
  "lucky-baskhar": {
    story: "A bank cashier in 1980s Bombay, drowning in debt, starts bending the rules and gets pulled into a huge financial scam.",
    scene: "A cashier counting his debts decides, just once, to borrow the bank's money overnight.",
  },
  uppena: {
    story: "A fisherman's son and a rich landlord's daughter fall in love in a coastal village. Her father's revenge is brutal.",
    scene: "Two teenagers in a fishing village meet at the edge of the sea every day without their families knowing.",
  },
  mayabazar: {
    story: "When the Pandavas lose everything, the bride promised to Arjuna's son is to be married to someone else, and Ghatotkacha uses his magic to set things right.",
    scene: "A giant takes the form of a bride and devours a wedding feast that fills itself as fast as he eats.",
  },
  "nuvvu-naaku-nachav": {
    story: "A young man comes to stay with his father's old friend in the city and falls for the friend's daughter, who's engaged to someone else.",
    scene: "A guest keeps getting into trouble in his host's house, and the daughter keeps covering for him.",
  },
};

/** @type {GistMovie[]} */
export const GIST_MOVIES = EMOJI_MOVIES.filter((movie) => GISTS[movie.id]).map((movie) => {
  const { emoji: _emoji, ...rest } = movie;
  return { ...rest, ...GISTS[movie.id] };
});

/** Gists written for movies that aren't in the shared list (a typo in an id). Checked by the engine test. */
export const ORPHAN_GIST_IDS = Object.keys(GISTS).filter((id) => !EMOJI_MOVIES.some((movie) => movie.id === id));
