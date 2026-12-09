import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { logHomeSection } from './homeEvents';

/**
 * The featured champion story (owner, 2026-12-09): the first card of "Learn from the champions", leading to the
 * champion's own page. Fischer's is the only one so far; when the next champion's page ships, this card moves to it.
 * The picture is his page's own hero, so the browser may already hold it. Styles: `.home-story` in index.css.
 */
const STORY = {
  to: '/champions/fischer',
  name: 'Bobby Fischer',
  line: 'World Champion 1972 to 1975. His life, his greatest games, and puzzles from them.',
  pic960: '/assets/images/champions/fischer-v1/hero-960.webp',
  pic1600: '/assets/images/champions/fischer-v1/hero-1600.webp',
};

export function FeaturedChampionStory() {
  return (
    <Link to={STORY.to} className="home-story" onClick={() => logHomeSection('champion_story', STORY.to, 0)}>
      <picture>
        <source media="(min-width: 1024px)" srcSet={STORY.pic1600} />
        <img src={STORY.pic960} alt="" loading="lazy" decoding="async" width={960} height={640} className="home-story-pic" />
      </picture>
      <div className="home-story-body">
        <span className="home-story-eyebrow">Featured champion story</span>
        <h3 className="home-story-title">{STORY.name}</h3>
        <p className="home-story-line">{STORY.line}</p>
        <span className="home-story-cta">Read his story <ArrowRight className="w-4 h-4" aria-hidden /></span>
      </div>
    </Link>
  );
}
