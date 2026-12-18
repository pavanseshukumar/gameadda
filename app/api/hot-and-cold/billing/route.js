import { connection } from "next/server";
import { fetchFilmBilling } from "@/lib/games/hot-and-cold/wikidata";

/**
 * GET /api/hot-and-cold/billing → `{ films: { [qid]: { cast: qid[], telugu: boolean } } }`:
 * each well-known film's first-billed cast (its leads) and whether it's a Telugu
 * film first. Missing Link and Star Trio use it so links and stars are real leads.
 */
export async function GET() {
  await connection();
  try {
    const billing = await fetchFilmBilling();
    return Response.json(billing, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
  } catch (error) {
    console.error("[hot-and-cold] billing lookup failed:", error);
    return Response.json({ films: {} }, { status: 502 });
  }
}
