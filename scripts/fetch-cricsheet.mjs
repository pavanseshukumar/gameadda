/**
 * IPL career stats for the cricket games (Scorecard, Stat Duel), built from
 * Cricsheet's ball-by-ball data of every IPL match: https://cricsheet.org
 *
 *   npm run cricket                      downloads ipl_json.zip and the register's
 *                                        names.csv, and rewrites the snapshot
 *   node scripts/fetch-cricsheet.mjs --from=<folder>
 *                                        uses files already downloaded: <folder>
 *                                        holds the unzipped match files (ipl/*.json)
 *                                        and names.csv
 *
 * Writes lib/games/cricket/ipl-players.json: one line per player with enough IPL
 * matches to be worth guessing. Run it by hand after a season; the games only read
 * the committed file.
 *
 * Data: Cricsheet (https://cricsheet.org), under the Open Data Commons Attribution
 * License (ODC-By). The games credit it.
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "lib/games/cricket/ipl-players.json");
const MATCHES_URL = "https://cricsheet.org/downloads/ipl_json.zip";
const NAMES_URL = "https://cricsheet.org/register/names.csv";

/** Fewer IPL matches than this and almost nobody at the party would know the player. */
const MIN_MATCHES = 30;

/** Franchises that were renamed are one team: their current name. */
const TEAM_NAMES = {
  "Delhi Daredevils": "Delhi Capitals",
  "Kings XI Punjab": "Punjab Kings",
  "Royal Challengers Bangalore": "Royal Challengers Bengaluru",
  "Rising Pune Supergiants": "Rising Pune Supergiant",
};
/** Dismissals the bowler doesn't get the wicket for. */
const NOT_BOWLERS_WICKET = new Set(["run out", "retired hurt", "retired out", "obstructing the field", "retired not out"]);

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");

/* ------------------------------------------------------------------ */
/* Getting the files                                                    */
/* ------------------------------------------------------------------ */

async function download(url, path) {
  const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  writeFileSync(path, Buffer.from(await res.arrayBuffer()));
}

