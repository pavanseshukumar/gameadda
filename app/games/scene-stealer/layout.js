import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("scene-stealer");

export default function Layout({ children }) {
  return <GameTheme slug="scene-stealer">{children}</GameTheme>;
}
