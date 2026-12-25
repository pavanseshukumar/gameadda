import { NEW_HOST } from "@/components/app/moved";
import { GAMES } from "@/lib/games/registry";

/** Every page worth finding in a search, at the site's own address. */
export default function sitemap() {
  const pages = ["/", "/game-night", "/how-to-play", "/about", "/contact", "/privacy", "/copyright"];
  const games = GAMES.flatMap((game) => [game.href, `/how-to-play/${game.slug}`]);
  return [...pages, ...games].map((path) => ({ url: `https://${NEW_HOST}${path}` }));
}
