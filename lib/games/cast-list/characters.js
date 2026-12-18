import { EMOJI_MOVIES } from "../emoji-talkies/movies";

/**
 * Cast List: a Telugu movie's characters, revealed one name at a time.
 *
 * Each list runs from the least telling name to the most telling, so the first
 * name alone is hard and the last one nearly gives it away. Only the main,
 * well-remembered characters; spellings follow how the films' fans write them.
 * Movie details (title, year, cast, crew, aliases) come from Emoji Talkies' list.
 */
const CHARACTERS = {
  eega: ["Sudeep", "Bindu", "Nani"],
  magadheera: ["Raghuveer", "Indu", "Mitravinda", "Kala Bhairava"],
  "baahubali-1": ["Avantika", "Bijjaladeva", "Kattappa", "Shivudu"],
  "baahubali-2": ["Kumara Varma", "Devasena", "Bhallaladeva", "Amarendra Baahubali"],
  rrr: ["Malli", "Jenny", "Scott Buxton", "Bheem"],
  pushpa: ["Konda Reddy", "Mangalam Srinu", "Srivalli", "Bhanwar Singh Shekhawat"],
  "arjun-reddy": ["Shiva", "Preethi", "Arjun"],
  mahanati: ["Vijay Antony", "Madhuravani", "Gemini Ganesan", "Savitri"],
  jersey: ["Coach Murthy", "Sara", "Little Nani", "Arjun"],
  "ala-vaikunthapurramuloo": ["Appala Naidu", "Valmiki", "Amulya", "Bantu"],
  pokiri: ["Ali Bhai", "Shruti", "Pandu", "Krishna Manohar IPS"],
  okkadu: ["Obul Reddy", "Swapna", "Ajay"],
  athadu: ["Anjaneya Prasad", "Puri", "Pardhu", "Nandu"],
  rangasthalam: ["Phanindra Bhupathi", "Kumar Babu", "Rama Lakshmi", "Chitti Babu"],
  "sita-ramam": ["Afreen", "Balaji", "Sita Mahalakshmi", "Lieutenant Ram"],
  "hi-nanna": ["Mahi", "Yashna", "Viraj"],
  dasara: ["Chinna Nambi", "Suri", "Vennela", "Dharani"],
  kalki: ["Supreme Yaskin", "Sumathi", "Ashwatthama", "Bhairava"],
  hanuman: ["Michael", "Anjamma", "Meenakshi", "Hanumanthu"],
  bheeshma: ["Raghavan", "Chaitra", "Bheeshma"],
  "geetha-govindam": ["Phani", "Geetha", "Vijay Govind"],
  shiva: ["Bhavani", "Asha", "Shiva"],
  bommarillu: ["Aravind", "Siddhu", "Hasini"],
  "happy-days": ["Appu", "Tyson", "Madhu", "Chandu"],
  drushyam: ["Varun", "Geetha Prabhakar", "Jyothi", "Rambabu"],
  f2: ["Honey", "Harika", "Varun", "Venky"],
  srimanthudu: ["Ravikanth", "Charu Sheela", "Harsha"],
  "bharat-ane-nenu": ["Varadarajulu", "Vasumathi", "Bharat Ram"],
  maharshi: ["Vivek Mittal", "Ravi", "Pooja", "Rishi"],
  temper: ["Narayana Murthy", "Waltair Vasu", "Shanvi", "Daya"],
  "janatha-garage": ["Raghava", "Sathyam", "Anand"],
  yamadonga: ["Dhanalakshmi", "Maheswari", "Yama", "Raja"],
  chatrapathi: ["Ashok", "Neelu", "Parvathi", "Shivaji"],
  varsham: ["Bhadranna", "Sailaja", "Venkat"],
  mirchi: ["Manasa", "Deva", "Vennela", "Jai"],
  "mr-perfect": ["Maggie", "Priya", "Vicky"],
  "maryada-ramanna": ["Ramineedu", "Aparna", "Ramu"],
  sye: ["Bhikshu Yadav", "Indu", "Prithvi"],
  kick: ["Victor", "Naina", "Kalyan"],
  "jathi-ratnalu": ["Chitti", "Ravi", "Shekhar", "Srikanth"],
  "pelli-choopulu": ["Kaushik", "Chitra", "Prashanth"],
  "ee-nagaraniki-emaindi": ["Uppi", "Kaushik", "Karthik", "Vivek"],
  "race-gurram": ["Kill Bill Pandey", "Shiva Reddy", "Spandana", "Lucky"],
  mayabazar: ["Lakshmana Kumara", "Abhimanyu", "Ghatotkacha", "Sasirekha"],
  "aditya-369": ["Professor Ram Das", "Hema", "Sri Krishnadevaraya", "Krishna Kumar"],
  uppena: ["Raayanam", "Bebamma", "Aasi"],
  arundhati: ["Pasupathi", "Jejamma", "Arundhati"],
  indra: ["Veera Shankar Reddy", "Pallavi", "Shankar Narayana", "Indrasena Reddy"],
  "khaidi-no-150": ["Aggarwal", "Lakshmi", "Shankar", "Kaththi Seenu"],
  balagam: ["Komarayya", "Sandhya", "Sailu"],
  "lucky-baskhar": ["Barua", "Anthony", "Sumathi", "Baskhar"],
  godavari: ["Raja", "Seeta", "Ram"],
};

/** Movies that have a cast list: `{ id, title, year, lead, director, music, aliases, characters }`. */
export const ROLL_CALL_MOVIES = EMOJI_MOVIES.filter((movie) => CHARACTERS[movie.id]).map((movie) => {
  const { emoji: _emoji, ...rest } = movie;
  return { ...rest, characters: CHARACTERS[movie.id] };
});

/** Ids in CHARACTERS that aren't in the movie list (should be none). */
export const ORPHAN_ROLL_CALL_IDS = Object.keys(CHARACTERS).filter((id) => !EMOJI_MOVIES.some((movie) => movie.id === id));
