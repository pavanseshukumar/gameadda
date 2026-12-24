import Link from "next/link";
import { ChevronLeftIcon } from "@/components/ui/icons";
import { teamFill, teamInk } from "@/lib/games/core/teams";

/**
 * Shared page frame: themed page, top bar with back link, and content column.
 * The bar is a solid band in the current team's colour, so whose turn it is shows at a glance.
 * Setup screens pass `gameBar`: nobody's turn yet, so it wears the game's own colour.
 * Mobile first: a slim bar that respects the notch, and a content column that
 * fills the screen so play screens can dock their input (`.dock`) at the bottom.
 */
export function GameShell({ teamColor, right, children, wide = false, gameBar = false }) {
  const bar = gameBar || !teamColor;
  return (
    <div className="stage flex min-h-dvh flex-col" style={teamColor ? { "--team": teamColor } : undefined}>
      <header className="shell-bar pt-[env(safe-area-inset-top)]" style={bar ? undefined : { background: teamFill(teamColor), color: teamInk(teamColor) }}>
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3 py-1.5 sm:px-6 sm:py-2.5">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-0.5 rounded-full pl-1 pr-3 text-sm font-medium sm:text-base"
          >
            <ChevronLeftIcon size={20} strokeWidth={2.5} />
            <span className="sm:hidden">Games</span>
            <span className="hidden sm:inline">All games</span>
          </Link>
          <div className="flex min-w-0 items-center gap-1">{right}</div>
        </div>
      </header>
      <main
        className={`mx-auto flex w-full flex-1 flex-col px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-6 sm:pb-8 sm:pt-5 lg:pb-5 ${wide ? "max-w-6xl" : "max-w-3xl"}`}
      >
        {children}
      </main>
    </div>
  );
}
