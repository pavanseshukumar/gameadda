import Link from "next/link";
import { GAMES } from "@/lib/games/registry";
import { GameArt } from "@/components/hub/GameArt";
import { NightBanner } from "@/components/hub/NightBanner";
import { GameGrid } from "@/components/hub/GameGrid";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="hub-banner pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex w-full max-w-6xl items-end justify-between gap-4 px-4 pt-4 sm:px-6 sm:pt-8">
          <div className="min-w-0 pb-6 sm:pb-10">
            <p className="font-display text-base font-semibold tracking-tight">GameAdda</p>
            <h1 className="mt-3 font-display text-title font-semibold sm:mt-6">
              One screen.
              <br />
              Everyone plays.
            </h1>
            <p className="mt-3 max-w-sm text-base max-sm:hidden sm:mt-4">
              Party games for the living room. Pass the phone, cast to the TV, or crowd round a laptop.
            </p>
          </div>
          <BannerPieces className="hidden w-[min(40%,24rem)] shrink-0 self-end md:block" />
        </div>
      </header>

      <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6">
        <NightBanner />
        {/* Filters and shelves live in GameGrid; the cards are rendered here, on the server. */}
        <GameGrid
          items={GAMES.map((game) => ({
            slug: game.slug,
            href: game.href,
            title: game.title,
            topic: game.topic,
            modes: game.modes,
            shelf: game.shelf,
            card: (
              <Link href={game.href} className={`hub-card hue-${game.color}`}>
                <GameArt slug={game.slug} className="hub-card-art" />
                <div className="hub-card-text">
                  <h3 className="hub-card-title">{game.title}</h3>
                  <p className="hub-card-tagline">{game.tagline}</p>
                  <p className="mt-1 text-[0.8125rem] leading-snug sm:text-sm">
                    {game.players}
                    <br />
                    {game.duration}
                  </p>
                </div>
              </Link>
            ),
          }))}
        />

        {/* TMDB's terms ask for their logo and this notice wherever their data is used. */}
        <footer className="mt-14 flex flex-col items-center gap-2 text-center text-xs text-subtle">
          <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer" aria-label="The Movie Database (TMDB)">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/tmdb-logo.svg" alt="" width={110} height={14} className="h-3.5 w-auto opacity-80" />
          </a>
          <p className="max-w-sm">Movie data and posters from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        </footer>
      </main>
    </div>
  );
}

/** Wide screens: a heap of game pieces standing on the banner's bottom edge. */
function BannerPieces({ className }) {
  return (
    <svg viewBox="0 0 380 230" className={className} aria-hidden="true">
      <rect x="196" y="96" width="134" height="134" rx="20" fill="#6b3df0" />
      <g fill="#fff">
        <circle cx="229" cy="129" r="12" />
        <circle cx="297" cy="129" r="12" />
        <circle cx="263" cy="163" r="12" />
        <circle cx="229" cy="197" r="12" />
        <circle cx="297" cy="197" r="12" />
      </g>
      <g transform="rotate(-9 110 150)">
        <rect x="60" y="78" width="104" height="146" rx="13" fill="#fff" />
        <path d="M112 122c-13-17-34-3-26 16 5 12 18 20 26 28 8-8 21-16 26-28 8-19-13-33-26-16z" fill="#ff5a3c" />
      </g>
      <circle cx="42" cy="196" r="34" fill="#17132e" />
      <path d="M30 178v36l30-18z" fill="#ffd21f" />
      <g transform="rotate(8 262 52)">
        <rect x="222" y="14" width="78" height="78" rx="13" fill="#ff8fc0" />
        <path d="M246 36h30M261 36v36" stroke="#17132e" strokeWidth="11" strokeLinecap="round" />
      </g>
    </svg>
  );
}
