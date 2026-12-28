import { TournamentHub } from '@/components/tournament-template/TournamentHub';
import { CANDIDATES_2026_CONFIG } from '@/config/tournaments/candidates2026';
import SeoHead from '@/components/SeoHead';
import { QuickAnswer } from '@/components/QuickAnswer';

export default function Candidates2026Hub() {
  return (
    <>
      <SeoHead routeKey="candidates-2026">
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SportsEvent",
          "name": "FIDE Candidates Tournament 2026",
          "description": "Eight elite grandmasters competed in Paphos for the right to challenge World Champion Gukesh; Javokhir Sindarov won with a record 10/14.",
          "startDate": "2026-03-29",
          "endDate": "2026-04-16",
          "eventStatus": "https://schema.org/EventScheduled",
          "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
          "location": { "@type": "Place", "name": "Cap St George's Hotel & Resort", "address": { "@type": "PostalAddress", "addressLocality": "Paphos", "addressCountry": "CY" } },
          "organizer": { "@type": "Organization", "name": "FIDE", "url": "https://www.fide.com" },
          "performer": [
            { "@type": "Person", "name": "Fabiano Caruana" },
            { "@type": "Person", "name": "Hikaru Nakamura" },
            { "@type": "Person", "name": "Praggnanandhaa Rameshbabu" },
            { "@type": "Person", "name": "Wei Yi" },
            { "@type": "Person", "name": "Anish Giri" },
            { "@type": "Person", "name": "Javokhir Sindarov" },
            { "@type": "Person", "name": "Matthias Bluebaum" },
            { "@type": "Person", "name": "Andrey Esipenko" }
          ],
          "image": "https://www.chessplaybook.com/assets/og-candidates-2026.jpg",
          "url": "https://www.chessplaybook.com/candidates-2026",
          "sport": "Chess",
          "competitor": [
            { "@type": "Person", "name": "Fabiano Caruana" },
            { "@type": "Person", "name": "Hikaru Nakamura" },
            { "@type": "Person", "name": "Praggnanandhaa Rameshbabu" },
            { "@type": "Person", "name": "Wei Yi" },
            { "@type": "Person", "name": "Anish Giri" },
            { "@type": "Person", "name": "Javokhir Sindarov" },
            { "@type": "Person", "name": "Matthias Bluebaum" },
            { "@type": "Person", "name": "Andrey Esipenko" }
          ]
        })}</script>
      </SeoHead>
      <TournamentHub config={CANDIDATES_2026_CONFIG}>
        <QuickAnswer question="Who won the Candidates Tournament 2026?" className="mb-8">
          <p>
            Javokhir Sindarov of Uzbekistan won it with 10 points from 14 games, and he did not lose one. Anish Giri was
            second with 8&frac12; points and Fabiano Caruana third with 7&frac12;.
          </p>
          <p>
            The tournament was played in Paphos, Cyprus, from 29 March to 16 April 2026. Sindarov then beat Gukesh Dommaraju
            7&frac12;-5&frac12; in Geneva and became world champion.
          </p>
        </QuickAnswer>
      </TournamentHub>
    </>
  );
}
