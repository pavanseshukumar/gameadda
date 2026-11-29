import { SongStoryGame } from "@/features/clue-cards/SongStoryGame";

export const metadata = {
  title: "Song Story",
  description: "A Telugu film song described in English. Name it in as few clues as you can.",
};

export default function Page() {
  return <SongStoryGame />;
}
