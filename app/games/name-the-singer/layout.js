import { GameTheme, gameViewport } from "@/components/game/GameTheme";

export const viewport = gameViewport("name-the-singer");

export default function Layout({ children }) {
  return <GameTheme slug="name-the-singer">{children}</GameTheme>;
}
