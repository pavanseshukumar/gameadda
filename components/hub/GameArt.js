/**
 * One flat drawing per game for its hub card. All share a 120 × 90 canvas and the same
 * few colours, so they read as pieces from one box. Purely decorative (aria-hidden).
 */

const INK = "#17132e";
const WHITE = "#ffffff";
const SUN = "#ffc82e";
const RED = "#ff5a3c";
const BLUE = "#2f6bff";
const GREEN = "#19b47a";
const PINK = "#ff8fc0";
const LILAC = "#c9b6ff";
const SKY = "#8bd7ff";

const FONT = { fontFamily: "var(--font-display-face), system-ui, sans-serif", fontWeight: 800 };

function Text({ x, y, size = 20, fill = INK, children }) {
  return (
    <text x={x} y={y} fontSize={size} fill={fill} textAnchor="middle" dominantBaseline="central" style={FONT}>
      {children}
    </text>
  );
}

/** A rounded piece with a letter or number on it, tilted about its centre. */
function Tile({ x, y, w = 28, h = 34, tilt = 0, fill = WHITE, ink = INK, size = 20, r = 5, children }) {
  return (
    <g transform={`rotate(${tilt} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} />
      {children != null ? (
        <Text x={x + w / 2} y={y + h / 2 + 1} size={size} fill={ink}>
          {children}
        </Text>
      ) : null}
    </g>
  );
}

function Star({ x, y, r = 14, fill = SUN }) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const radius = i % 2 ? r * 0.48 : r;
    return `${(x + radius * Math.cos(angle)).toFixed(1)},${(y + radius * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
  return <polygon points={points} fill={fill} stroke={fill} strokeWidth="3" strokeLinejoin="round" />;
}

/** Head and shoulders, standing on `y`. */
function Person({ x, y, fill = WHITE, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <circle cy="-34" r="11" />
      <path d="M-18 0v-4a18 18 0 0 1 36 0v4z" />
    </g>
  );
}

function Note({ x, y, fill = INK, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <ellipse cx="0" cy="0" rx="8" ry="6.5" transform="rotate(-18)" />
      <path d="M4-2V-34l18 5v9L9-24V-1z" />
    </g>
  );
}

/** A cricket shirt, 52 × 56, from its top left corner. */
function Jersey({ x, y, fill }) {
  return <path transform={`translate(${x} ${y})`} d="M17 0q9 8 18 0l17 9-6 17-8-3v29a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V23l-8 3L0 9z" fill={fill} />;
}

const stroke = (color, width = 4) => ({ fill: "none", stroke: color, strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round" });

const ART = {
  "jumble-rumble": (
    <>
      <Tile x={8} y={34} tilt={-12}>A</Tile>
      <Tile x={34} y={18} tilt={8} fill={RED} ink={WHITE}>M</Tile>
      <Tile x={60} y={36} tilt={-5}>U</Tile>
      <Tile x={86} y={20} tilt={13} fill={INK} ink={WHITE}>J</Tile>
    </>
  ),
  "pixel-poster": (
    <>
      <rect x="28" y="6" width="64" height="80" rx="5" fill={WHITE} />
      {[SUN, RED, PINK, INK, PINK, SUN, INK, RED, SKY, INK, RED, SUN].map((fill, i) => (
        <rect key={i} x={33 + (i % 3) * 18} y={11 + Math.floor(i / 3) * 17.5} width="18" height="17.5" fill={fill} />
      ))}
    </>
  ),
  "fill-the-film": (
    <>
      <Tile x={6} y={8} w={25} h={33}>E</Tile>
      <Tile x={35} y={8} w={25} h={33} fill={INK} />
      <Tile x={64} y={8} w={25} h={33}>G</Tile>
      <Tile x={35} y={47} w={25} h={33} fill={INK} />
      <Tile x={64} y={47} w={25} h={33}>A</Tile>
      <g transform="rotate(35 100 50)">
        <rect x="94" y="24" width="12" height="38" fill={SUN} />
        <path d="M94 62h12l-6 13z" fill={WHITE} />
        <rect x="94" y="16" width="12" height="9" rx="3" fill={INK} />
      </g>
    </>
  ),
  "scene-stealer": (
    <>
      <rect x="10" y="12" width="78" height="60" rx="5" fill={SUN} />
      <circle cx="58" cy="36" r="13" fill={RED} />
      <path d="M10 60l22-22 18 18 12-10 26 22v-1a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5z" fill={INK} />
      <circle cx="82" cy="50" r="19" fill={SKY} stroke={WHITE} strokeWidth="6" />
      <path d="M97 65l13 14" {...stroke(WHITE, 8)} />
    </>
  ),
  "the-gist": (
    <>
      <path d="M26 6h52l18 18v60H26z" fill={WHITE} />
      <path d="M78 6v18h18z" fill={INK} />
      <path d="M36 34h34M36 60h50M36 73h30" {...stroke(LILAC, 6)} />
      <path d="M36 47h20M66 47h20" {...stroke(INK, 8)} />
      <path d="M36 21h22" {...stroke(RED, 6)} />
    </>
  ),
  "tagline-trail": (
    <>
      <path d="M12 12h96a6 6 0 0 1 6 6v40a6 6 0 0 1-6 6H52L34 82V64H12a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z" fill={INK} />
      <Text x={33} y={40} size={50} fill={SUN}>“</Text>
      <path d="M54 30h46M54 45h30" {...stroke(WHITE, 7)} />
    </>
  ),
  "lost-in-translation": (
    <>
      <path d="M10 8h54a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H32L20 60V48H10a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z" fill={WHITE} />
      <Text x={37} y={29} size={24}>Aa</Text>
      <path d="M56 34h54a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6h-4v12L92 74H56a6 6 0 0 1-6-6V40a6 6 0 0 1 6-6z" fill={SUN} />
      <Text x={83} y={55} size={24}>అ</Text>
    </>
  ),
  "hot-and-cold": (
    <>
      <rect x="47" y="4" width="26" height="62" rx="13" fill={WHITE} />
      <circle cx="60" cy="68" r="19" fill={WHITE} />
      <circle cx="60" cy="68" r="12" fill={RED} />
      <path d="M60 66V28" {...stroke(RED, 10)} />
      <path d="M84 18h14M84 32h9M84 46h14" {...stroke(INK, 5)} />
      <path d="M20 24v28M8 31l24 14M32 31L8 45" {...stroke(BLUE, 5)} />
    </>
  ),
  "star-trio": (
    <>
      <Star x={27} y={54} r={21} />
      <Star x={93} y={54} r={21} fill={PINK} />
      <Star x={60} y={34} r={26} fill={WHITE} />
      <Text x={60} y={36} size={22}>?</Text>
    </>
  ),
  "cast-list": (
    <>
      <rect x="28" y="12" width="64" height="74" rx="6" fill={WHITE} />
      <rect x="46" y="4" width="28" height="15" rx="5" fill={INK} />
      {[RED, BLUE, GREEN].map((fill, i) => (
        <g key={fill}>
          <circle cx="42" cy={34 + i * 18} r="6" fill={fill} />
          <path d={`M55 ${34 + i * 18}h${[26, 18, 23][i]}`} {...stroke(INK, 5)} />
        </g>
      ))}
    </>
  ),
  "directors-cut": (
    <>
      <rect x="18" y="38" width="84" height="46" rx="6" fill={INK} />
      <path d="M34 55h30M34 69h48" {...stroke(WHITE, 5)} />
      <g transform="rotate(-13 20 34)">
        <rect x="18" y="18" width="84" height="17" rx="4" fill={INK} />
        {[30, 54, 78].map((x) => (
          <path key={x} d={`M${x} 18h12l-9 17h-12z`} fill={WHITE} />
        ))}
      </g>
    </>
  ),
  "missing-link": (
    <>
      <path d="M26 24L60 68 94 24" {...stroke(WHITE, 5)} strokeDasharray="1 10" />
      <circle cx="26" cy="24" r="17" fill={INK} />
      <circle cx="94" cy="24" r="17" fill={INK} />
      <circle cx="60" cy="66" r="21" fill={WHITE} />
      <path d="M20 16v16l14-8zM88 16v16l14-8z" fill={SUN} />
      <Text x={60} y={68} size={26}>?</Text>
    </>
  ),
  "odd-one-out": (
    <>
      {[[14, 6, 0], [64, 6, 0], [14, 48, 0]].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="42" height="36" rx="6" fill={WHITE} />
      ))}
      <circle cx="35" cy="24" r="10" fill={GREEN} />
      <circle cx="85" cy="24" r="10" fill={GREEN} />
      <circle cx="35" cy="66" r="10" fill={GREEN} />
      <g transform="rotate(12 86 66)">
        <rect x="64" y="48" width="42" height="36" rx="6" fill={SUN} />
        <path d="M85 55l12 21H73z" fill={RED} />
      </g>
    </>
  ),
  "release-ladder": (
    <>
      {[["99", 6, 60, SUN], ["08", 34, 42, PINK], ["17", 62, 24, SKY], ["24", 90, 6, WHITE]].map(([year, x, y, fill]) => (
        <g key={year}>
          <path d={`M${x} ${y + 5}a5 5 0 0 1 5-5h16a5 5 0 0 1 5 5v${80 - y}h-26z`} fill={fill} />
          <Text x={x + 13} y={y + 13} size={14}>{year}</Text>
        </g>
      ))}
    </>
  ),
  "tune-in": (
    <>
      <path d="M22 26L80 5" {...stroke(WHITE, 4)} />
      <rect x="10" y="24" width="100" height="60" rx="9" fill={WHITE} />
      <circle cx="37" cy="54" r="19" fill={INK} />
      <circle cx="37" cy="54" r="8" fill={SUN} />
      <rect x="64" y="35" width="38" height="15" rx="3" fill={SKY} />
      <path d="M90 35v15" stroke={RED} strokeWidth="4" />
      <circle cx="72" cy="67" r="7" fill={RED} />
      <circle cx="94" cy="67" r="7" fill={INK} />
    </>
  ),
  "music-director": (
    <>
      <path d="M8 70h104M8 58h104M8 46h104" {...stroke(WHITE, 3)} />
      <Note x={26} y={66} />
      <Note x={62} y={55} fill={RED} />
      <path d="M84 78l24-60" {...stroke(INK, 5)} />
      <circle cx="84" cy="78" r="7" fill={INK} />
    </>
  ),
  "name-the-singer": (
    <>
      <g transform="rotate(35 60 45)">
        <path d="M51 38h18l-4 44H55z" fill={INK} />
        <circle cx="60" cy="24" r="20" fill={WHITE} />
        <path d="M41 30h38" stroke={RED} strokeWidth="7" />
        <path d="M50 15h20M47 22h26" {...stroke(LILAC, 3)} />
      </g>
      <Note x={18} y={36} s={0.8} fill={RED} />
    </>
  ),
  "hum-it": (
    <>
      <circle cx="42" cy="48" r="34" fill={WHITE} />
      <path d="M26 40q5-6 10 0M48 40q5-6 10 0" {...stroke(INK, 4)} />
      <path d="M32 61q5-5 10 0t10 0" {...stroke(RED, 5)} />
      <Note x={86} y={42} fill={INK} />
      <Note x={96} y={76} s={0.7} fill={BLUE} />
    </>
  ),
  "dumb-charades": (
    <>
      <circle cx="60" cy="50" r="33" fill={SUN} />
      <Person x={60} y={83} fill={INK} s={0.95} />
      <path d="M46 64L30 40M74 64l16-24" {...stroke(INK, 8)} />
      <path d="M8 4h26c0 34-8 60-26 72zM112 4H86c0 34 8 60 26 72z" fill={WHITE} />
      <rect x="4" y="2" width="112" height="10" rx="4" fill={INK} />
    </>
  ),
  "doodle-derby": (
    <>
      <rect x="8" y="10" width="82" height="70" rx="6" fill={WHITE} />
      <circle cx="34" cy="34" r="10" fill={SUN} />
      <path d="M18 68q12-26 24-8t22-6 16-6" {...stroke(RED, 6)} />
      <g transform="rotate(38 96 44)">
        <rect x="89" y="8" width="14" height="48" fill={INK} />
        <path d="M89 56h14l-7 15z" fill={SUN} />
      </g>
    </>
  ),
  "head-rush": (
    <>
      <path d="M24 90v-28a36 36 0 0 1 72 0v28z" fill={SUN} />
      <path d="M44 74h.1M76 74h.1" {...stroke(INK, 9)} />
      <rect x="22" y="16" width="76" height="40" rx="7" fill={INK} />
      <rect x="28" y="21" width="64" height="30" rx="3" fill={WHITE} />
      <Text x={60} y={37} size={22}>???</Text>
    </>
  ),
  "head-rush-kids": (
    <>
      <circle cx="22" cy="42" r="19" fill={WHITE} />
      <circle cx="98" cy="42" r="19" fill={WHITE} />
      <circle cx="22" cy="42" r="10" fill={PINK} />
      <circle cx="98" cy="42" r="10" fill={PINK} />
      <circle cx="60" cy="46" r="31" fill={WHITE} />
      <path d="M48 40h.1M72 40h.1" {...stroke(INK, 8)} />
      <path d="M60 54v18q0 12 12 9" {...stroke(BLUE, 11)} />
    </>
  ),
  imposter: (
    <>
      <Person x={24} y={82} s={1.05} />
      <Person x={96} y={82} s={1.05} />
      <Person x={60} y={86} s={1.4} fill={INK} />
      <rect x="45" y="32" width="30" height="12" rx="6" fill={RED} />
    </>
  ),
  "pass-the-bomb": (
    <>
      <circle cx="52" cy="54" r="32" fill={INK} />
      <rect x="62" y="16" width="20" height="16" rx="3" transform="rotate(35 72 24)" fill={INK} />
      <path d="M78 18q10-14 20 0" {...stroke(WHITE, 5)} />
      <Star x={100} y={24} r={13} />
      <path d="M32 50q3-14 15-16" {...stroke(WHITE, 6)} />
    </>
  ),
  "quick-draw": (
    <>
      <circle cx="60" cy="45" r="38" fill={INK} />
      <circle cx="60" cy="45" r="28" fill={GREEN} />
      <Text x={60} y={47} size={26} fill={WHITE}>GO</Text>
      <path d="M6 20l10 6M4 45h11M6 70l10-6M114 20l-10 6M116 45h-11M114 70l-10-6" {...stroke(INK, 5)} />
    </>
  ),
  "steady-hands": (
    <>
      <circle cx="60" cy="45" r="39" fill={WHITE} />
      <circle cx="60" cy="45" r="26" fill={INK} />
      <circle cx="67" cy="40" r="13" fill={BLUE} />
      <circle cx="63" cy="35" r="4" fill={WHITE} />
    </>
  ),
  "stop-at-ten": (
    <>
      <rect x="51" y="2" width="18" height="12" rx="3" fill={WHITE} />
      <path d="M90 16l8 8" {...stroke(WHITE, 8)} />
      <circle cx="60" cy="50" r="36" fill={WHITE} />
      <circle cx="60" cy="50" r="27" fill={SUN} />
      <Text x={60} y={52} size={29}>10</Text>
    </>
  ),
  "treasure-map": (
    <>
      <path d="M8 18l34-10 36 10 34-10v64L78 82 42 72 8 82z" fill={WHITE} />
      <path d="M42 8v64M78 18v64" stroke={LILAC} strokeWidth="3" />
      <path d="M20 64q10-28 28-18t24-8" {...stroke(INK, 5)} strokeDasharray="1 10" />
      <path d="M85 26l15 15M100 26L85 41" {...stroke(RED, 7)} />
    </>
  ),
  "hi-lo": (
    <>
      <Tile x={26} y={14} w={42} h={60} tilt={-11} size={28} r={6}>7</Tile>
      <Tile x={56} y={14} w={42} h={60} tilt={9} size={28} r={6} fill={INK} ink={SUN}>?</Tile>
      <path d="M10 36V14M3 21l7-7 7 7" {...stroke(WHITE, 5)} />
      <path d="M111 54v22M104 69l7 7 7-7" {...stroke(WHITE, 5)} />
    </>
  ),
  housie: (
    <>
      <rect x="6" y="20" width="84" height="56" rx="6" fill={WHITE} />
      {["7", "41", null, null, "22", "68"].map((n, i) => (
        <g key={i}>
          <rect x={11 + (i % 3) * 25.5} y={25 + Math.floor(i / 3) * 24} width="23" height="21" rx="3" fill={n ? SUN : LILAC} />
          {n ? <Text x={22.5 + (i % 3) * 25.5} y={36.5 + Math.floor(i / 3) * 24} size={14}>{n}</Text> : null}
        </g>
      ))}
      <circle cx="94" cy="26" r="21" fill={INK} />
      <Text x={94} y={28} size={20} fill={WHITE}>90</Text>
    </>
  ),
  "twin-hunt": (
    <>
      <Tile x={8} y={12} w={46} h={62} tilt={-7} r={7} />
      <Tile x={66} y={12} w={46} h={62} tilt={7} r={7} />
      <g transform="rotate(-7 31 43)"><Star x={31} y={43} r={16} fill={RED} /></g>
      <g transform="rotate(7 89 43)"><Star x={89} y={43} r={16} fill={RED} /></g>
    </>
  ),
  "frozen-brains": (
    <>
      <path d="M26 26L60 8l34 18v38L60 84 26 64z" fill={WHITE} />
      <path d="M26 26l34 18v40L26 64z" fill={BLUE} />
      <path d="M94 26L60 44v40l34-20z" fill={INK} />
      <path d="M50 27h20" {...stroke(SKY, 6)} />
    </>
  ),
  scorecard: (
    <>
      <rect x="8" y="10" width="104" height="58" rx="6" fill={INK} />
      <path d="M28 68v18M92 68v18" {...stroke(INK, 7)} />
      <Text x={60} y={32} size={27} fill={SUN}>183</Text>
      <path d="M24 54h26M62 54h14M88 54h8" {...stroke(WHITE, 6)} />
    </>
  ),
  "stat-duel": (
    <>
      <g transform="rotate(38 60 45)">
        <rect x="52" y="22" width="17" height="62" rx="6" fill={SUN} />
        <rect x="56.5" y="-2" width="8" height="26" rx="3" fill={WHITE} />
      </g>
      <g transform="rotate(-38 60 45)">
        <rect x="52" y="22" width="17" height="62" rx="6" fill={WHITE} />
        <rect x="56.5" y="-2" width="8" height="26" rx="3" fill={SUN} />
      </g>
      <circle cx="60" cy="16" r="12" fill={RED} />
      <path d="M53 10q8 6 5 17" {...stroke(WHITE, 2.5)} />
    </>
  ),
  "jersey-journey": (
    <>
      <path d="M30 24Q60 -8 90 22" {...stroke(INK, 4)} strokeDasharray="1 9" />
      <Jersey x={4} y={26} fill={SUN} />
      <Jersey x={62} y={26} fill={INK} />
      <Text x={30} y={59} size={22}>7</Text>
      <Text x={88} y={59} size={24} fill={WHITE}>?</Text>
    </>
  ),
};

/** @param {{ slug: string, className?: string }} props */
export function GameArt({ slug, className }) {
  return (
    <svg viewBox="0 0 120 90" overflow="visible" className={className} aria-hidden="true" focusable="false">
      {ART[slug]}
    </svg>
  );
}
