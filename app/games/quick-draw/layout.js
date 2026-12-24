import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("quick-draw");

export default function Layout({ children }) {
  return <GameTheme slug="quick-draw">{children}</GameTheme>;
}
