import { PageTheme } from "@/components/game/PageTheme";
import { PAGE_TINTS } from "@/lib/games/core/tints";

export const viewport = { themeColor: PAGE_TINTS.violet.light };

export default function Layout({ children }) {
  return (
    <div className="game-theme hue-violet pop-mango flex min-h-dvh flex-1 flex-col">
      <PageTheme name="game-night" hue="violet" />
      {children}
    </div>
  );
}
