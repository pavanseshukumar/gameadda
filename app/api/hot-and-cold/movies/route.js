import { hotColdData } from "@/lib/games/hot-and-cold/tmdb";

/** GET /api/hot-and-cold/movies → `{ source: "tmdb", people, movies }` */
export async function GET() {
  try {
    const { people, movies } = hotColdData();
    return Response.json(
      { source: "tmdb", people, movies },
      { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } },
    );
  } catch (error) {
    console.error("[hot-and-cold] TMDB snapshot unusable:", error);
    return Response.json({ source: "unavailable", people: {}, movies: [] }, { status: 502 });
  }
}
