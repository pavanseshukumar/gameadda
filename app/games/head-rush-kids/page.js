import { HeadRushGame } from "@/features/head-rush/HeadRushGame";

export const metadata = {
  title: "Head Rush Kids",
  description: "Head Rush for ages 5–7: phone on your head, friends acting it out. Every card has a picture, so little ones who can’t read yet can play.",
};

export default function HeadRushKidsPage() {
  return <HeadRushGame kids />;
}
