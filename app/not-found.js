import Link from "next/link";

export const metadata = { title: "Page not available" };

/** For an address that doesn't exist, and for a game that is hidden for now (components/game/GameTheme.js). */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="font-display text-title font-semibold">This page isn’t available</h1>
      <p className="text-muted">The game may have been taken off PlayGarage, or the link may be wrong. There are plenty of other games to play.</p>
      <Link href="/" className="btn btn-primary mt-3 h-12 px-8 text-base">
        All games
      </Link>
    </main>
  );
}
