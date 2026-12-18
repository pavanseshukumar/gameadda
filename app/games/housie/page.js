import { HousieGame } from "@/features/housie/HousieGame";

export const metadata = {
  title: "Housie",
  description: "Tambola for the whole family: numbers called out loud, a board of everything called, and a prize sheet of who won what.",
};

export default function HousiePage() {
  return <HousieGame />;
}
