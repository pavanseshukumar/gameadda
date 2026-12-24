import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("pixel-poster");

export default function Layout({ children }) {
  return <GameTheme slug="pixel-poster">{children}</GameTheme>;
}
