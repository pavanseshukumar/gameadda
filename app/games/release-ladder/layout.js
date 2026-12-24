import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("release-ladder");

export default function Layout({ children }) {
  return <GameTheme slug="release-ladder">{children}</GameTheme>;
}
