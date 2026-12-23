import { OddOneOutGame } from "@/features/odd-one-out/OddOneOutGame";

export const metadata = {
  title: "Odd One Out",
  description: "Four Telugu movies: three share a director, a composer or a star. Spot the one that doesn't, then name the link.",
};

export default function OddOneOutPage() {
  return <OddOneOutGame />;
}
