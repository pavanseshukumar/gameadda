import Link from "next/link";
import { GAMES } from "@/lib/games/registry";
import { ArrowRightIcon, SparkleIcon } from "@/components/ui/icons";
import { GameGrid } from "@/components/hub/GameGrid";

const TILT = [-6, 4, -3, 7, -5, 3, -4];

/** Tiny clay shading for the preview tiles. */
const CLAY_NUB = "0 3px 5px -2px var(--depth), inset 2px 2px 3px -1px rgb(255 255 255 / 0.7), inset -2px -2px 3px -1px rgb(0 0 0 / 0.14)";

/** A made-up poster (warm sky, dark ground) the "scramble" preview cuts into strips. */
const POSTER_ART = "linear-gradient(165deg, #1e1b4b 0%, #7c2d12 30%, #f59e0b 48%, #fde68a 56%, #ea580c 68%, #4c1d95 84%, #0f172a 100%)";

/** Thermometer colours, freezing → burning (matches Hot & Cold's bands). */
function heatColor(degrees) {
  if (degrees >= 100) return "var(--hit)";
  if (degrees >= 70) return "#ef4444";
  if (degrees >= 45) return "#f97316";
  if (degrees >= 25) return "#fbbf24";
  if (degrees >= 10) return "#22d3ee";
  return "#60a5fa";
}

/** Text shown on a preview tile: letters for the word games, nothing for the picture ones. */
function previewText(game, tile) {
  if (game.preview.style === "board") return tile === "★" ? tile : null;
  if (game.preview.style === "lineup") return tile || null;
  if (game.preview.style === "chalk") return tile || null;
  if (game.preview.style === "fill") return tile || null;
  if (game.preview.style === "ice") return tile || null;
  if (game.preview.style === "marks") return tile ? tile.split(":")[0] : null;
  if (game.preview.style === "swipe") return tile;
  if (game.preview.style === "picture") return tile;
  if (game.preview.style === "curtain") return tile === "c" ? null : tile || null;
  if (game.preview.style === "emoji") return tile || "?";
  if (game.preview.style === "script") return tile || null;
  if (game.preview.style === "roll") return tile || null;
  if (game.preview.style === "odd") return tile ? tile.replace("*", "") : null;
  if (game.preview.style === "housie") return tile ? tile.replace("*", "") : null;
  if (game.preview.style === "fuse") return tile === "💣" ? tile : null;
  if (game.preview.style === "hum") return null;
  if (game.preview.style === "draw") return tile === "g" ? "GO" : null;
  if (game.preview.style === "lcd") return tile;
  if (game.preview.style === "marble") return null;
  if (game.preview.style === "map") return tile || null;
  if (game.preview.style === "dots") return null;
  if (game.preview.style === "tug") return null;
  if (game.preview.style === "pegs") return tile === "●" || tile === "○" ? tile : null;
  if (game.preview.style === "cards") return tile ? `${tile.slice(0, -1)}${{ S: "♠", H: "♥", D: "♦", C: "♣" }[tile.slice(-1)]}\uFE0E` : null;
  if (game.preview.style === "twins") return tile ? tile.split("|")[0] : null;
  return game.preview.style === "hidden" || game.preview.style === "jumble" ? tile : null;
}

