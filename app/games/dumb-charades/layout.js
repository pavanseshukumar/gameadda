import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("dumb-charades");

export default function Layout({ children }) {
  return <GameTheme slug="dumb-charades">{children}</GameTheme>;
}
