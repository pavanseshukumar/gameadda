import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/info/InfoPage";
import { CREDIT } from "@/lib/games/cricket/players";

export const metadata = {
  title: "Copyright and credits",
  description: "Where the film data, posters, song names and cricket numbers on PlayGarage come from, and how to ask us to remove something.",
};

export default function CopyrightPage() {
  return (
    <InfoPage title="Copyright and credits" intro="Where the things you see in the games come from, and what to do if something here is yours.">
      <InfoSection title="Ours">
        <p>The PlayGarage name, logo and game drawings, and the instructions and other text we have written, belong to PlayGarage.</p>
      </InfoSection>

      <InfoSection title="Films, posters and stills">
        <p>
          Film titles, plots, taglines, cast lists, posters and stills come from <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">TMDB</a>. This product uses the
          TMDB API but is not endorsed or certified by TMDB. Posters and stills belong to the film’s producers, distributors or other rights holders. We don’t claim to own them.
        </p>
      </InfoSection>

      <InfoSection title="Songs">
        <p>
          Hum It shows the names of film songs, which come from the iTunes Store’s listings. PlayGarage doesn’t play any recordings. The songs belong to their composers, writers,
          performers and music labels.
        </p>
      </InfoSection>

      <InfoSection title="Cricket numbers">
        <p>
          {CREDIT} The data is available from <a href="https://cricsheet.org/" target="_blank" rel="noreferrer">Cricsheet</a> under the{" "}
          <a href="https://opendatacommons.org/licenses/by/1-0/" target="_blank" rel="noreferrer">Open Data Commons Attribution License</a>. PlayGarage is not connected to the IPL, the
          BCCI or any team.
        </p>
      </InfoSection>

      <InfoSection title="Names and trademarks">
        <p>
          Film, song, team, company and product names belong to their owners. We use them to say what a question or a game is about. It doesn’t mean that those owners support or
          approve of PlayGarage.
        </p>
      </InfoSection>

      <InfoSection title="Ask us to remove something">
        <p>
          If you own something shown on PlayGarage, or act for the owner, and you don’t want it here, please <Link href="/contact">contact us</Link> and choose “Copyright”. Tell us:
        </p>
        <ul>
          <li>what the work is, and that you own it or act for the owner;</li>
          <li>which game or page it appears in;</li>
          <li>an email address where we can reach you.</li>
        </ul>
        <p>We will look into it and remove anything we shouldn’t be using.</p>
      </InfoSection>
    </InfoPage>
  );
}
