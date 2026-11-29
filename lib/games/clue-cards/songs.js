/**
 * Song Story cards: famous Telugu film songs described in English. Each card has
 * three clues, revealed one at a time:
 *   1. what happens in the song (the scene and the mood)
 *   2. what the title means
 *   3. the movie, year and who made it
 *
 * The clues are original descriptions written for this game. They are NOT the
 * lyrics or translations of the lyrics, which are copyrighted: keep it that way
 * when adding songs. Facts (movie, year, singer, composer) are worth a quick check
 * before adding a card.
 *
 * `answer` is the song title as players would say it; `movie` and `year` are shown
 * with the answer.
 *
 * @type {import("./engine").ClueCard[]}
 */
export const SONG_CARDS = [
  {
    id: "naatu-naatu",
    answer: "Naatu Naatu",
    movie: "RRR",
    year: 2022,
    clues: [
      "Two friends gatecrash a posh colonial-era party and out-dance the snobs in a test of stamina.",
      "The title is one word said twice. It means ‘rustic’, or ‘local’.",
      "RRR (2022) · music by M. M. Keeravani · won the Oscar for Best Original Song.",
    ],
  },
  {
    id: "dosti",
    answer: "Dosti",
    movie: "RRR",
    year: 2022,
    clues: [
      "A montage of a revolutionary and an undercover cop becoming the best of friends.",
      "The title is a single word for friendship.",
      "RRR (2022) · music by M. M. Keeravani.",
    ],
  },
  {
    id: "komuram-bheemudo",
    answer: "Komuram Bheemudo",
    movie: "RRR",
    year: 2022,
    clues: [
      "Whipped and ordered to kneel, a tribal hero answers with a defiant, haunting song.",
      "The title is the hero’s own name, sung out as a call.",
      "RRR (2022) · music by M. M. Keeravani.",
    ],
  },
  {
    id: "samajavaragamana",
    answer: "Samajavaragamana",
    movie: "Ala Vaikunthapurramuloo",
    year: 2020,
    clues: [
      "A gentle plea: the hero follows the heroine around, begging for one look while she pretends not to care.",
      "The title is a classical word, also the name of a famous Thyagaraja composition.",
      "Ala Vaikunthapurramuloo (2020) · sung by Sid Sriram · music by Thaman S.",
    ],
  },
  {
    id: "butta-bomma",
    answer: "Butta Bomma",
    movie: "Ala Vaikunthapurramuloo",
    year: 2020,
    clues: [
      "A breezy song where the hero admits a girl has completely taken over his heart.",
      "The title means ‘little doll’.",
      "Ala Vaikunthapurramuloo (2020) · sung by Armaan Malik · music by Thaman S.",
    ],
  },
  {
    id: "ramuloo-ramulaa",
    answer: "Ramuloo Ramulaa",
    movie: "Ala Vaikunthapurramuloo",
    year: 2020,
    clues: [
      "A folk-flavoured number at a family function that gets everyone, young and old, on the dance floor.",
      "The title is a girl’s name, called out twice.",
      "Ala Vaikunthapurramuloo (2020) · music by Thaman S.",
    ],
  },
  {
    id: "inkem-inkem",
    answer: "Inkem Inkem Inkem Kaavaale",
    movie: "Geetha Govindam",
    year: 2018,
    clues: [
      "A man can’t believe his luck: the woman he loves is finally beside him.",
      "The title asks ‘what more, what more, what more could I want?’",
      "Geetha Govindam (2018) · sung by Sid Sriram · music by Gopi Sundar.",
    ],
  },
  {
    id: "srivalli",
    answer: "Srivalli",
    movie: "Pushpa: The Rise",
    year: 2021,
    clues: [
      "A rough-edged smuggler is floored by a village girl and can’t stop staring at her.",
      "The title is the heroine’s name.",
      "Pushpa: The Rise (2021) · sung by Sid Sriram · music by Devi Sri Prasad.",
    ],
  },
  {
    id: "oo-antava",
    answer: "Oo Antava",
    movie: "Pushpa: The Rise",
    year: 2021,
    clues: [
      "A sharp, teasing item song that calls out how men really look at women.",
      "The title asks ‘will you say “oh”?’",
      "Pushpa: The Rise (2021) · sung by Indravathi Chauhan · music by Devi Sri Prasad.",
    ],
  },
  {
    id: "saami-saami",
    answer: "Saami Saami",
    movie: "Pushpa: The Rise",
    year: 2021,
    clues: [
      "The heroine dances at a village fair, singing about the man she’s fallen for.",
      "The title is an affectionate word for ‘my lord’, said twice.",
      "Pushpa: The Rise (2021) · music by Devi Sri Prasad.",
    ],
  },
  {
    id: "seeti-maar",
    answer: "Seeti Maar",
    movie: "Duvvada Jagannadham",
    year: 2017,
    clues: [
      "A flashy dance number where the hero shows off moves worth whistling at.",
      "The title means ‘blow a whistle’.",
      "Duvvada Jagannadham (2017) · Allu Arjun · music by Devi Sri Prasad.",
    ],
  },
  {
    id: "neeli-neeli-aakasam",
    answer: "Neeli Neeli Aakasam",
    movie: "30 Rojullo Preminchadam Ela",
    year: 2020,
    clues: [
      "A lover lists all the grand things he wishes he could give the girl he loves.",
      "The title means ‘blue, blue sky’.",
      "30 Rojullo Preminchadam Ela (2020) · sung by Sid Sriram and Sunitha · music by Anup Rubens.",
    ],
  },
  {
    id: "kurchi-madathapetti",
    answer: "Kurchi Madathapetti",
    movie: "Guntur Kaaram",
    year: 2024,
    clues: [
      "A loud mass dance number whose title started life as a viral internet catchphrase.",
      "The title is about folding up a chair.",
      "Guntur Kaaram (2024) · Mahesh Babu · music by Thaman S.",
    ],
  },
  {
    id: "kalaavathi",
    answer: "Kalaavathi",
    movie: "Sarkaru Vaari Paata",
    year: 2022,
    clues: [
      "The hero sings that he’s been completely hooked by a girl’s charm.",
      "The title is the girl’s name.",
      "Sarkaru Vaari Paata (2022) · sung by Sid Sriram · music by Thaman S.",
    ],
  },
  {
    id: "vachinde",
    answer: "Vachinde",
    movie: "Fidaa",
    year: 2017,
    clues: [
      "A spirited village girl dances in the rain, teasing that her man has finally turned up.",
      "The title means ‘he has come’, in Telangana dialect.",
      "Fidaa (2017) · sung by Madhu Priya · music by Shakthikanth Karthick.",
    ],
  },
  {
    id: "jigelu-rani",
    answer: "Jigelu Rani",
    movie: "Rangasthalam",
    year: 2018,
    clues: [
      "A dancer performs at a village fair while the men compete for her attention.",
      "The title is a ‘sparkly queen’ nickname.",
      "Rangasthalam (2018) · music by Devi Sri Prasad.",
    ],
  },
  {
    id: "rangamma-mangamma",
    answer: "Rangamma Mangamma",
    movie: "Rangasthalam",
    year: 2018,
    clues: [
      "A village girl teases the hard-of-hearing hero, who doesn’t catch a word of it.",
      "The title is two rhyming women’s names.",
      "Rangasthalam (2018) · sung by M. M. Manasi · music by Devi Sri Prasad.",
    ],
  },
  {
    id: "dheevara",
    answer: "Dheevara",
    movie: "Baahubali: The Beginning",
    year: 2015,
    clues: [
      "The hero scales a giant waterfall, chasing a vision of a mysterious woman.",
      "The title calls out to a brave hero.",
      "Baahubali: The Beginning (2015) · music by M. M. Keeravani.",
    ],
  },
  {
    id: "saahore-baahubali",
    answer: "Saahore Baahubali",
    movie: "Baahubali 2: The Conclusion",
    year: 2017,
    clues: [
      "A whole kingdom hails its hero in a triumphant anthem.",
      "The title says ‘hail’ to the hero, by name.",
      "Baahubali 2: The Conclusion (2017) · music by M. M. Keeravani.",
    ],
  },
  {
    id: "manohari",
    answer: "Manohari",
    movie: "Baahubali: The Beginning",
    year: 2015,
    clues: [
      "A seductive dance number in the middle of a war epic.",
      "The title means ‘enchanting woman’.",
      "Baahubali: The Beginning (2015) · music by M. M. Keeravani.",
    ],
  },
  {
    id: "pakka-local",
    answer: "Pakka Local",
    movie: "Janatha Garage",
    year: 2016,
    clues: [
      "A loud item song celebrating being proudly, completely local.",
      "The title means ‘totally local’.",
      "Janatha Garage (2016) · music by Devi Sri Prasad.",
    ],
  },
  {
    id: "mind-block",
    answer: "Mind Block",
    movie: "Sarileru Neekevvaru",
    year: 2020,
    clues: [
      "A high-energy mass dance number for the hero, an army major.",
      "The title is an English phrase for being stunned speechless.",
      "Sarileru Neekevvaru (2020) · Mahesh Babu · music by Devi Sri Prasad.",
    ],
  },
  {
    id: "nee-kannu-neeli-samudram",
    answer: "Nee Kannu Neeli Samudram",
    movie: "Uppena",
    year: 2021,
    clues: [
      "A fisherman’s son falls for a rich girl and compares her eyes to the ocean.",
      "The title says ‘your eyes are a blue sea’.",
      "Uppena (2021) · music by Devi Sri Prasad.",
    ],
  },
  {
    id: "undiporaadhey",
    answer: "Undiporaadhey",
    movie: "Hushaaru",
    year: 2018,
    clues: [
      "A heartbroken man begs the woman leaving him to stay.",
      "The title is a plea: ‘won’t you stay?’",
      "Hushaaru (2018) · sung by Sid Sriram.",
    ],
  },
];
