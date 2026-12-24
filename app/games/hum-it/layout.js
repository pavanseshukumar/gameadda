import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("hum-it");

export default function Layout({ children }) {
  return <GameTheme slug="hum-it">{children}</GameTheme>;
}
