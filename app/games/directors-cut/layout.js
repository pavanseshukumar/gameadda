import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("directors-cut");

export default function Layout({ children }) {
  return <GameTheme slug="directors-cut">{children}</GameTheme>;
}
