/** The names people actually say, for stars TMDB lists in full. */
const SHORT_NAMES = {
  "N.T. Rama Rao Jr.": "Jr NTR",
  "Nagarjuna Akkineni": "Nagarjuna",
  "Naga Chaitanya Akkineni": "Naga Chaitanya",
  "Samantha Ruth Prabhu": "Samantha",
  "Nandamuri Balakrishna": "Balakrishna",
  "Kichcha Sudeepa": "Sudeep",
  "Priyadarshi Pullikonda": "Priyadarshi",
  "Kartikeya Gummakonda": "Kartikeya",
  "Nikhil Siddhartha": "Nikhil",
};

export const shortName = (name) => SHORT_NAMES[name] ?? name;
