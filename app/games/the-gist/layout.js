import { PageTheme } from "@/components/game/PageTheme";

export const viewport = {
  themeColor: "#f1ece0",
};

/** Wraps every screen of the game in its theme (tokens live in app/game-themes.css). */
export default function Layout({ children }) {
  return (
    <div className="game-theme theme-script flex min-h-dvh flex-1 flex-col">
      <PageTheme name="script" />
      {children}
    </div>
  );
}
