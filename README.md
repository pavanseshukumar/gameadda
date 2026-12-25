This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

## Light and dark mode

The site follows the device until someone taps the sun / moon button (home page, setup
screens and game night); that device then remembers their choice. `components/app/mode.js`
sets `data-mode` on `<html>` and `app/dark-mode.css` swaps the colour tokens, so a new game
gets a dark side by using the tokens. The top of that file says which to use for text on a fill.

## Movie data (TMDB)

The movie games (Poster Puzzle, Scene Stealer, Hot & Cold, Star Trio, Director's Cut,
Missing Link, Odd One Out) read Telugu films, credits, posters and stills from a snapshot of
[TMDB](https://www.themoviedb.org): `lib/games/core/tmdb-telugu.json`, every film of it
released from 2000 on, at any rating. Nothing calls TMDB while people play.

Jumble Rumble, Release Ladder, Fill the Film, Dumb Charades and Head Rush's movie decks
ship the same films in their own bundle, so they also play offline: a slim list (title,
year, leads, director, music) in `lib/games/core/tmdb-films.json`, written by the same
script from the snapshot (also when TMDB can't be reached, so the two always match).
The same step writes The Gist's plots (`lib/games/the-gist/tmdb-gists.json`: TMDB
overviews with the title and names blanked out), Cast List's character names
(`lib/games/cast-list/tmdb-casts.json`), Lost in Translation's cards
(`lib/games/clue-cards/tmdb-titles.json`) and Tagline Trail's cards
(`lib/games/clue-cards/tmdb-taglines.json`: each film's poster tagline from TMDB, names
blanked, with three well-known films from the same years as wrong options) and Scene
Stealer's cards (`lib/games/clue-cards/tmdb-scenes.json`: one still per film rated by 10
or more TMDB users, taken from the wide images TMDB lists with no language, i.e. no title
or text on them). The rules are in `scripts/tmdb-derived.mjs`. Scene Stealer's stills
load from `image.tmdb.org` while people play, so it needs a connection.

The movie games start on **Popular** films, with **All films** a tap away on the setup screen
(`films` in each game's settings, `lib/games/core/popularFilms.js`). Popular is the 400 films
with the most TMDB ratings plus the ones listed by hand in `lib/games/core/popular-picks.json`,
because TMDB has few ratings for older hits. To change it, edit that file: `add` puts a film in,
`remove` takes one out (each needs the film's TMDB `id`; the title and year are for reading).
The next build picks it up.

Lost in Translation's English title translations aren't on TMDB: they're kept by hand
in `lib/games/clue-cards/title-translations.json`, one line per TMDB film id. `by` says
who wrote each one (`claude`: written by Claude, not yet checked; `tmdb`: TMDB's own
translation; `hand`: checked by a person). A refresh never changes this file.

- `npm run build` refreshes the snapshot first (`scripts/fetch-tmdb.mjs`, about a minute).
  Set `TMDB_API_KEY` in the host's environment variables for this. Without the key, or
  if TMDB can't be reached, the build keeps the committed snapshot.
- `npm run tmdb` refreshes it by hand. Put the key in `.env.local` (never commit it,
  never prefix it with `NEXT_PUBLIC_`).
- On Jio connections, Jio's DNS blocks `api.themoviedb.org`: switch this machine's DNS to
  1.1.1.1 or 8.8.8.8 to refresh locally. Players aren't affected: posters load from
  `image.tmdb.org`, which Jio doesn't block.

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Films and songs already played

Each game remembers on the device what it has dealt, and doesn't deal it again until everything
has been played. The setup screen shows how many that is, with a **Reset** button that lets them
all come up again in a new order. A new game gets this by passing `played` to
`createPersistentStore`.

## Song data (iTunes)

Tune In, Music Director and Name the Singer are hidden (`hidden: true` in `lib/games/registry.js`):
Apple's terms don't allow song previews to be used for entertainment. While they are, their pages and
`/api/songs/details` answer 404. Hum It uses only the song names.

The song games (Tune In, Music Director, Name the Singer, Hum It) share one list, a
snapshot of iTunes soundtracks: `lib/games/songs/itunes-songs.json` (read by
`lib/games/songs/songs.js`). The clips, singers and cover art are in
`itunes-details.json` (server only, served by `/api/songs/details`), so nothing calls
iTunes while people play.

- `npm run songs` rebuilds the snapshot (`scripts/fetch-itunes.mjs`): one iTunes search
  for each Telugu film from 2000 on in the TMDB snapshot, up to 5 songs a film, only songs
  with a clip, from albums that are that film's soundtrack. iTunes allows about 20
  searches a minute, so it takes about 40 minutes, and it isn't part of the build.
  Refresh the TMDB snapshot first (`npm run tmdb`) for newer films.
- `node scripts/fetch-itunes.mjs --refilter` re-applies the script's matching rules to the
  snapshot on disk without searching again, after changing them.

## Cricket data (Cricsheet)

The cricket games (Scorecard, Stat Duel, Jersey Journey) read IPL career stats from
`lib/games/cricket/ipl-players.json`: every player with 30+ IPL matches, built from
[Cricsheet](https://cricsheet.org)'s ball-by-ball data of every IPL match. Cricsheet's
data is under the Open Data Commons Attribution License (ODC-By); the games credit it
on their setup screen.

- `npm run cricket` rebuilds it (`scripts/fetch-cricsheet.mjs`): it downloads
  `ipl_json.zip` (about 5 MB) and the register's `names.csv`, and takes a few seconds.
  Run it after an IPL season; it isn't part of the build.
- `node scripts/fetch-cricsheet.mjs --from=<folder>` uses files already downloaded (the
  unzipped matches in `<folder>/ipl/` and `<folder>/names.csv`).
- Names come from the register (`names.csv`: "V Kohli" → "Virat Kohli"). The few it has no
  full name for are in the script's `FULL_NAMES`.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
