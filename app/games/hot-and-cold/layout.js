import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("hot-and-cold");

export default function Layout({ children }) {
  return <GameTheme slug="hot-and-cold">{children}</GameTheme>;
}
