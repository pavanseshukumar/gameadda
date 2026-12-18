import { languageLabel } from "@/lib/games/hum-it/songs";

/** The secret: song title, where it's from, and the year. */
export function SongCard({ song, className = "" }) {
  // Long single words ("Ranguladdhukunna") get a smaller size so they don't break mid-word on phones.
  const longest = Math.max(...song.title.split(/\s+/).map((w) => w.length));
  const size = longest > 13 ? "text-[clamp(1.25rem,5.4vw,2.5rem)]" : longest > 10 ? "text-[clamp(1.4rem,6.2vw,2.75rem)]" : "text-[clamp(1.6rem,7.4vw,2.75rem)]";
  return (
    <div className={`hum-card rounded-[1.75rem] px-5 py-6 text-center ${className}`}>
      <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-75">{languageLabel(song.lang)} song</p>
      <p className={`mt-2 font-display ${size} font-extrabold leading-[1.1] tracking-tight [overflow-wrap:anywhere]`}>
        {song.title}
      </p>
      <p className="mt-2 text-sm font-semibold opacity-85">
        {song.from}
        {song.year ? ` · ${song.year}` : ""}
      </p>
    </div>
  );
}
