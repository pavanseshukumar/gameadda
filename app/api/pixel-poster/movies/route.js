import { posterMovies } from "@/lib/games/pixel-poster/tmdb";

/** GET /api/pixel-poster/movies → `{ source: "tmdb", movies: PosterMovie[] }` (each with its poster URL) */
export async function GET() {
  try {
    return Response.json(
      { source: "tmdb", movies: posterMovies() },
      { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } },
    );
  } catch (error) {
    console.error("[pixel-poster] TMDB snapshot unusable:", error);
    return Response.json({ source: "unavailable", movies: [] }, { status: 502 });
  }
}