/** Windows' and macOS's tar read zip files; elsewhere, unzip. */
function unzip(zip, into) {
  mkdirSync(into, { recursive: true });
  const tars = process.platform === "win32" ? [join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe")] : ["bsdtar", "tar"];
  for (const tar of tars) {
    try {
      execFileSync(tar, ["-xf", zip, "-C", into], { stdio: "ignore" });
      return;
    } catch {
      // try the next one
    }
  }
  execFileSync("unzip", ["-q", "-o", zip, "-d", into], { stdio: "ignore" });
}

async function sourceFolder() {
  const from = arg("from");
  if (from) return { dir: from, cleanup: () => {} };
  const dir = mkdtempSync(join(tmpdir(), "gameadda-cricsheet-"));
  console.log(`[cricket] Downloading ${MATCHES_URL} …`);
  await download(MATCHES_URL, join(dir, "ipl_json.zip"));
  await download(NAMES_URL, join(dir, "names.csv"));
  unzip(join(dir, "ipl_json.zip"), join(dir, "ipl"));
  return { dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

/* ------------------------------------------------------------------ */
/* Names                                                                */
/* ------------------------------------------------------------------ */

/** `identifier,name` rows: every name a player has been recorded under. */
function readNames(path) {
  const byId = new Map();
  for (const line of readFileSync(path, "utf8").split(/\r?\n/).slice(1)) {
    const comma = line.indexOf(",");
    if (comma < 0) continue;
    const id = line.slice(0, comma);
    const name = line.slice(comma + 1).replace(/^"|"$/g, "").trim();
    if (name) byId.set(id, [...(byId.get(id) ?? []), name]);
  }
  return byId;
}

/**
 * Players the register has no full name for, as fans say them. Initials people
 * actually use (MS Dhoni, KL Rahul, AB de Villiers, RP Singh) stay as they are.
 */
const FULL_NAMES = {
  "RV Uthappa": "Robin Uthappa", "AT Rayudu": "Ambati Rayudu", "KA Pollard": "Kieron Pollard", "SA Yadav": "Suryakumar Yadav",
  "KH Pandya": "Krunal Pandya", "R Tewatia": "Rahul Tewatia", "HV Patel": "Harshal Patel", "DL Chahar": "Deepak Chahar",
  "RA Tripathi": "Rahul Tripathi", "KM Jadhav": "Kedar Jadhav", "SO Hetmyer": "Shimron Hetmyer", "CV Varun": "Varun Chakaravarthy",
  "RD Gaikwad": "Ruturaj Gaikwad", "RD Chahar": "Rahul Chahar", "M Prasidh Krishna": "Prasidh Krishna", "SK Trivedi": "Siddharth Trivedi",
  "KK Ahmed": "Khaleel Ahmed", "JM Sharma": "Jitesh Sharma", "Y Venugopal Rao": "Venugopal Rao", "DJ Hussey": "David Hussey",
  "B Sai Sudharsan": "Sai Sudharsan", "LR Shukla": "Laxmi Ratan Shukla", "N Wadhera": "Nehal Wadhera", "R Sharma": "Rahul Sharma",
  "S Sreesanth": "Sreesanth", "MS Gony": "Manpreet Gony", "M Ashwin": "Murugan Ashwin", "TL Suman": "Tirumalasetti Suman",
  "MK Lomror": "Mahipal Lomror", "R Dhawan": "Rishi Dhawan", "MS Bisla": "Manvinder Bisla", "R Powell": "Rovman Powell",
  "S Aravind": "Sreenath Aravind", "M Theekshana": "Maheesh Theekshana", "PWH de Silva": "Wanindu Hasaranga", "K Gowtham": "Krishnappa Gowtham",
  "A Raghuvanshi": "Angkrish Raghuvanshi", "R Sathish": "Rajagopal Sathish", "M Pathirana": "Matheesha Pathirana", "R Shepherd": "Romario Shepherd",
  "DB Ravi Teja": "Ravi Teja", "DR Smith": "Dwayne Smith", "SN Khan": "Sarfaraz Khan",
};

const lastWord = (name) => name.trim().split(/\s+/).at(-1).toLowerCase();
/** "Virat Kohli" reads better than the scorecard's "V Kohli"; "MS Dhoni" stays as it is. */
function displayName(scorecardName, others) {
  if (FULL_NAMES[scorecardName]) return FULL_NAMES[scorecardName];
  // Already a first name ("Kuldeep Yadav", "Rashid Khan"): the register's longer forms only add middle names.
  if (/^[A-Z][a-z]{2,}\s/.test(scorecardName)) return scorecardName;
  const full = (others ?? [])
    .filter((n) => lastWord(n) === lastWord(scorecardName) && /^[A-Z][a-z]{2,}\s/.test(n) && n.length <= 30)
    // "Deepak Jagbir Hooda" → "Deepak Hooda"; "Quinton de Kock" keeps its "de".
    .map((n) => n.split(/\s+/).filter((w, i, all) => i === 0 || i === all.length - 1 || /^[a-z]/.test(w)).join(" "));
  return full.sort((a, b) => a.split(" ").length - b.split(" ").length || a.length - b.length)[0] ?? scorecardName;
}

/* ------------------------------------------------------------------ */
/* Stats                                                                */
/* ------------------------------------------------------------------ */

function blankPlayer(id, name) {
  return {
    id, name, teams: new Map(), years: new Set(), matches: 0,
    runs: 0, balls: 0, innings: 0, outs: 0, hs: 0, hsNotOut: false, fifties: 0, hundreds: 0, fours: 0, sixes: 0,
    wickets: 0, conceded: 0, bowled: 0, bestW: 0, bestR: 0, catches: 0, pom: 0,
  };
}

function addMatch(players, match) {
  const info = match.info;
  const year = Number(String(info.dates?.[0] ?? info.season).slice(0, 4));
  const ids = info.registry?.people ?? {};
  const get = (name) => {
    const id = ids[name];
    if (!id) return null;
    if (!players.has(id)) players.set(id, blankPlayer(id, name));
    return players.get(id);
  };

  for (const [team, squad] of Object.entries(info.players ?? {})) {
    const club = TEAM_NAMES[team] ?? team;
    for (const name of squad) {
      const p = get(name);
      if (!p) continue;
      p.matches++;
      p.years.add(year);
      p.teams.set(club, new Set([...(p.teams.get(club) ?? []), year]));
    }
  }
  for (const name of info.player_of_match ?? []) {
    const p = get(name);
    if (p) p.pom++;
  }

  const figures = new Map(); // bowler → [wickets, runs] this match
  for (const innings of match.innings ?? []) {
    if (innings.super_over) continue;
    const batting = new Map(); // batter → { runs, out }
    for (const over of innings.overs ?? []) {
      for (const d of over.deliveries ?? []) {
        const extras = d.extras ?? {};
        const batter = get(d.batter);
        if (batter) {
          const score = batting.get(batter) ?? { runs: 0, out: false };
          score.runs += d.runs.batter;
          batting.set(batter, score);
          if (!extras.wides) batter.balls++;
          if (d.runs.batter === 4 && !d.runs.non_boundary) batter.fours++;
          if (d.runs.batter === 6 && !d.runs.non_boundary) batter.sixes++;
        }
        const nonStriker = get(d.non_striker);
        if (nonStriker && !batting.has(nonStriker)) batting.set(nonStriker, { runs: 0, out: false });

        const bowler = get(d.bowler);
        if (bowler) {
          const fig = figures.get(bowler) ?? [0, 0];
          // Byes, leg byes and penalties aren't the bowler's runs.
          fig[1] += d.runs.total - (extras.byes ?? 0) - (extras.legbyes ?? 0) - (extras.penalty ?? 0);
          if (!extras.wides && !extras.noballs) bowler.bowled++;
          figures.set(bowler, fig);
        }
        for (const w of d.wickets ?? []) {
          const out = get(w.player_out);
          if (out) batting.set(out, { ...(batting.get(out) ?? { runs: 0 }), out: true });
          if (bowler && !NOT_BOWLERS_WICKET.has(w.kind)) figures.get(bowler)[0]++;
          if (w.kind === "caught and bowled" && bowler) bowler.catches++;
          else if (w.kind === "caught") {
            for (const f of w.fielders ?? []) {
              const fielder = f.substitute ? null : get(f.name);
              if (fielder) fielder.catches++;
            }
          }
        }
      }
    }
    for (const [p, score] of batting) {
      p.innings++;
      p.runs += score.runs;
      if (score.out) p.outs++;
      if (score.runs >= 100) p.hundreds++;
      else if (score.runs >= 50) p.fifties++;
      if (score.runs > p.hs || (score.runs === p.hs && !score.out)) {
        p.hs = score.runs;
        p.hsNotOut = !score.out;
      }
    }
  }
  for (const [p, [w, r]] of figures) {
    p.wickets += w;
    p.conceded += r;
    if (w > p.bestW || (w === p.bestW && w > 0 && r < p.bestR)) {
      p.bestW = w;
      p.bestR = r;
    }
  }
}

/** Seasons as ranges: [2008, 2009, 2010, 2014] → "2008–10, 2014". */
function yearRanges(years) {
  const sorted = [...years].sort((a, b) => a - b);
  const parts = [];
  for (let i = 0; i < sorted.length; i++) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    parts.push(i === j ? `${sorted[i]}` : `${sorted[i]}–${String(sorted[j]).slice(2)}`);
    i = j;
  }
  return parts.join(", ");
}

function row(p, names) {
  const years = [...p.years].sort((a, b) => a - b);
  const teams = [...p.teams]
    .map(([team, set]) => ({ team, first: Math.min(...set), seasons: yearRanges(set) }))
    .sort((a, b) => a.first - b.first)
    .map(({ team, seasons }) => [team, seasons]);
  const out = {
    id: p.id,
    name: displayName(p.name, names.get(p.id)),
    scorecard: p.name,
    first: years[0],
    last: years.at(-1),
    seasons: years.length,
    matches: p.matches,
    teams,
    runs: p.runs,
    hs: p.hs,
  };
  if (p.hsNotOut) out.hsNotOut = true;
  if (p.outs) out.average = Math.round((p.runs / p.outs) * 10) / 10;
  if (p.balls) out.strikeRate = Math.round((p.runs / p.balls) * 1000) / 10;
  Object.assign(out, { fifties: p.fifties, hundreds: p.hundreds, fours: p.fours, sixes: p.sixes, wickets: p.wickets });
  if (p.wickets) out.best = `${p.bestW}/${p.bestR}`;
  if (p.bowled >= 60) out.economy = Math.round((p.conceded / (p.bowled / 6)) * 100) / 100;
  Object.assign(out, { catches: p.catches, pom: p.pom });
  return out;
}

/* ------------------------------------------------------------------ */

async function run() {
  const { dir, cleanup } = await sourceFolder();
  try {
    const matchDir = existsSync(join(dir, "ipl")) ? join(dir, "ipl") : dir;
    const files = readdirSync(matchDir).filter((f) => f.endsWith(".json"));
    if (files.length < 500) throw new Error(`Only ${files.length} match files in ${matchDir}`);
    const names = readNames(join(dir, "names.csv"));
    const players = new Map();
    let last = "";
    for (const file of files) {
      const match = JSON.parse(readFileSync(join(matchDir, file), "utf8"));
      addMatch(players, match);
      if (match.info.dates?.[0] > last) last = match.info.dates[0];
    }
    const rows = [...players.values()]
      .filter((p) => p.matches >= MIN_MATCHES)
      .sort((a, b) => b.matches - a.matches || a.id.localeCompare(b.id))
      .map((p) => row(p, names));

    mkdirSync(dirname(OUT), { recursive: true });
    const json = [
      "{",
      `"source":"cricsheet","license":"ODC-By","matches":${files.length},"lastMatch":${JSON.stringify(last)},`,
      `"players":[`,
      rows.map((r) => JSON.stringify(r)).join(",\n"),
      "]}",
      "",
    ].join("\n");
    writeFileSync(OUT, json);
    console.log(`[cricket] ${files.length} IPL matches (to ${last}): wrote ${rows.length} players with ${MIN_MATCHES}+ matches (${Math.round(json.length / 1024)} KB).`);
  } finally {
    cleanup();
  }
}

run().catch((error) => {
  console.error(`[cricket] ${error.message}`);
  process.exitCode = 1;
});
