import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("head-rush");

export default function Layout({ children }) {
  return <GameTheme slug="head-rush">{children}</GameTheme>;
}
