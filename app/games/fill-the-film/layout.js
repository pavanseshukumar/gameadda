import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("fill-the-film");

export default function Layout({ children }) {
  return <GameTheme slug="fill-the-film">{children}</GameTheme>;
}
