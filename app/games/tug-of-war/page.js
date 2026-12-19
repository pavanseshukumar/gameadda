import { TugOfWarGame } from "@/features/tug-of-war/TugOfWarGame";

export const metadata = {
  title: "Tug of War",
  description: "Two sides, one phone: tap like mad to drag the rope over your line. Best of 3, 5 or 7.",
};

export default function Page() {
  return <TugOfWarGame />;
}
