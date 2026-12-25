import Link from "next/link";
import { Logo } from "@/components/app/Logo";
import { ModeButton } from "@/components/app/ModeButton";
import { SiteFooter } from "@/components/app/SiteFooter";
import { ChevronLeftIcon } from "@/components/ui/icons";

/**
 * The frame of the site's written pages (about, privacy, contact, copyright, how to play):
 * the hub's yellow banner with the page's name, a column of text, and the site's footer.
 */
export function InfoPage({ title, intro, wide = false, children }) {
  const width = wide ? "max-w-6xl" : "max-w-3xl";
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="hub-banner pt-[env(safe-area-inset-top)]">
        <div className={`mx-auto w-full px-4 pb-6 pt-4 sm:px-6 sm:pb-8 sm:pt-6 ${width}`}>
          <div className="flex h-11 items-center justify-between gap-4">
            <Link href="/" aria-label="PlayGarage, all games" className="flex min-h-11 items-center gap-1.5 rounded focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current">
              <ChevronLeftIcon size={20} strokeWidth={2.5} />
              <Logo />
            </Link>
            <ModeButton className="hub-mode" size={18} />
          </div>
          <h1 className="mt-4 font-display text-title font-semibold">{title}</h1>
          {intro ? <p className="mt-2 max-w-xl text-base text-pretty">{intro}</p> : null}
        </div>
      </header>
      <main className={`mx-auto flex w-full min-w-0 flex-1 flex-col px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 sm:px-6 sm:pt-8 ${width}`}>
        <div className="flex flex-1 flex-col gap-8">{children}</div>
        <SiteFooter />
      </main>
    </div>
  );
}

/** A heading and its text. Paragraphs, lists and links inside get their look here. */
export function InfoSection({ title, children }) {
  return (
    <section className="info-text">
      <h2 className="font-display text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
