import { StarCastGame } from "@/features/star-cast/StarCastGame";

export const metadata = {
  title: "Star Trio",
  description: "Three stars from one Telugu movie. Name the film.",
};

export default function Page() {
  return <StarCastGame mode="trio" />;
}
