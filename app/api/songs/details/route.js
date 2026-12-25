import { findGame } from "@/lib/games/registry";
import { fetchSongDetails } from "@/lib/games/songs/itunes";

/** The games that play song clips. With all of them hidden, the clips aren't given out either. */
const CLIP_GAMES = ["tune-in", "music-director", "name-the-singer"];

/** GET /api/songs/details?id=<songId> → `{ source: "itunes", details: SongDetails }` */
export async function GET(request) {
  if (CLIP_GAMES.every((slug) => findGame(slug).hidden)) return Response.json({ error: "Song clips are off" }, { status: 404 });

  const id = request.nextUrl.searchParams.get("id");
  if (!id) return Response.json({ error: "Missing song id" }, { status: 400 });

  try {
    const details = fetchSongDetails(id);
    if (!details) return Response.json({ error: "Unknown song" }, { status: 404 });
    return Response.json(
      { source: "itunes", details },
      // Netlify's CDN leaves the query string out of its cache key unless told otherwise,
      // which would serve the first song's details for every id.
      { headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800", "Netlify-Vary": "query=id" } },
    );
  } catch (error) {
    console.error("[songs] Song details failed:", error);
    return Response.json({ source: "unavailable", details: { found: false } }, { status: 502 });
  }
}
