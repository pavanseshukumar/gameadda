import Link from "next/link";

export const metadata = { title: "You’re offline", robots: { index: false } };

/** Shown by the service worker (public/sw.js) for a page that isn't saved on this device. */
export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="font-display text-title font-semibold">You’re offline</h1>
      <p className="text-muted">This page isn’t saved on your device yet. Open PlayGarage once with internet and it saves the games for next time.</p>
      <Link href="/" className="btn btn-primary mt-3 h-12 px-8 text-base">
        All games
      </Link>
    </main>
  );
}
