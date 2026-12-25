import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import { GAMES } from "@/lib/games/registry";

/** From a game's setup screen to its written guide: every rule, the scoring and some tips. Hidden games have no guide page. */
export function GuideLink({ slug }) {
  if (!GAMES.some((game) => game.slug === slug)) return null;
  return (
    <Link href={`/how-to-play/${slug}`} className="flex min-h-11 w-fit items-center gap-1.5 rounded px-1 text-sm font-medium text-accent underline-offset-4 hover:underline">
      Full rules, scoring and tips <ArrowRightIcon size={16} />
    </Link>
  );
}
