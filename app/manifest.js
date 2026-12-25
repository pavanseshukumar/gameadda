/** What a phone or laptop needs to install PlayGarage: name, icons, and to open without browser bars. */
export default function manifest() {
  return {
    id: "/",
    name: "PlayGarage",
    short_name: "PlayGarage",
    description: "Party games for one screen. Gather round one device and play together.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    // No `orientation`: Head Rush is played sideways.
    background_color: "#ffd21f",
    theme_color: "#ffd21f",
    categories: ["games", "entertainment"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [{ name: "Game night", url: "/game-night" }],
  };
}
