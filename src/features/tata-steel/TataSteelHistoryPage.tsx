import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import SeoHead from '@/components/SeoHead';
import { Episodes } from '@/features/champions/zone/story/Episodes';
import { championHref } from '@/features/champions/championStories';
import { TATA_STEEL_CHAPTERS } from './historyChapters';
import { TATA_STEEL_WINNERS } from './winners';
import '@/features/champions/zone/championZone.css';
import './tataSteel.css';

/*
  THE WIMBLEDON OF CHESS, /tata-steel-chess-tournament/history (#991, plan A5): the tournament's history as a story in
  eleven chapters, then every winner of the main group since 1938. The champion stories' look and parts (Episodes):
  a chapter opens in place, its text is in the page for search and find-in-page while folded. Every fact from the
  sources under each chapter; the photos are the archive's (Commons) and the tournament's own, each credited under it.
*/
const DIR = '/assets/images/tata-steel-v1/';
const hero = {
  '--cz-art-s': `url(${DIR}flags-old-church-800.webp)`,
  '--cz-art-l': `url(${DIR}flags-old-church-1600.webp)`,
} as CSSProperties;

const RECORD = [
  { value: '1938', label: 'First edition' },
  { value: '89th', label: 'January 2027' },
  { value: '8', label: 'Titles for Carlsen' },
];

export default function TataSteelHistoryPage() {
  return (
    <div className="cz-page tsh-page">
      <SeoHead routeKey="tata-steel-chess-tournament/history">
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.chessplaybook.com/' },
              { '@type': 'ListItem', position: 2, name: 'The history of the Tata Steel Chess Tournament', item: 'https://www.chessplaybook.com/tata-steel-chess-tournament/history' },
            ],
          })}
        </script>
      </SeoHead>

      <section className="cz-hero tsh-hero" id="top">
        <div className="cz-hero-art cz-art-sized" style={hero} aria-hidden />
        <div className="cz-hero-shade" aria-hidden />
        <div className="cz-hero-inner">
          <div className="cz-hero-id">
            <span className="home-eyebrow">The Tata Steel Chess Tournament, 1938 to today</span>
            <h1 className="cz-name">The Wimbledon <span>of Chess</span></h1>
            <p className="cz-lead">
              The story of Wijk aan Zee, where a weekend tournament for the chess players of a steelworks became the one every
              great player has wanted to win, and the one thousands of amateurs come back to every January. In eleven
              chapters, with every winner since 1938.
            </p>
            <div className="cz-chips">
              {RECORD.map((r) => (
                <div key={r.label} className="cz-chip">
                  <span className="cz-chip-value">{r.value}</span>
                  <span className="cz-chip-label">{r.label}</span>
                </div>
              ))}
            </div>
            {/* THIS YEAR'S TOURNAMENT FROM THE FIRST SCREEN (owner, 22 Dec 2026): visitors who come for 2027 open the
                last chapter directly; its address opens and scrolls to it (Episodes reads the hash). */}
            <a href="#the-89th" className="home-btn home-btn-gold tsh-now">
              The 2027 tournament: field and dates <ChevronRight className="h-5 w-5" aria-hidden />
            </a>
          </div>
        </div>
        <a href="#story" className="home-btn home-btn-gold-line cz-more"><span>Read the story</span><ChevronDown className="h-5 w-5" aria-hidden /></a>
      </section>

      <div className="cz-body">
        <section className="cz-section" id="story" aria-labelledby="story-h">
          <span className="home-eyebrow">The story</span>
          <h2 className="cz-h2" id="story-h">Eleven chapters</h2>
          <p className="cz-note">Open a chapter to read it. Photo credits are under each photo.</p>
          <Episodes chapters={TATA_STEEL_CHAPTERS} told={[]} champion="" />
        </section>

        <section className="cz-section" id="winners" aria-labelledby="winners-h">
          <span className="home-eyebrow">1938 to 2026</span>
          <h2 className="cz-h2" id="winners-h">Every winner</h2>
          <p className="cz-note">The winners of the main group, with the tournament's name that year. Where players finished level before 2018, the title was shared.</p>
          <div className="cz-events-wrap">
            <table className="cz-events tsh-winners">
              <thead>
                <tr>
                  <th scope="col">Year</th>
                  <th scope="col">Winner</th>
                  <th scope="col">Tournament</th>
                </tr>
              </thead>
              <tbody>
                {TATA_STEEL_WINNERS.map((r) => (
                  <tr key={r.year}>
                    <td>{r.year}</td>
                    <td>
                      {r.winners.length === 0 ? 'No tournament' : r.winners.map((w, i) => (
                        <span key={w.name}>
                          {i > 0 && ', '}
                          {w.champion ? <Link to={championHref(w.champion).to} className="cz-events-link">{w.name}</Link> : w.name}
                        </span>
                      ))}
                    </td>
                    <td>{r.winners.length === 0 ? '' : r.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="cz-note">World Champions are linked to their pages.</p>
        </section>
      </div>
    </div>
  );
}
