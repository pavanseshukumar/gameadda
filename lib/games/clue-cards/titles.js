import { cleanTitle, titleKey } from "../core/movieTitles";
import { shortName } from "../core/shortNames";
import TMDB_TITLES from "./tmdb-titles.json";

/**
 * Lost in Translation cards: Telugu movie titles translated into English. Three
 * clues, revealed one at a time:
 *   1. the title, translated (loosely where a literal one would make no sense)
 *   2. the year and a one-line premise
 *   3. who's in it and who directed it
 *
 * Players type the Telugu title; `answer` is the title in common English-letter
 * spelling. The premises are original one-liners written for this
 * game. Check the facts (year, cast, director) before adding a card.
 *
 * @type {import("./engine").ClueCard[]}
 */
export const TITLE_CARDS = [
  {
    id: "nannaku-prematho",
    answer: "Nannaku Prematho",
    movie: "N. T. Rama Rao Jr. \u00b7 dir. Sukumar",
    year: 2016,
    clues: [
      "To Dad, with love",
      "2016. A son takes on the businessman who ruined his dying father, in a game of wits across London.",
      "Starring N. T. Rama Rao Jr. \u00b7 directed by Sukumar.",
    ],
  },
  {
    id: "attarintiki-daredi",
    answer: "Attarintiki Daredi",
    movie: "Pawan Kalyan \u00b7 dir. Trivikram Srinivas",
    year: 2013,
    clues: [
      "Which way to Aunty's house?",
      "2013. A rich grandson goes undercover as a driver to bring his estranged aunt back to the family.",
      "Starring Pawan Kalyan \u00b7 directed by Trivikram Srinivas.",
    ],
  },
  {
    id: "svsc",
    answer: "Seethamma Vakitlo Sirimalle Chettu",
    movie: "Venkatesh & Mahesh Babu \u00b7 dir. Srikanth Addala",
    year: 2013,
    clues: [
      "A jasmine plant at Seethamma's doorstep",
      "2013. Two very different brothers and the big, warm joint family they hold together.",
      "Starring Venkatesh & Mahesh Babu \u00b7 directed by Srikanth Addala.",
    ],
  },
  {
    id: "kotha-bangaru-lokam",
    answer: "Kotha Bangaru Lokam",
    movie: "Varun Sandesh \u00b7 dir. Srikanth Addala",
    year: 2008,
    clues: [
      "A new golden world",
      "2008. A small-town teenager's first crush at boarding school, and the father whose trust he has to keep.",
      "Starring Varun Sandesh \u00b7 directed by Srikanth Addala.",
    ],
  },
  {
    id: "bommarillu",
    answer: "Bommarillu",
    movie: "Siddharth \u00b7 dir. Bhaskar",
    year: 2006,
    clues: [
      "Doll's house",
      "2006. A grown son whose overprotective father decides everything for him, right down to his bride.",
      "Starring Siddharth \u00b7 directed by Bhaskar.",
    ],
  },
  {
    id: "nuvvostanante",
    answer: "Nuvvostanante Nenoddantana",
    movie: "Siddharth \u00b7 dir. Prabhu Deva",
    year: 2005,
    clues: [
      "If you come, would I say no?",
      "2005. A rich city boy works on a village farm for a year to win over the girl's protective brother.",
      "Starring Siddharth \u00b7 directed by Prabhu Deva.",
    ],
  },
  {
    id: "manam",
    answer: "Manam",
    movie: "A. Nageswara Rao, Nagarjuna & Naga Chaitanya \u00b7 dir. Vikram K. Kumar",
    year: 2014,
    clues: [
      "Us",
      "2014. Three generations of one family keep finding each other again across rebirths.",
      "Starring A. Nageswara Rao, Nagarjuna & Naga Chaitanya \u00b7 directed by Vikram K. Kumar.",
    ],
  },
  {
    id: "okkadu",
    answer: "Okkadu",
    movie: "Mahesh Babu \u00b7 dir. Gunasekhar",
    year: 2003,
    clues: [
      "Just one man",
      "2003. A kabaddi player rescues a girl from a powerful faction leader and hides her in the city.",
      "Starring Mahesh Babu \u00b7 directed by Gunasekhar.",
    ],
  },
  {
    id: "athadu",
    answer: "Athadu",
    movie: "Mahesh Babu \u00b7 dir. Trivikram Srinivas",
    year: 2005,
    clues: [
      "Him",
      "2005. A hired gun, framed for a politician's murder, takes the place of a dead man in a village family.",
      "Starring Mahesh Babu \u00b7 directed by Trivikram Srinivas.",
    ],
  },
  {
    id: "pokiri",
    answer: "Pokiri",
    movie: "Mahesh Babu \u00b7 dir. Puri Jagannadh",
    year: 2006,
    clues: [
      "Rogue",
      "2006. A cocky street fighter in Hyderabad's underworld hides a secret that nobody sees coming.",
      "Starring Mahesh Babu \u00b7 directed by Puri Jagannadh.",
    ],
  },
  {
    id: "magadheera",
    answer: "Magadheera",
    movie: "Ram Charan \u00b7 dir. S. S. Rajamouli",
    year: 2009,
    clues: [
      "The great warrior",
      "2009. A bike racer finds out he was a royal bodyguard 400 years ago, and his love story isn't finished.",
      "Starring Ram Charan \u00b7 directed by S. S. Rajamouli.",
    ],
  },
  {
    id: "eega",
    answer: "Eega",
    movie: "Nani, Samantha & Sudeep \u00b7 dir. S. S. Rajamouli",
    year: 2012,
    clues: [
      "Housefly",
      "2012. A murdered young man is reborn as a tiny insect and sets out to avenge himself.",
      "Starring Nani, Samantha & Sudeep \u00b7 directed by S. S. Rajamouli.",
    ],
  },
  {
    id: "chatrapathi",
    answer: "Chatrapathi",
    movie: "Prabhas \u00b7 dir. S. S. Rajamouli",
    year: 2005,
    clues: [
      "The emperor",
      "2005. A refugee boy separated from his mother grows up to become the protector of the dockworkers.",
      "Starring Prabhas \u00b7 directed by S. S. Rajamouli.",
    ],
  },
  {
    id: "mirchi",
    answer: "Mirchi",
    movie: "Prabhas \u00b7 dir. Koratala Siva",
    year: 2013,
    clues: [
      "Chilli",
      "2013. A young man from abroad sets out to end a bloody feud between two families back home.",
      "Starring Prabhas \u00b7 directed by Koratala Siva.",
    ],
  },
  {
    id: "srimanthudu",
    answer: "Srimanthudu",
    movie: "Mahesh Babu \u00b7 dir. Koratala Siva",
    year: 2015,
    clues: [
      "The rich man",
      "2015. A billionaire's son adopts his father's ancestral village and sets out to rebuild it.",
      "Starring Mahesh Babu \u00b7 directed by Koratala Siva.",
    ],
  },
  {
    id: "rangasthalam",
    answer: "Rangasthalam",
    movie: "Ram Charan \u00b7 dir. Sukumar",
    year: 2018,
    clues: [
      "The theatre stage",
      "2018. A partly deaf village man in the 1980s and his brother take on the village's long-time strongman.",
      "Starring Ram Charan \u00b7 directed by Sukumar.",
    ],
  },
  {
    id: "ala-vaikunthapurramuloo",
    answer: "Ala Vaikunthapurramuloo",
    movie: "Allu Arjun \u00b7 dir. Trivikram Srinivas",
    year: 2020,
    clues: [
      "Over there, in Vaikunthapuram",
      "2020. A middle-class man finds out he was swapped at birth with a rich family's son.",
      "Starring Allu Arjun \u00b7 directed by Trivikram Srinivas.",
    ],
  },
  {
    id: "sarileru",
    answer: "Sarileru Neekevvaru",
    movie: "Mahesh Babu \u00b7 dir. Anil Ravipudi",
    year: 2020,
    clues: [
      "Nobody can match you",
      "2020. An army major on a mission to Kurnool ends up protecting a professor's family.",
      "Starring Mahesh Babu \u00b7 directed by Anil Ravipudi.",
    ],
  },
  {
    id: "pelli-choopulu",
    answer: "Pelli Choopulu",
    movie: "Vijay Deverakonda \u00b7 dir. Tharun Bhascker",
    year: 2016,
    clues: [
      "The bride-viewing",
      "2016. A lazy young man and an ambitious young woman meet at an arranged-marriage meeting and start a food truck.",
      "Starring Vijay Deverakonda \u00b7 directed by Tharun Bhascker.",
    ],
  },
  {
    id: "mahanati",
    answer: "Mahanati",
    movie: "Keerthy Suresh \u00b7 dir. Nag Ashwin",
    year: 2018,
    clues: [
      "The great actress",
      "2018. The rise and fall of one of Telugu cinema's best-loved actresses, told by two reporters.",
      "Starring Keerthy Suresh \u00b7 directed by Nag Ashwin.",
    ],
  },
  {
    id: "ninnu-kori",
    answer: "Ninnu Kori",
    movie: "Nani \u00b7 dir. Shiva Nirvana",
    year: 2017,
    clues: [
      "Longing for you",
      "2017. A man visits his ex and her husband in America, and has to watch how happy she is.",
      "Starring Nani \u00b7 directed by Shiva Nirvana.",
    ],
  },
  {
    id: "nenu-local",
    answer: "Nenu Local",
    movie: "Nani \u00b7 dir. Trinadha Rao Nakkina",
    year: 2017,
    clues: [
      "I'm a local",
      "2017. A carefree engineering graduate chases a girl whose father already picked a cop for her.",
      "Starring Nani \u00b7 directed by Trinadha Rao Nakkina.",
    ],
  },
  {
    id: "dookudu",
    answer: "Dookudu",
    movie: "Mahesh Babu \u00b7 dir. Srinu Vaitla",
    year: 2011,
    clues: [
      "The daredevil",
      "2011. A police officer stages an elaborate show to keep his father, just out of a coma, from finding out the truth.",
      "Starring Mahesh Babu \u00b7 directed by Srinu Vaitla.",
    ],
  },
  {
    id: "khaleja",
    answer: "Khaleja",
    movie: "Mahesh Babu \u00b7 dir. Trivikram Srinivas",
    year: 2010,
    clues: [
      "Guts",
      "2010. A Hyderabad taxi driver on a desert trip is mistaken for a village's saviour.",
      "Starring Mahesh Babu \u00b7 directed by Trivikram Srinivas.",
    ],
  },
  {
    id: "gamyam",
    answer: "Gamyam",
    movie: "Sharwanand & Allari Naresh \u00b7 dir. Krish Jagarlamudi",
    year: 2008,
    clues: [
      "Destination",
      "2008. A spoilt rich doctor rides across the state looking for the girl he loves and finds himself.",
      "Starring Sharwanand & Allari Naresh \u00b7 directed by Krish Jagarlamudi.",
    ],
  },
  {
    id: "prasthanam",
    answer: "Prasthanam",
    movie: "Sharwanand & Sai Kumar \u00b7 dir. Deva Katta",
    year: 2010,
    clues: [
      "The journey",
      "2010. A politician's family tears itself apart over who inherits his power.",
      "Starring Sharwanand & Sai Kumar \u00b7 directed by Deva Katta.",
    ],
  },
  {
    id: "uppena",
    answer: "Uppena",
    movie: "Panja Vaisshnav Tej \u00b7 dir. Buchi Babu Sana",
    year: 2021,
    clues: [
      "Tidal wave",
      "2021. A fisherman's son falls for the daughter of the village's proud, powerful landlord.",
      "Starring Panja Vaisshnav Tej \u00b7 directed by Buchi Babu Sana.",
    ],
  },
  {
    id: "pushpa",
    answer: "Pushpa",
    movie: "Allu Arjun \u00b7 dir. Sukumar",
    year: 2021,
    clues: [
      "Flower",
      "2021. A daily labourer rises through the red sandalwood smuggling trade in the forests of Seshachalam.",
      "Starring Allu Arjun \u00b7 directed by Sukumar.",
    ],
  },
  {
    id: "kshanam",
    answer: "Kshanam",
    movie: "Adivi Sesh \u00b7 dir. Ravikanth Perepu",
    year: 2016,
    clues: [
      "A moment",
      "2016. A man returns from abroad to help his ex find her missing daughter, but nobody believes the girl exists.",
      "Starring Adivi Sesh \u00b7 directed by Ravikanth Perepu.",
    ],
  },
  {
    id: "evaru",
    answer: "Evaru",
    movie: "Adivi Sesh \u00b7 dir. Venkat Ramji",
    year: 2019,
    clues: [
      "Who?",
      "2019. A sharp, corrupt cop questions a woman accused of killing a fellow officer, and nothing is what it seems.",
      "Starring Adivi Sesh \u00b7 directed by Venkat Ramji.",
    ],
  },
  {
    id: "baahubali",
    answer: "Baahubali",
    movie: "Prabhas \u00b7 dir. S. S. Rajamouli",
    year: 2015,
    clues: [
      "The one with mighty arms",
      "2015. A young man climbs a giant waterfall and learns he is the heir to the kingdom of Mahishmati.",
      "Starring Prabhas \u00b7 directed by S. S. Rajamouli.",
    ],
  },
  {
    id: "nuvve-kavali",
    answer: "Nuvve Kavali",
    movie: "Tarun \u00b7 dir. K. Vijaya Bhaskar",
    year: 2000,
    clues: [
      "It's you I want",
      "2000. Two childhood best friends take far too long to realise they're in love.",
      "Starring Tarun \u00b7 directed by K. Vijaya Bhaskar.",
    ],
  },
  {
    id: "nuvvu-naaku-nachav",
    answer: "Nuvvu Naaku Nachav",
    movie: "Venkatesh \u00b7 dir. K. Vijaya Bhaskar",
    year: 2001,
    clues: [
      "I like you",
      "2001. A young man stays with his father's old friend's family and falls for the daughter, who is already engaged.",
      "Starring Venkatesh \u00b7 directed by K. Vijaya Bhaskar.",
    ],
  },
  {
    id: "manmadhudu",
    answer: "Manmadhudu",
    movie: "Nagarjuna \u00b7 dir. K. Vijaya Bhaskar",
    year: 2002,
    clues: [
      "Cupid",
      "2002. A woman-hating ad agency boss slowly falls for his new assistant.",
      "Starring Nagarjuna \u00b7 directed by K. Vijaya Bhaskar.",
    ],
  },
  {
    id: "santosham",
    answer: "Santosham",
    movie: "Nagarjuna \u00b7 dir. Dasaradh",
    year: 2002,
    clues: [
      "Happiness",
      "2002. A widower raising his son meets a woman who might give them a second chance at family.",
      "Starring Nagarjuna \u00b7 directed by Dasaradh.",
    ],
  },
  {
    id: "ashta-chamma",
    answer: "Ashta Chamma",
    movie: "Nani \u00b7 dir. Mohana Krishna Indraganti",
    year: 2008,
    clues: [
      "A board game played with shells",
      "2008. A woman obsessed with a film star's name, and the men who pretend to have it.",
      "Starring Nani \u00b7 directed by Mohana Krishna Indraganti.",
    ],
  },
  {
    id: "ala-modalaindi",
    answer: "Ala Modalaindi",
    movie: "Nani \u00b7 dir. B. V. Nandini Reddy",
    year: 2011,
    clues: [
      "That's how it began",
      "2011. A man and a woman, both nursing broken hearts, become friends at a wedding and drift into love.",
      "Starring Nani \u00b7 directed by B. V. Nandini Reddy.",
    ],
  },
  {
    id: "yvm",
    answer: "Yeto Vellipoyindhi Manasu",
    movie: "Nani \u00b7 dir. Gautham Vasudev Menon",
    year: 2012,
    clues: [
      "Where did my heart wander off to?",
      "2012. A love story told across the years: two people who keep meeting, fighting and parting.",
      "Starring Nani \u00b7 directed by Gautham Vasudev Menon.",
    ],
  },
  {
    id: "oopiri",
    answer: "Oopiri",
    movie: "Nagarjuna & Karthi \u00b7 dir. Vamshi Paidipally",
    year: 2016,
    clues: [
      "Breath",
      "2016. A paralysed billionaire hires a carefree ex-convict as his carer, and they become friends.",
      "Starring Nagarjuna & Karthi \u00b7 directed by Vamshi Paidipally.",
    ],
  },
  {
    id: "shatamanam-bhavati",
    answer: "Shatamanam Bhavati",
    movie: "Sharwanand \u00b7 dir. Satish Vegesna",
    year: 2017,
    clues: [
      "May you live a hundred years",
      "2017. An old couple in a village fake a crisis to get their children home from abroad for Sankranti.",
      "Starring Sharwanand \u00b7 directed by Satish Vegesna.",
    ],
  },
  {
    id: "majili",
    answer: "Majili",
    movie: "Naga Chaitanya \u00b7 dir. Shiva Nirvana",
    year: 2019,
    clues: [
      "A stopover",
      "2019. A failed cricketer, drinking away a lost love, and the wife who quietly waits for him.",
      "Starring Naga Chaitanya \u00b7 directed by Shiva Nirvana.",
    ],
  },
  {
    id: "fidaa",
    answer: "Fidaa",
    movie: "Varun Tej \u00b7 dir. Sekhar Kammula",
    year: 2017,
    clues: [
      "Smitten",
      "2017. A doctor from America and a fiery village girl from Telangana fall for each other, then fall out.",
      "Starring Varun Tej \u00b7 directed by Sekhar Kammula.",
    ],
  },
  {
    id: "tholi-prema",
    answer: "Tholi Prema",
    movie: "Varun Tej \u00b7 dir. Venky Atluri",
    year: 2018,
    clues: [
      "First love",
      "2018. Two people who met on a train meet again at college in London, years after a bitter split.",
      "Starring Varun Tej \u00b7 directed by Venky Atluri.",
    ],
  },
  {
    id: "sye",
    answer: "Sye",
    movie: "Nithiin \u00b7 dir. S. S. Rajamouli",
    year: 2004,
    clues: [
      "Game on!",
      "2004. Two rival college gangs team up for a rugby match to save their college grounds from a gangster.",
      "Starring Nithiin \u00b7 directed by S. S. Rajamouli.",
    ],
  },
  {
    id: "yamadonga",
    answer: "Yamadonga",
    movie: "N. T. Rama Rao Jr. \u00b7 dir. S. S. Rajamouli",
    year: 2007,
    clues: [
      "Yama's thief",
      "2007. A small-time thief dies, lands in the underworld, and runs rings around the god of death.",
      "Starring N. T. Rama Rao Jr. \u00b7 directed by S. S. Rajamouli.",
    ],
  },
  {
    id: "balagam",
    answer: "Balagam",
    movie: "Priyadarshi \u00b7 dir. Venu Yeldandi",
    year: 2023,
    clues: [
      "The family circle",
      "2023. When a grandfather dies in a Telangana village, his feuding family must come together for his last rites.",
      "Starring Priyadarshi \u00b7 directed by Venu Yeldandi.",
    ],
  },
  {
    id: "hi-nanna",
    answer: "Hi Nanna",
    movie: "Nani \u00b7 dir. Shouryuv",
    year: 2023,
    clues: [
      "Hi, Dad",
      "2023. A single father tells his little daughter the story of her mother, with help from a stranger.",
      "Starring Nani \u00b7 directed by Shouryuv.",
    ],
  },
  {
    id: "mathu-vadalara",
    answer: "Mathu Vadalara",
    movie: "Sri Simha Koduri \u00b7 dir. Ritesh Rana",
    year: 2019,
    clues: [
      "Shake off the daze",
      "2019. A broke delivery boy pockets some cash and gets pulled into a night of crime he can't explain.",
      "Starring Sri Simha Koduri \u00b7 directed by Ritesh Rana.",
    ],
  },
  {
    id: "bhale-bhale-magadivoy",
    answer: "Bhale Bhale Magadivoy",
    movie: "Nani \u00b7 dir. Maruthi",
    year: 2015,
    clues: [
      "What a guy!",
      "2015. A lovable but hopelessly absent-minded man keeps forgetting things, including his own engagement.",
      "Starring Nani \u00b7 directed by Maruthi.",
    ],
  },
  {
    id: "jathi-ratnalu",
    answer: "Jathi Ratnalu",
    movie: "Naveen Polishetty \u00b7 dir. Anudeep K. V.",
    year: 2021,
    clues: [
      "Gems of the nation",
      "2021. Three goofy small-town friends move to Hyderabad and land in jail over a crime they didn't commit.",
      "Starring Naveen Polishetty \u00b7 directed by Anudeep K. V..",
    ],
  },
  {
    id: "sammohanam",
    answer: "Sammohanam",
    movie: "Sudheer Babu \u00b7 dir. Mohana Krishna Indraganti",
    year: 2018,
    clues: [
      "Enchantment",
      "2018. A children's book illustrator falls for a famous film actress who shoots a movie at his house.",
      "Starring Sudheer Babu \u00b7 directed by Mohana Krishna Indraganti.",
    ],
  },
  {
    id: "ee-nagaraniki-emaindi",
    answer: "Ee Nagaraniki Emaindi",
    movie: "Vishwak Sen \u00b7 dir. Tharun Bhascker",
    year: 2018,
    clues: [
      "What happened to this city?",
      "2018. Four old friends reunite for a trip to Goa and try to finish the short film they never made.",
      "Starring Vishwak Sen \u00b7 directed by Tharun Bhascker.",
    ],
  },
  {
    id: "goodachari",
    answer: "Goodachari",
    movie: "Adivi Sesh \u00b7 dir. Sashi Kiran Tikka",
    year: 2018,
    clues: [
      "Spy",
      "2018. A man who dreams of being an agent joins a secret unit and is framed for his colleagues' murders.",
      "Starring Adivi Sesh \u00b7 directed by Sashi Kiran Tikka.",
    ],
  },
  {
    id: "gharshana",
    answer: "Gharshana",
    movie: "Venkatesh \u00b7 dir. Gautham Vasudev Menon",
    year: 2004,
    clues: [
      "Clash",
      "2004. A tough police officer goes after a gangster who will stop at nothing for revenge.",
      "Starring Venkatesh \u00b7 directed by Gautham Vasudev Menon.",
    ],
  },
  {
    id: "jalsa",
    answer: "Jalsa",
    movie: "Pawan Kalyan \u00b7 dir. Trivikram Srinivas",
    year: 2008,
    clues: [
      "Party time",
      "2008. A former Naxalite turned easy-going student is drawn back into a fight with an old enemy.",
      "Starring Pawan Kalyan \u00b7 directed by Trivikram Srinivas.",
    ],
  },
  {
    id: "julayi",
    answer: "Julayi",
    movie: "Allu Arjun \u00b7 dir. Trivikram Srinivas",
    year: 2012,
    clues: [
      "Vagabond",
      "2012. A young man who wants to get rich without working ends up chasing a gang of bank robbers.",
      "Starring Allu Arjun \u00b7 directed by Trivikram Srinivas.",
    ],
  },
  {
    id: "race-gurram",
    answer: "Race Gurram",
    movie: "Allu Arjun \u00b7 dir. Surender Reddy",
    year: 2014,
    clues: [
      "Racehorse",
      "2014. A hot-headed younger brother, always at odds with his cop brother, takes on a gangster-turned-politician.",
      "Starring Allu Arjun \u00b7 directed by Surender Reddy.",
    ],
  },
  {
    id: "sarrainodu",
    answer: "Sarrainodu",
    movie: "Allu Arjun \u00b7 dir. Boyapati Srinu",
    year: 2016,
    clues: [
      "The right guy",
      "2016. An ex-army man takes on a powerful minister's son to protect a girl who knows too much.",
      "Starring Allu Arjun \u00b7 directed by Boyapati Srinu.",
    ],
  },
  {
    id: "bharat-ane-nenu",
    answer: "Bharat Ane Nenu",
    movie: "Mahesh Babu \u00b7 dir. Koratala Siva",
    year: 2018,
    clues: [
      "I, Bharat (as he takes the oath)",
      "2018. A young man home from abroad suddenly becomes Chief Minister and tries to clean up the state.",
      "Starring Mahesh Babu \u00b7 directed by Koratala Siva.",
    ],
  },
  {
    id: "maharshi",
    answer: "Maharshi",
    movie: "Mahesh Babu \u00b7 dir. Vamshi Paidipally",
    year: 2019,
    clues: [
      "The great sage",
      "2019. A successful CEO goes back to his old friend's village and joins the farmers' fight.",
      "Starring Mahesh Babu \u00b7 directed by Vamshi Paidipally.",
    ],
  },
  {
    id: "agnyaathavaasi",
    answer: "Agnyaathavaasi",
    movie: "Pawan Kalyan \u00b7 dir. Trivikram Srinivas",
    year: 2018,
    clues: [
      "The one living in hiding",
      "2018. A man raised in hiding takes a job in his own father's company to find his killers.",
      "Starring Pawan Kalyan \u00b7 directed by Trivikram Srinivas.",
    ],
  },
  {
    id: "akhanda",
    answer: "Akhanda",
    movie: "Nandamuri Balakrishna \u00b7 dir. Boyapati Srinu",
    year: 2021,
    clues: [
      "Unbroken",
      "2021. Twin brothers separated at birth, one a farmer and one an ascetic, fight a mining mafia.",
      "Starring Nandamuri Balakrishna \u00b7 directed by Boyapati Srinu.",
    ],
  },
  {
    id: "simhadri",
    answer: "Simhadri",
    movie: "N. T. Rama Rao Jr. \u00b7 dir. S. S. Rajamouli",
    year: 2003,
    clues: [
      "Lion hill",
      "2003. A gentle man in Visakhapatnam with a hidden violent past in Kerala.",
      "Starring N. T. Rama Rao Jr. \u00b7 directed by S. S. Rajamouli.",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Cards built from TMDB                                                */
/* ------------------------------------------------------------------ */

/**
 * More cards from the TMDB snapshot (scripts/tmdb-derived.mjs): the translation comes
 * from title-translations.json, the year, plot and credits from TMDB. A film that
 * already has a card above keeps that one.
 */
const fromSnapshot = (row) => {
  const answer = cleanTitle(row.title);
  if (!answer || !row.en) return null;
  const leads = (row.leads ?? []).map(shortName).join(" & ");
  const second = row.premise
    ? `${row.year}. ${row.premise}`
    : `${row.year}. ${row.genres?.length ? capitalise(row.genres.join(", ")) : "A Telugu film"}.`;
  const credits = [leads && `Starring ${leads}`, row.director && `directed by ${row.director}`].filter(Boolean).join(" · ");
  return {
    id: `tm-${row.id}`,
    answer,
    movie: [leads, row.director && `dir. ${row.director}`].filter(Boolean).join(" · "),
    year: row.year,
    clues: [row.en, second, credits ? `${capitalise(credits)}.` : `Released in ${row.year}.`],
  };
};
const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/* Some films are also known by an English name, and it's often the clue itself: "Silence"
   for Nishabdham. Typing the clue back mustn't win, or bring the film up in the list. */
const wordsIn = (text) => new Set(text.toLowerCase().match(/[a-z0-9]+/g));
/** Words a name shares with the translation that the title doesn't have. */
function wordsFromClue(name, card) {
  const [title, clue] = [wordsIn(card.answer), wordsIn(card.clues[0])];
  return [...wordsIn(name)].filter((word) => clue.has(word) && !title.has(word));
}
function withAliases(card, names = []) {
  const others = names.map(cleanTitle).filter((name) => name && name !== card.answer);
  const title = wordsIn(card.answer);
  const isClue = (name) => wordsFromClue(name, card).length > 0 && [...wordsIn(name)].every((word) => title.has(word) || wordsIn(card.clues[0]).has(word));
  return {
    ...card,
    aliases: others.filter((name) => !isClue(name)),
    listedAliases: others.filter((name) => !wordsFromClue(name, card).length),
  };
}

const filmKey = (title, year) => `${titleKey(title)}|${year}`;
const handCards = new Map(TITLE_CARDS.map((card) => [filmKey(card.answer, card.year), card]));
const handCardOf = (row) => [row.title, ...(row.aliases ?? [])].map((title) => handCards.get(filmKey(title, row.year))).find(Boolean);

const spellings = new Map();
const more = [];
for (const row of TMDB_TITLES) {
  const byHand = handCardOf(row);
  if (byHand) spellings.set(byHand.id, [row.title, ...(row.aliases ?? [])]);
  else {
    const card = fromSnapshot(row);
    if (card) more.push(withAliases(card, row.aliases));
  }
}

/** Every Lost in Translation card: the hand-written ones, then TMDB's. */
export const ALL_TITLE_CARDS = [...TITLE_CARDS.map((card) => ({ ...withAliases(card, spellings.get(card.id)), popular: true })), ...more];
