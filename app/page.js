import Link from "next/link";
import { GAMES } from "@/lib/games/registry";
import { InstallButton } from "@/components/app/InstallButton";
import { ModeButton } from "@/components/app/ModeButton";
import { GameArt } from "@/components/hub/GameArt";
import { NightBanner } from "@/components/hub/NightBanner";
import { GameGrid } from "@/components/hub/GameGrid";

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="hub-banner pt-[env(safe-area-inset-top)]">
        <div className="mx-auto w-full max-w-6xl px-4 pb-6 pt-4 sm:px-6 sm:pb-10 sm:pt-8">
          <div className="flex h-6 items-center justify-between gap-4">
            <p className="font-display text-base font-semibold tracking-tight">PlayGarage</p>
            <div className="flex items-center gap-2.5">
              <InstallButton />
              <ModeButton className="hub-mode" size={18} />
            </div>
          </div>
          <h1 className="mt-3 font-display text-title font-semibold sm:mt-6">
            One screen.
            <br />
            Everyone plays.
          </h1>
          <p className="mt-3 max-w-sm text-base max-sm:hidden sm:mt-4">
            Party games for the living room. Pass the phone, cast to the TV, or crowd round a laptop.
          </p>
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
                  {game.online ? <p className="hub-card-online">Needs internet</p> : null}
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
