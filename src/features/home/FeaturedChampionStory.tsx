import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CHAMPION_STORIES } from '@/features/champions/championStories';
import { logHomeSection } from './homeEvents';
import { usePauseHandlers, useTicker } from './homeMotion';

/**
 * The featured champion story (owner, 2026-12-09): the first card of "Learn from the champions", leading to a
 * champion's own page. Every story in CHAMPION_STORIES takes a turn (owner, 2026-12-10), on the strip's rules
 * (homeMotion.ts): every 8 s on desktop, paused while the pointer or focus is on the card, never on touch screens
 * or under reduced motion, where the first story (the newest) stays. All the stories' words are laid out on top of
 * each other and only the current one is visible, so the card is as tall as the longest and nothing below it moves
 * when it changes. Only the current picture and the one it replaces are in the page, so a phone downloads one.
 * The picture being replaced fades out under the new one and leaves the page when the fade ends: in light mode
 * the new picture is see-through on its left (the mask), and the old one showed through it for the whole turn.
 * The pictures are each page's own hero, or the card's own (`homePic960`, `homePic1600`). Styles: `.home-story` in index.css.
 */
const ROTATE_MS = 8000;

/** The picture's vertical place on the wide card (index.css `--story-pic-y`). */
const picY = (y?: string) => (y ? ({ '--story-pic-y': y } as React.CSSProperties) : undefined);

export function FeaturedChampionStory() {
  const [current, setCurrent] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const { paused, handlers } = usePauseHandlers();
  const story = CHAMPION_STORIES[current];

  useTicker(() => {
    if (CHAMPION_STORIES.length < 2) return;
    setPrevious(current);
    setCurrent((current + 1) % CHAMPION_STORIES.length);
  }, ROTATE_MS, paused);

  return (
    <>
    <Link to={story.to} className="home-story" style={{ marginBottom: 12 }} onClick={() => logHomeSection('champion_story', story.to, current)} {...handlers}>
      {previous !== null && previous !== current && (
        <picture key={`p-${previous}`}>
          <source media="(min-width: 1024px)" srcSet={CHAMPION_STORIES[previous].homePic1600 ?? CHAMPION_STORIES[previous].pic1600} />
          <img src={CHAMPION_STORIES[previous].homePic960 ?? CHAMPION_STORIES[previous].pic960} alt={CHAMPION_STORIES[previous].fullName} aria-hidden decoding="async" width={960} height={640} className="home-story-pic home-story-pic-prev" style={picY(CHAMPION_STORIES[previous].homePicY)} />
        </picture>
      )}
      <picture key={`c-${current}`}>
        <source media="(min-width: 1024px)" srcSet={story.homePic1600 ?? story.pic1600} />
        <img src={story.homePic960 ?? story.pic960} alt={story.fullName} aria-hidden loading={previous === null ? 'lazy' : undefined} decoding="async" width={960} height={640}
          className={`home-story-pic${previous === null ? '' : ' v2-fade-in'}`} style={picY(story.homePicY)}
          onAnimationEnd={() => setPrevious(null)} />
      </picture>
      <div className="home-story-bodies">
        {CHAMPION_STORIES.map((s, i) => (
          <div key={s.to} className={`home-story-body${i === current && previous !== null ? ' v2-fade-in' : ''}`}
            aria-hidden={i !== current} style={i === current ? undefined : { visibility: 'hidden' }}>
            <span className="home-story-eyebrow">Featured champion story</span>
            <h2 className="home-story-title">{s.fullName}</h2>
            <p className="home-story-line">{s.reign}. His life, his greatest games, and puzzles from them.</p>
            <span className="home-story-cta">Read his story <ArrowRight className="w-4 h-4" aria-hidden /></span>
          </div>
        ))}
      </div>
    </Link>
    {/* A phone keeps the first story (a tap could land on a card that just changed), so the others need a way in (owner, 2026-12-29). */}
    <Link to="/champions/stories" onClick={() => logHomeSection('champion_story', '/champions/stories', -1)}
      className="v2-card-glass mb-7 flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-semibold text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:mx-auto sm:w-fit sm:px-6 md:mb-9">
      More champion stories <ArrowRight className="h-4 w-4 text-link" aria-hidden />
    </Link>
    </>
  );
}
