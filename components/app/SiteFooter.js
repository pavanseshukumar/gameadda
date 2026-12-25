import Link from "next/link";

const LINKS = [
  { href: "/how-to-play", label: "How to play" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/copyright", label: "Copyright" },
];

/** The foot of the hub and of every information page. Games don't have one: they fill the screen. */
export function SiteFooter() {
  return (
    <footer className="mt-14 flex flex-col items-center gap-3 text-center text-xs text-subtle">
      <nav aria-label="About this site">
        <ul className="flex flex-wrap justify-center gap-x-3 text-sm sm:gap-x-5 font-medium text-muted">
          {LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="flex min-h-11 items-center rounded underline-offset-4 hover:text-foreground hover:underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {/* TMDB's terms ask for their logo and this notice wherever their data is used. */}
      <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer" aria-label="The Movie Database (TMDB)">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/tmdb-logo.svg" alt="" width={110} height={14} className="h-3.5 w-auto opacity-80" />
      </a>
      <p className="max-w-sm">Movie data and posters from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      <p>© 2026 PlayGarage</p>
    </footer>
  );
}
