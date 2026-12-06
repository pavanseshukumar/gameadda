import { StarCastGame } from "@/features/star-cast/StarCastGame";

export const metadata = {
  title: "Star Trio",
  description: "Two stars from one Telugu movie. Name the film, or call in a third.",
};

export default function Page() {
  return <StarCastGame mode="trio" />;
}
