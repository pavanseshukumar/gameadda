import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("pass-the-bomb");

export default function Layout({ children }) {
  return <GameTheme slug="pass-the-bomb">{children}</GameTheme>;
}
