import { Baloo_2, Courier_Prime, Playfair_Display, Bricolage_Grotesque, Geist, Geist_Mono, Oswald, Chakra_Petch, Kalam, Lilita_One, Nunito, Righteous,Space_Grotesk, Fredoka, Space_Mono, Unbounded, Zilla_Slab } from "next/font/google";
import { AppSetup } from "@/components/app/AppSetup";
import { MODE_SCRIPT } from "@/components/app/mode";
import { MOVED_SCRIPT } from "@/components/app/moved";
import { MovedScreen } from "@/components/app/MovedScreen";
import { HUB_TINT } from "@/lib/games/core/tints";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const display = Bricolage_Grotesque({
  variable: "--font-display-face",
  subsets: ["latin"],
});

// Each game's display face (see app/game-themes.css). Not preloaded: a file only
// downloads on the pages whose theme uses it.
const tabletop = Baloo_2({ variable: "--font-tabletop", subsets: ["latin"], preload: false });
const marquee = Oswald({ variable: "--font-marquee", subsets: ["latin"], preload: false });
const thermal = Space_Grotesk({ variable: "--font-thermal", subsets: ["latin"], preload: false });
const dial = Unbounded({ variable: "--font-dial", subsets: ["latin"], preload: false });
const hideout = Chakra_Petch({ variable: "--font-hideout", subsets: ["latin"], weight: ["500", "600", "700"], preload: false });
const chalkboard = Kalam({ variable: "--font-chalkboard", subsets: ["latin"], weight: ["400", "700"], preload: false });
const listings = Zilla_Slab({ variable: "--font-listings", subsets: ["latin"], weight: ["500", "700"], preload: false });
const frost = Fredoka({ variable: "--font-frost", subsets: ["latin"], weight: ["500", "600", "700"], preload: false });
const arcade = Space_Mono({ variable: "--font-arcade", subsets: ["latin"], weight: ["400", "700"], preload: false });
const carnival = Lilita_One({ variable: "--font-carnival", subsets: ["latin"], weight: "400", preload: false });
const playroom = Nunito({ variable: "--font-playroom", subsets: ["latin"], preload: false });
const boxoffice = Righteous({ variable: "--font-boxoffice", subsets: ["latin"], weight: "400", preload: false });
const felt = Playfair_Display({ variable: "--font-felt", subsets: ["latin"], preload: false });
const script = Courier_Prime({ variable: "--font-script", subsets: ["latin"], weight: ["400", "700"], preload: false });
const gameFonts = [tabletop, marquee, thermal, dial, hideout, chalkboard, listings, frost, arcade, carnival, playroom, boxoffice, felt, script];

/**
 * Where this build will live: link previews need full addresses. Netlify gives both; a
 * deploy preview points at itself, so its links can be tried before merging.
 */
const SITE = (process.env.CONTEXT === "production" ? process.env.URL : process.env.DEPLOY_PRIME_URL) ?? process.env.URL ?? "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(SITE),
  openGraph: { siteName: "PlayGarage", type: "website" },
  title: {
    default: "PlayGarage · Party games for one screen",
    template: "%s · PlayGarage",
  },
  description: "Local multiplayer party games. Gather round one device and play together.",
  appleWebApp: { capable: true, title: "PlayGarage", statusBarStyle: "default" },
};

export const viewport = {
  themeColor: HUB_TINT.light,
  // Lets pages draw under the notch / home bar; GameShell pads with env(safe-area-inset-*).
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      // The scripts below add data-mode and data-moved before React starts.
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} ${gameFonts.map((font) => font.variable).join(" ")} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: MOVED_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <AppSetup />
        <MovedScreen />
      </body>
    </html>
  );
}