function previewStyle(game, tile, i) {
  if (game.preview.style === "scramble") {
    // `tile` is which vertical strip of the poster sits in this slot.
    const strips = game.preview.tiles.length;
    return {
      backgroundImage: POSTER_ART,
      backgroundSize: `${strips * 100}% 100%`,
      backgroundPosition: `${(tile / (strips - 1)) * 100}% 0`,
      filter: "blur(1.5px)",
      borderRadius: "0.3rem",
    };
  }
  if (game.preview.style === "thermo") {
    // `tile` is a temperature reading in degrees, drawn as a filled bar.
    const color = heatColor(tile);
    return {
      background: `linear-gradient(to top, ${color} ${Math.max(8, tile)}%, var(--tile-hidden) ${Math.max(8, tile)}%)`,
      boxShadow: `inset 0 0 0 1.5px color-mix(in oklab, ${color} 50%, transparent)`,
    };
  }
  if (game.preview.style === "wave") {
    // `tile` is an equaliser bar height in %.
    return {
      background: `linear-gradient(to top, ${game.accent[0]} ${tile}%, var(--tile-hidden) ${tile}%)`,
      borderRadius: "999px",
    };
  }
  if (game.preview.style === "board") {
    // `tile` is a board space colour; "★" is the space a team token sits on.
    // Alternate heights so the strip reads as a winding path.
    const token = tile === "★";
    return {
      background: token ? "var(--tile-revealed)" : tile,
      color: token ? game.accent[1] : undefined,
      borderRadius: "0.45rem",
      border: "1.5px solid var(--edge)",
      transform: `translateY(${[3, -1, -4, -3, 1, 4, 2][i % 7]}px)`,
    };
  }
  if (game.preview.style === "lineup") {
    // A line-up of player silhouettes (head + shoulders); "?" is the imposter, in red.
    const imposter = tile === "?";
    const ink = imposter ? "var(--accent-2)" : "var(--fg-subtle)";
    return imposter
      ? { background: "var(--accent-2)", color: "var(--accent-2-ink)", border: "1.5px solid var(--edge)", boxShadow: CLAY_NUB }
      : {
          background: `radial-gradient(circle at 50% 36%, ${ink} 0 19%, transparent 20%), radial-gradient(ellipse 46% 34% at 50% 100%, ${ink} 0 98%, transparent 100%), var(--tile-hidden)`,
          boxShadow: "inset 0 0 0 1.5px var(--line-strong)",
        };
  }
  if (game.preview.style === "cards") {
    // Little playing cards, fanned; a blank is a card still face down.
    const fan = { transform: `rotate(${TILT[i % TILT.length] / 2}deg)`, borderRadius: "0.3rem", boxShadow: CLAY_NUB, border: "1.5px solid #fff" };
    if (!tile) return { ...fan, background: "repeating-linear-gradient(45deg, #1f6e48 0 3px, #2b8a5c 3px 6px)" };
    const red = tile.endsWith("H") || tile.endsWith("D");
    return { ...fan, background: "#fffdf8", color: red ? "#b8102b" : "#1b1b1f", fontSize: "clamp(0.55rem,2.4vw,0.85rem)", letterSpacing: "-0.04em" };
  }
  if (game.preview.style === "roll") {
    // A name being written on a call sheet; blanks are the empty line.
    return {
      background: "#fffcf0",
      color: "#1e3a8a",
      border: "1px solid #d8cfb0",
      boxShadow: tile ? "none" : "inset 0 -2px 0 #9fb0d6",
      fontFamily: "var(--font-chalkboard), cursive",
      fontSize: "clamp(0.8rem,3.4vw,1.2rem)",
    };
  }
  if (game.preview.style === "odd") {
    // Four prints, one ringed in red.
    if (!tile) return { background: "transparent", boxShadow: "none" };
    const odd = tile.startsWith("*");
    return {
      background: "#fff",
      border: "2.5px solid #fff",
      boxShadow: odd ? "0 0 0 2.5px #d42a4c" : CLAY_NUB,
      rotate: `${TILT[i % TILT.length] / 2}deg`,
      fontSize: "clamp(0.85rem,3.6vw,1.25rem)",
    };
  }
  if (game.preview.style === "draw") {
    // The light: dark waits, one yellow fake-out, then green.
    const bg = { w: "#2b1a10", y: "#facc15", g: "#16a34a" }[tile];
    return { background: bg, color: "#fff", fontSize: "clamp(0.6rem,2.6vw,0.9rem)", fontWeight: 800 };
  }
  if (game.preview.style === "dots") {
    // Night-blue mat; some squares hold a player's dot.
    const mat = "#1b2147";
    return tile
      ? { background: `radial-gradient(circle, ${tile} 0 38%, transparent 40%), ${mat}`, boxShadow: "inset 0 0 0 1.5px #2f3770" }
      : { background: mat, boxShadow: "inset 0 0 0 1.5px #2f3770" };
  }
  if (game.preview.style === "tug") {
    // A rope across the strip: red end, knot in the middle, blue end.
    const rope = "linear-gradient(#f4efe6 0 40%, #b98a4b 40% 60%, #f4efe6 60%)";
    if (tile === "k") return { background: `radial-gradient(circle, #facc15 0 30%, #231a10 32% 38%, transparent 40%), ${rope}`, boxShadow: "none" };
    if (tile === "r" || tile === "b") return { background: tile === "r" ? "#dc2626" : "#2563eb", borderRadius: "999px", boxShadow: CLAY_NUB };
    return { background: rope, boxShadow: "none" };
  }
  if (game.preview.style === "pegs") {
    // Glossy pegs on the dark board, then the clue marks.
    if (!tile) return { background: "transparent", boxShadow: "none" };
    if (tile === "●" || tile === "○") return { background: "#1e2240", color: "#f8fafc", fontSize: "clamp(0.7rem,3vw,1rem)", borderRadius: "999px" };
    return { background: `radial-gradient(circle at 35% 30%, color-mix(in oklab, ${tile} 55%, #fff), ${tile} 62%)`, borderRadius: "999px", boxShadow: "inset 0 -2px 3px rgb(0 0 0 / 0.3), 0 0 0 2px #1e2240" };
  }
  if (game.preview.style === "map") {
    // Parchment squares; a dotted trail leads to a red X.
    return {
      background: "#f6ead0",
      color: tile === "X" ? "#b91c1c" : "#8a6d3b",
      boxShadow: "inset 0 0 0 1.5px #d9c49a",
      fontFamily: "var(--font-felt), Georgia, serif",
      fontWeight: 800,
      fontSize: tile === "X" ? "clamp(0.9rem,3.8vw,1.35rem)" : "clamp(1rem,4vw,1.4rem)",
    };
  }
  if (game.preview.style === "marble") {
    // Green felt; one tile holds the glass marble.
    const felt = "radial-gradient(circle at 50% 45%, #3f7a5c, #2a5a42 80%)";
    return tile
      ? { background: `radial-gradient(circle at 38% 34%, #fff 0 6%, #9fd9ff 14%, #2563eb 34%, #172554 46%, transparent 48%), ${felt}`, boxShadow: "inset 0 0 0 1.5px #c9a44c" }
      : { background: felt, boxShadow: "inset 0 0 0 1.5px #c9a44c" };
  }
  if (game.preview.style === "lcd") {
    // A stopwatch readout: pale digits on dark glass; the "?" one still hidden.
    return {
      background: "#1b2420",
      color: tile === "?" ? "#d9481c" : "#d9f99d",
      fontFamily: "var(--font-arcade), ui-monospace, monospace",
      fontWeight: 700,
      fontSize: "clamp(0.8rem,3.4vw,1.2rem)",
      boxShadow: "inset 0 0 0 1.5px #3c4a43",
    };
  }
  if (game.preview.style === "hum") {
    // Sound bars: each tile is a bar this many tenths tall, centred.
    const h = Number(tile) * 10;
    return {
      background: `linear-gradient(to right, #f3ecff 32%, transparent 32% 68%, #f3ecff 68%), linear-gradient(#f3ecff ${50 - h / 2}%, ${i % 2 ? "#db2777" : "#7c3aed"} ${50 - h / 2}% ${50 + h / 2}%, #f3ecff ${50 + h / 2}%)`,
      boxShadow: "inset 0 0 0 1.5px #ddd0fb",
    };
  }
  if (game.preview.style === "fuse") {
    // A burning fuse: the cord, the spark, then the bomb.
    if (tile === "💣") return { background: "#1c1917", fontSize: "clamp(0.9rem,3.6vw,1.3rem)", borderRadius: "999px" };
    if (tile === "*") return { background: "radial-gradient(circle, #fff 0 18%, #facc15 20% 45%, #f97316 47% 70%, transparent 72%)" };
    return {
      background: i < 4 ? "linear-gradient(#fff1e6 0 42%, #a16207 42% 58%, #fff1e6 58%)" : "linear-gradient(#fff1e6 0 42%, #d6d3d1 42% 58%, #fff1e6 58%)",
      boxShadow: "inset 0 0 0 1.5px #fed7aa",
    };
  }
  if (game.preview.style === "housie") {
    // A strip of ticket: numbers, dabbed ones in maroon, blanks striped.
    if (!tile) return { background: "repeating-linear-gradient(135deg, #f3e3c5 0 4px, #f8ecd6 4px 8px)", boxShadow: "inset 0 0 0 1.5px #9f1239" };
    const dab = tile.startsWith("*");
    return {
      background: dab ? "radial-gradient(circle, #be123c 0 60%, #fff 62%)" : "#fff",
      color: dab ? "#fff" : "#3b0d18",
      boxShadow: "inset 0 0 0 1.5px #9f1239",
      fontSize: "clamp(0.6rem,2.6vw,0.95rem)",
    };
  }
  if (game.preview.style === "script") {
    // Typed words from a gist on script paper; a blank is the redacted title.
    return tile
      ? { background: "#fffdf6", color: "#1b1a17", border: "1px solid #d9d0bb", fontFamily: "var(--font-script), 'Courier New', monospace", fontWeight: 700, fontSize: "clamp(0.5rem,2.2vw,0.8rem)", letterSpacing: "-0.03em" }
      : { background: "#1b1a17", border: "1px solid #1b1a17", boxShadow: "none" };
  }
  if (game.preview.style === "emoji") {
    // Emoji stickers, tilted; an empty string is a face-down sticker.
    return tile
      ? { background: "#fff", border: "1.5px solid #fff", boxShadow: CLAY_NUB, rotate: `${TILT[i % TILT.length] / 2}deg`, fontSize: "clamp(0.85rem,3.6vw,1.25rem)" }
      : {
          background: "repeating-linear-gradient(135deg, #ffcf3f 0 5px, #ffd95f 5px 10px)",
          color: "#6b4a00",
          border: "1.5px solid #fff",
          boxShadow: CLAY_NUB,
          rotate: `${TILT[i % TILT.length] / 2}deg`,
        };
  }
  if (game.preview.style === "ladder") {
    // Rungs climbing left to right; one out of order (taller than the next) is highlighted.
    const tiles = game.preview.tiles;
    const outOfPlace = i < tiles.length - 1 && tile > tiles[i + 1];
    const color = outOfPlace ? game.accent[1] : game.accent[0];
    return {
      background: `linear-gradient(to top, ${color} ${tile}%, var(--tile-hidden) ${tile}%)`,
      borderRadius: "0.35rem",
    };
  }
  if (game.preview.style === "twins") {
    // Indigo card backs; a face-up card shows its pair's colour (twins match).
    if (!tile) {
      return {
        background: "radial-gradient(circle, rgb(255 255 255 / 0.16) 1px, transparent 1.4px) 0 0 / 5px 5px, linear-gradient(155deg, #5560cc, #2f3796)",
        boxShadow: CLAY_NUB,
      };
    }
    return { background: tile.split("|")[1], boxShadow: CLAY_NUB, fontSize: "clamp(0.8rem,3.4vw,1.15rem)" };
  }
  if (game.preview.style === "curtain") {
    // Velvet curtain folds either side of a gold-lit stage.
    if (tile === "c") return { background: "repeating-linear-gradient(90deg, #8f1218 0 5px, #b91c1c 5px 10px)", borderRadius: "0.3rem 0.3rem 0.5rem 0.5rem", boxShadow: CLAY_NUB };
    return { background: "radial-gradient(circle at 50% 30%, #fde7a8, #f5b83d 70%)", borderRadius: "0.3rem", boxShadow: "none", fontSize: "clamp(0.8rem, 3.4vw, 1.15rem)" };
  }
  if (game.preview.style === "picture") {
    // Chunky crayon-coloured cards, one picture each.
    const fills = ["#bfdbfe", "#fde68a", "#bbf7d0", "#fbcfe8", "#ddd6fe"];
    return { background: fills[i % fills.length], borderRadius: "0.45rem", boxShadow: CLAY_NUB, fontSize: "clamp(0.8rem, 3.4vw, 1.15rem)" };
  }
  if (game.preview.style === "swipe") {
    // A turn's results: green "got it" and red "pass" chips.
    const got = tile === "✓";
    return { background: got ? "var(--hit)" : "var(--miss)", color: "#fff", borderRadius: "999px", boxShadow: CLAY_NUB, transform: `translateY(${got ? -2 : 2}px)` };
  }
  if (game.preview.style === "marks") {
    // A marked guess: teal = right spot, pink = wrong spot, slate = not in the word.
    const mark = tile ? tile.split(":")[1] : null;
    if (!mark) return { boxShadow: "inset 0 0 0 1.5px var(--line)", borderRadius: "0.35rem" };
    const fill = { hit: "var(--hit)", near: "var(--near)", miss: "var(--absent)" }[mark];
    return { background: fill, color: mark === "miss" ? "var(--fg-muted)" : "#fff", borderRadius: "0.35rem" };
  }
  if (game.preview.style === "ice") {
    // Letters on frosted ice cubes; an empty slot is the gap between words.
    if (!tile) return { background: "transparent" };
    return {
      color: "var(--foreground)",
      background: "linear-gradient(160deg, rgb(255 255 255 / 0.9), rgb(255 255 255 / 0) 50%), linear-gradient(#e0f4ff, #b9e3f7)",
      border: "1.5px solid var(--edge)",
      boxShadow: CLAY_NUB,
      transform: `rotate(${TILT[i % TILT.length] / 2}deg)`,
    };
  }
  if (game.preview.style === "fill") {
    // Shown letters inked in; blanks are pale boxes, like a half-filled listing.
    return tile
      ? { background: "var(--tile-revealed)", color: "var(--tile-revealed-fg)" }
      : { background: "var(--tile-hidden)", boxShadow: `inset 0 -2.5px 0 ${game.accent[0]}` };
  }
  if (game.preview.style === "chalk") {
    // Chalk letters over blank underlines, like a half-solved hangman word.
    return {
      color: "var(--foreground)",
      borderRadius: 0,
      boxShadow: `inset 0 -2.5px 0 ${tile ? "var(--fg-subtle)" : game.accent[0]}`,
    };
  }
  if (game.preview.style === "jumble") {
    return {
      background: "var(--key-bg)",
      color: "var(--key-fg)",
      border: "1.5px solid var(--edge)",
      boxShadow: CLAY_NUB,
      transform: `rotate(${TILT[i % TILT.length]}deg) translateY(${i % 2 ? 2 : -1}px)`,
    };
  }
  return tile
    ? { background: "var(--tile-revealed)", color: "var(--tile-revealed-fg)", boxShadow: CLAY_NUB }
    : { background: "var(--tile-hidden)", boxShadow: `inset 0 0 0 1.5px var(--line-strong), inset 0 -3px 0 ${game.accent[0]}` };
}

