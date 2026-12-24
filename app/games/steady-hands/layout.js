import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("steady-hands");

export default function Layout({ children }) {
  return <GameTheme slug="steady-hands">{children}</GameTheme>;
}
