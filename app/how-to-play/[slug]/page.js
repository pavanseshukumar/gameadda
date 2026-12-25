import Link from "next/link";
import { notFound } from "next/navigation";
import { ModeButton } from "@/components/app/ModeButton";
import { SiteFooter } from "@/components/app/SiteFooter";
import { GameTheme } from "@/components/game/GameTheme";
import { GameArt } from "@/components/hub/GameArt";
import { ArrowRightIcon, ChevronLeftIcon } from "@/components/ui/icons";
import { GUIDES } from "@/lib/games/guides";
import { GAMES } from "@/lib/games/registry";

export function generateStaticParams() {
  const missing = GAMES.filter((game) => !GUIDES[game.slug]).map((game) => game.slug);
  if (missing.length) throw new Error(`No written guide in lib/games/guides.js for: ${missing.join(", ")}`);
  return GAMES.map(({ slug }) => ({ slug }));
}

const shownGame = (slug) => GAMES.find((game) => game.slug === slug);

export async function generateMetadata({ params }) {
  const game = shownGame((await params).slug);
  if (!game) return {};
  return { title: `How to play ${game.title}`, description: `${game.tagline} Rules, scoring and tips.` };
}

export default async function GuidePage({ params }) {
  const { slug } = await params;
  const game = shownGame(slug);
  if (!game) notFound();
  const guide = GUIDES[slug];

  return (
    <GameTheme slug={slug}>
      <header className="shell-bar pt-[env(safe-area-inset-top)]">
        <div className="mx-auto w-full max-w-3xl px-4 pb-6 sm:px-6 sm:pb-8">
          <div className="-mx-2 flex items-center justify-between gap-2 py-1.5">
            <Link href="/how-to-play" className="flex min-h-11 items-center gap-0.5 rounded-full pl-1 pr-3 text-sm font-medium sm:text-base">
              <ChevronLeftIcon size={20} strokeWidth={2.5} /> All guides
            </Link>
            <ModeButton />
          </div>
          <div className="mt-2 flex items-center justify-between gap-5">
            <div className="min-w-0">
              <p className="text-sm font-medium">How to play</p>
              <h1 className="mt-1 font-title text-title font-semibold">{game.title}</h1>
              <p className="mt-2 text-sm sm:text-base">
                {game.players}, {game.duration}
              </p>
            </div>
            <GameArt slug={slug} className="w-28 shrink-0 sm:w-40" />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 sm:px-6 sm:pt-8">
        <div className="flex flex-col gap-8">
          <section className="info-text" aria-label={`About ${game.title}`}>
            {guide.about.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <p>
              <strong className="font-semibold">You need:</strong> {guide.need}
            </p>
          </section>

          <PlayLink game={game} />

          <GuideSection title="How a game goes" items={guide.steps} ordered />
          <GuideSection title="Scoring" items={guide.scoring} />
          <GuideSection title="Tips" items={guide.tips} />

          <PlayLink game={game} />
        </div>
        <SiteFooter />
      </main>
    </GameTheme>
  );
}

function GuideSection({ title, items, ordered = false }) {
  const List = ordered ? "ol" : "ul";
  return (
    <section className="info-text">
      <h2 className="font-display text-xl font-semibold tracking-tight">{title}</h2>
      <List>
        {items.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </List>
    </section>
  );
}

function PlayLink({ game }) {
  return (
    <Link href={game.href} className="btn btn-primary h-12 w-full px-8 text-base sm:w-fit">
      Play {game.title} <ArrowRightIcon size={20} />
    </Link>
  );
}
