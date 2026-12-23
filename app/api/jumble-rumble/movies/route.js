import { tollywoodMovies } from "@/lib/games/jumble-rumble/tmdb";

/** GET /api/jumble-rumble/movies → `{ source: "tmdb", movies: Movie[] }` */
export async function GET() {
  try {
    return Response.json(
      { source: "tmdb", movies: tollywoodMovies() },
      { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } },
    );
  } catch (error) {
    console.error("[jumble-rumble] TMDB snapshot unusable:", error);
    return Response.json({ source: "unavailable", movies: [] }, { status: 502 });
  }
}
