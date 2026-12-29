/**
 * FIDE World Cup 2025 - Tournament Hub Page
 *
 * Thin wrapper around TournamentHub component
 * Displays all game days for the World Cup 2025
 */

import { TournamentHub } from '@/components/tournament-template/TournamentHub';
import { WORLD_CUP_2025_CONFIG } from '@/config/tournaments/worldcup2025';
import SeoHead from '@/components/SeoHead';
import { QuickAnswer } from '@/components/QuickAnswer';

export default function WorldCup2025Hub() {
  return (
    <>
      <SeoHead routeKey="world-cup-2025">
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SportsEvent",
          "name": "FIDE Chess World Cup 2025",
          "description": "The FIDE World Cup 2025 in Goa, India: 206 players competed in a knockout tournament for 3 Candidates spots.",
          "startDate": "2025-10-31",
          "endDate": "2025-11-27",
          "eventStatus": "https://schema.org/EventScheduled",
          "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
          "location": { "@type": "Place", "name": "Resort Rio", "address": { "@type": "PostalAddress", "addressLocality": "Goa", "addressCountry": "IN" } },
          "organizer": { "@type": "Organization", "name": "FIDE", "url": "https://www.fide.com" },
          "sport": "Chess",
          // The trophy at the opening ceremony, 31 Oct 2025 (Michal Walusza / FIDE, credited on /credits). Search
          // Console asked for an image (2026-12-11); Google recommends 16:9, 4:3 and 1:1.
          "image": [
            "https://www.chessplaybook.com/assets/share/world-cup-2025-16x9.jpg",
            "https://www.chessplaybook.com/assets/share/world-cup-2025-4x3.jpg",
            "https://www.chessplaybook.com/assets/share/world-cup-2025-1x1.jpg"
          ]
        })}</script>
      </SeoHead>

      {/* The winner first (#1306, owner 2026-12-29). Facts: the Sindarov story, chapter Goa. */}
      <TournamentHub config={WORLD_CUP_2025_CONFIG}>
        <QuickAnswer question="Who won the World Cup 2025?" className="mb-8">
          <p>
            Javokhir Sindarov of Uzbekistan won the FIDE World Cup 2025 in Goa, India. He beat Wei Yi of China in the final after
            a rapid tiebreak and, at 19, became the youngest player ever to win it.
          </p>
        </QuickAnswer>
      </TournamentHub>
    </>
  );
}
