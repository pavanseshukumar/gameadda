import { PageTheme } from "@/components/game/PageTheme";

export const viewport = { themeColor: "#ece6ff" };

export default function Layout({ children }) {
  return (
    <div className="game-theme hue-violet pop-mango flex min-h-dvh flex-1 flex-col">
      <PageTheme name="game-night" hue="violet" />
      {children}
    </div>
  );
}
