import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import SeoHead from '@/components/SeoHead';
import { CHAMPION_GALLERY } from '@/features/champions/championGallery';
import { CHAMPION_STORIES } from '@/features/champions/championStories';

/*
  CHAMPION STORIES, /champions/stories (#654 D6, owner 2026-12-10): one menu item opens this page, which lists every
  champion with a page of his own, so the menu does not grow with each story. The cards are the homepage's story card
  (.home-story in index.css); the champions without a story yet follow, each linking to his games.
*/
const told = new Set(CHAMPION_STORIES.map((s) => s.name));
const toCome = CHAMPION_GALLERY.filter((c) => !told.has(c.name));

export default function ChampionStories() {
  return (
    <>
      <SeoHead routeKey="champions/stories" />
      <div className="flex flex-col bg-background">
        <main className="flex-grow px-2 pb-8 pt-2 sm:px-4">
          <div className="mx-auto max-w-5xl">
            <h1 className="mb-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">World Chess Champion Stories</h1>
            <p className="mb-5 max-w-3xl text-sm leading-6 text-muted-foreground">
              Read how Magnus Carlsen, Bobby Fischer and Javokhir Sindarov became World Champion. Play through their famous
              games, then solve puzzles from the games they won.
            </p>

            {CHAMPION_STORIES.map((s) => (
              <Link key={s.to} to={s.to} className="home-story">
                <picture>
                  <source media="(min-width: 1024px)" srcSet={s.pic1600} />
                  <img src={s.pic960} alt={s.fullName} aria-hidden loading="lazy" decoding="async" width={960} height={640} className="home-story-pic" />
                </picture>
                <div className="home-story-body">
                  <span className="home-story-eyebrow">{s.reign}</span>
                  <h2 className="home-story-title">{s.fullName}</h2>
                  <p className="home-story-line">{s.line}</p>
                  <span className="home-story-cta">Read his story <ArrowRight className="w-4 h-4" aria-hidden /></span>
                </div>
              </Link>
            ))}

            <section aria-labelledby="stories-to-come" className="mt-2">
              <h2 id="stories-to-come" className="mb-2 inline-flex items-center gap-1.5 px-0.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />Stories to come
              </h2>
              <ul className="surface-card grid grid-cols-1 gap-x-4 rounded-lg p-2 sm:grid-cols-2 lg:grid-cols-3">
                {toCome.map((c) => (
                  <li key={c.name}>
                    <Link to={`/champions/${c.name.toLowerCase()}/games`} className="flex min-h-12 items-center gap-3 rounded-md px-2 py-1.5 hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <img src={`/${c.imagePath}`} alt={c.fullName} aria-hidden width={36} height={36} loading="lazy" decoding="async" className="h-9 w-9 rounded-full bg-well object-cover" />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate font-semibold text-foreground">{c.fullName}</span>
                        <span className="text-xs text-muted-foreground">{c.championshipYears} · his games</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </main>
      </div>
    </>
  );
}
