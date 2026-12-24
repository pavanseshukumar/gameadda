import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("star-trio");

export default function Layout({ children }) {
  return <GameTheme slug="star-trio">{children}</GameTheme>;
}
