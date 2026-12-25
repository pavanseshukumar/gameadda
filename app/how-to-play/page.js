import Link from "next/link";
import { InfoPage } from "@/components/info/InfoPage";
import { GAMES, GAME_SHELVES } from "@/lib/games/registry";

export const metadata = {
  title: "How to play",
  description: "Rules, scoring and tips for every game on PlayGarage, from Telugu movie quizzes to Housie, Imposter and Dumb Charades.",
};

export default function HowToPlayPage() {
  return (
    <InfoPage wide title="How to play" intro="Pick a game to read its rules, how the scoring works and a few tips. Every game is played on one shared screen.">
      {GAME_SHELVES.map((shelf) => (
        <section key={shelf.value} aria-labelledby={`guides-${shelf.value}`}>
          <h2 id={`guides-${shelf.value}`} className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
            {shelf.label}
          </h2>
          <ul className="mt-2 grid gap-x-8 sm:grid-cols-2">
            {GAMES.filter((game) => game.shelf === shelf.value).map((game) => (
              <li key={game.slug} className="border-b-2 border-line py-4">
                <h3 className="font-display text-lg font-semibold">
                  <Link href={`/how-to-play/${game.slug}`} className="text-accent underline-offset-4 hover:underline">
                    {game.title}
                  </Link>
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{game.tagline}</p>
                <p className="mt-1 text-sm text-subtle">
                  {game.players}, {game.duration}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </InfoPage>
  );
}
