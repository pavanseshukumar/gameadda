import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("twin-hunt");

export default function Layout({ children }) {
  return <GameTheme slug="twin-hunt">{children}</GameTheme>;
}
