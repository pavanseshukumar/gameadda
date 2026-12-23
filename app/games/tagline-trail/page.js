import { TaglineTrailGame } from "@/features/tagline-trail/TaglineTrailGame";

export const metadata = {
  title: "Tagline Trail",
  description: "Name the Telugu film from the line on its poster, with clues one at a time, or play quick-fire with four films to choose from.",
};

export default function TaglineTrailPage() {
  return <TaglineTrailGame />;
}
