import { StarCastGame } from "@/features/star-cast/StarCastGame";

export const metadata = {
  title: "Director's Cut",
  description: "A star and the director. Wrong guesses get a Hot & Cold temperature.",
};

export default function Page() {
  return <StarCastGame mode="duo" />;
}
