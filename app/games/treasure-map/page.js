import { TreasureMapGame } from "@/features/treasure-map/TreasureMapGame";

export const metadata = {
  title: "Treasure Map",
  description: "Hide the phone, then hunt for it by ear. It chirps every few seconds, loud or quiet at random. Find it fast for the most points.",
};

export default function TreasureMapPage() {
  return <TreasureMapGame />;
}
