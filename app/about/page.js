import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/info/InfoPage";
import { GAMES } from "@/lib/games/registry";

export const metadata = {
  title: "About",
  description: "PlayGarage is a free collection of party games for friends and families, played together on one phone, laptop or TV.",
};

const named = (slug) => {
  const game = GAMES.find((g) => g.slug === slug);
  return game ? <Link href={`/how-to-play/${slug}`}>{game.title}</Link> : null;
};

export default function AboutPage() {
  return (
    <InfoPage title="About PlayGarage" intro={`${GAMES.length} party games for people in the same room, played on one screen.`}>
      <InfoSection title="What it is">
        <p>
          PlayGarage is a free website of party games. Everyone plays together on one device: pass a phone round, crowd round a laptop, or put it on the TV. There is nothing to
          download and no account to make. Open a game, add your teams and start.
        </p>
        <p>The screen deals the cards, keeps the time and adds up the score, so nobody has to sit out and be the host.</p>
      </InfoSection>

      <InfoSection title="Who it is for">
        <ul>
          <li>Friends and families who are together in one place and want something to do for ten minutes or a whole evening.</li>
          <li>Telugu movie fans. More than half of the games are about Telugu films from 2000 on, their stars and their songs.</li>
          <li>Cricket fans, with three games built on real IPL career numbers.</li>
          <li>Children, with {named("head-rush-kids")} for ages 5 to 7 and family games such as {named("twin-hunt")} and {named("housie")}.</li>
          <li>Anyone on their own, too. Many of the games have a solo mode.</li>
        </ul>
      </InfoSection>

      <InfoSection title="Where to start">
        <p>
          For a big, noisy group, try {named("dumb-charades")}, {named("imposter")} or {named("pass-the-bomb")}. For a movie quiz, try {named("jumble-rumble")} or {named("the-gist")}.
          If you want a proper contest, <Link href="/game-night">Game Night</Link> lines up three to five movie games and keeps one score across all of them.
        </p>
        <p>
          Every game has a <Link href="/how-to-play">written guide</Link> with its rules, scoring and some tips.
        </p>
      </InfoSection>

      <InfoSection title="Playing without internet">
        <p>
          After your first visit, PlayGarage saves most of the games on your device, so they work on a train or at a house with bad signal. Games that need posters
          or film stills still need a connection, and are marked when you are offline.
        </p>
      </InfoSection>

      <InfoSection title="Who makes it">
        <p>
          PlayGarage is a small independent project. It is not connected to any film studio, music label, cricket board or team. If you find a mistake or have an idea for a game,
          please <Link href="/contact">get in touch</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
