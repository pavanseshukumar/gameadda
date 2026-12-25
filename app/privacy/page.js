import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/info/InfoPage";

export const metadata = {
  title: "Privacy policy",
  description: "What PlayGarage keeps on your device, which other services it uses, and what happens when you send a message.",
};

/*
 * Keep this true. Change it before adding analytics, ads, accounts, a new outside service
 * (anything fetched from another host) or a new field on the contact form. Bringing back the
 * song-clip games means adding Apple here: their clips and cover art load from its servers.
 */
export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy policy" intro="You can play every game without giving us your name, email address or any other personal details.">
      <InfoSection title="In short">
        <p>Last updated: 25 December 2026. This policy covers playgarage.in.</p>
        <ul>
          <li>There are no accounts, no ads and no analytics or tracking on PlayGarage, and we don’t set any cookies.</li>
          <li>Names, scores and settings stay on your own device.</li>
          <li>We only receive personal details if you choose to send them through the contact form.</li>
        </ul>
      </InfoSection>

      <InfoSection title="What is kept on your device">
        <p>The games save some things in your browser’s storage so that they work properly:</p>
        <ul>
          <li>the team and player names you type;</li>
          <li>scores, your best results, game settings and any game you haven’t finished;</li>
          <li>which films, songs and words you have already played, so they don’t repeat;</li>
          <li>whether you chose light or dark mode;</li>
          <li>a copy of the site, so that you can play without internet.</li>
        </ul>
        <p>None of this is sent to us. To remove it, clear the site data for playgarage.in in your browser’s settings. That also deletes your saved scores.</p>
      </InfoSection>

      <InfoSection title="Motion, vibration and sound">
        <p>
          Steady Hands uses your phone’s tilt sensor to move the marble, and your phone may ask you to allow it. The readings are used on your device while you play, and are not
          saved or sent anywhere. We never use your camera, microphone or location.
        </p>
        <p>Housie can read numbers out loud using the voice built into your browser or device. Some browsers create that voice online, under their own privacy policy.</p>
      </InfoSection>

      <InfoSection title="Other services the site uses">
        <p>When your browser loads something from another company, that company receives your IP address and basic details about your browser. This happens with:</p>
        <ul>
          <li>
            <strong>Netlify</strong>, which hosts this website and handles the contact form. It may keep technical logs of visits to run the service and keep it secure.{" "}
            <a href="https://www.netlify.com/privacy/" target="_blank" rel="noreferrer">Netlify’s privacy policy</a>
          </li>
          <li>
            <strong>TMDB</strong> (The Movie Database), which supplies posters and film stills in Poster Puzzle and Scene Stealer.{" "}
            <a href="https://www.themoviedb.org/privacy-policy" target="_blank" rel="noreferrer">TMDB’s privacy policy</a>
          </li>
        </ul>
        <p>Some pages link to other websites. Their own policies apply once you follow a link.</p>
      </InfoSection>

      <InfoSection title="If you contact us">
        <p>
          The <Link href="/contact">contact form</Link> sends us your message, and your name and email address if you add them. Netlify stores the message for us and may record the IP
          address and browser it came from, which helps to stop spam. We use what you send only to read your message, reply to it and deal with what you asked. We don’t sell it or
          use it for marketing.
        </p>
        <p>You can ask us to show you, correct or delete a message you have sent. Use the same form and choose “Privacy”.</p>
      </InfoSection>

      <InfoSection title="Children">
        <p>
          Some games are made for children to play with an adult. They don’t ask for personal details, and any names typed in stay on the device. The contact form is for adults. If a
          child has sent us personal details, please tell us and we will delete them.
        </p>
      </InfoSection>

      <InfoSection title="Changes to this policy">
        <p>If the site starts to work differently, for example by adding ads or visitor statistics, we will update this page and the date at the top of it first.</p>
      </InfoSection>
    </InfoPage>
  );
}
