import { Figtree } from "next/font/google";
import { gameViewport } from "@/components/game/GameTheme";
import { PageTheme } from "@/components/game/PageTheme";

const sans = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  title: {
    default: "Pictionary Party",
    template: "%s · Pictionary Party",
  },
  description: "The board, dice, cards, timer and scorekeeper for your in-person drawing game night.",
};

export const viewport = {
  ...gameViewport("pictionary"),
  viewportFit: "cover",
};

/** Pictionary Party has its own components, in its hub card's sky blue; styles live in features/pictionary/pictionary.css. */
export default function PictionaryLayout({ children }) {
  return (
    <div className={`pictionary hue-sky ${sans.variable} flex min-h-dvh flex-1 flex-col`}>
      <PageTheme name="pictionary" hue="sky" />
      {children}
    </div>
  );
}
