import { MemeDialogueGame } from "@/features/clue-cards/MemeDialogueGame";

export const metadata = {
  title: "Meme Dialogue",
  description: "Guess the famous Telugu movie dialogue behind the meme, from when people use it.",
};

export default function Page() {
  return <MemeDialogueGame />;
}
