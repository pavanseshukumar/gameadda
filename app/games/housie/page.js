import { HousieGame } from "@/features/housie/HousieGame";

export const metadata = {
  title: "Housie",
  description: "Tambola for the whole family: tickets on everyone's phone, numbers called out loud, every claim checked.",
};

export default function HousiePage() {
  return <HousieGame />;
}