export default function Home() {
  return (
    <div className="stage flex min-h-dvh flex-col" style={{ "--team": "#8b5cf6" }}>
      <main className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 sm:pt-8">
        <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <p className="font-display text-sm font-bold tracking-tight text-muted sm:text-base">GameAdda</p>
            <h1 className="mt-1 font-display text-[clamp(1.85rem,8.4vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">
              One screen. <span className="text-accent-2">Everyone</span> plays.
            </h1>
          </div>
          <p className="hidden max-w-sm text-base text-muted sm:block">
            Party games for the living room. Pass the phone, cast to the TV, or crowd round a laptop.
          </p>
        </header>

        {/* The All / Solo filter lives in GameGrid; the cards are rendered here. */}
        <GameGrid
          items={GAMES.map((game) => ({
            slug: game.slug,
            modes: game.modes,
            card: (
              // Each card wears its game's theme (app/game-themes.css), so the hub previews every look.
              <Link
                href={game.href}
                className={`card hub-card theme-${game.theme} group flex h-full min-w-0 flex-col rounded-[1.75rem] p-3.5 text-foreground transition-transform duration-200 ease-out hover:-translate-y-1 active:scale-[0.97] sm:p-5`}
              >
                <div aria-hidden="true" className="grid w-full max-w-[14rem] grid-cols-7 gap-1 sm:gap-1.5">
                  {game.preview.tiles.map((char, i) => (
                    <span
                      key={i}
                      className="grid aspect-[3/4] min-w-0 place-items-center rounded-md font-display text-[clamp(0.7rem,3vw,1.05rem)] font-bold"
                      style={previewStyle(game, char, i)}
                    >
                      {previewText(game, char)}
                    </span>
                  ))}
                </div>
                <h2 className="mt-3 font-display text-[1.05rem] font-bold leading-tight tracking-tight sm:mt-5 sm:text-2xl">{game.title}</h2>
                <p className="mt-1.5 hidden text-sm text-muted sm:line-clamp-2">{game.tagline}</p>
                <div className="mt-auto flex items-end justify-between gap-2 pt-3 sm:pt-5">
                  <span className="min-w-0 text-xs leading-snug text-subtle sm:text-sm">
                    {game.players}
                    <span className="hidden min-[420px]:inline"> · </span>
                    <br className="min-[420px]:hidden" />
                    {game.duration}
                  </span>
                  <span className="btn btn-primary size-9 shrink-0 rounded-full p-0 sm:size-11" aria-hidden="true">
                    <ArrowRightIcon size={18} />
                  </span>
                </div>
              </Link>
            ),
          }))}
        />

        <p className="mt-6 flex items-center justify-center gap-2 text-sm text-subtle">
          <SparkleIcon size={16} /> More games are on the way
        </p>
      </main>
    </div>
  );
}
