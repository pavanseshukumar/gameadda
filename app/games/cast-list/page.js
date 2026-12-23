import { CastListGame } from "@/features/cast-list/CastListGame";

export const metadata = {
  title: "Cast List",
  description: "Character names from a Telugu movie, read out one by one. Name the film with as few as you can.",
};

export default function CastListPage() {
  return <CastListGame />;
}
