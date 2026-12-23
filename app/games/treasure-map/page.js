import { TreasureMapGame } from "@/features/treasure-map/TreasureMapGame";

export const metadata = {
  title: "Treasure Map",
  description: "Hide the phone, tap Start, and hunt for it by ear. It chirps on a beat you choose. Find it fast for the most points.",
};

export default function TreasureMapPage() {
  return <TreasureMapGame />;
}
