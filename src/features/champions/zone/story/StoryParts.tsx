import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { MarkedBoard } from '@/components/chess/MarkedBoard';
import type { GameRef, Source, StoryBlock } from './types';

/* The parts a chapter and a told game share: the text with its boards, the sources, a link into the viewer. */

export const gameHref = (slug: string, g: GameRef) => `/champions/${slug}/games#game=${g.id}${g.ply ? `&ply=${g.ply}` : ''}`;

export function readingMinutes(blocks: StoryBlock[]): number {
  const words = blocks.reduce((n, b) => n + (b.kind === 'p' || b.kind === 'quote' ? b.text.split(/\s+/).length : 0), 0);
  return Math.max(1, Math.round(words / 220));
}

/* `boards` false keeps the text and drops the boards: a closed episode is in the page for search and find-in-page,
   its boards are drawn when it opens. `level` is the heading level of the text's section titles. */
export function StoryText({ blocks, champion, boards = true, level = 2 }: { blocks: StoryBlock[]; champion: string; boards?: boolean; level?: 2 | 3 | 4 | 5 }) {
  const H = `h${level}` as 'h2';
  return (
    <div className="cz-prose">
      {blocks.map((b, i) => {
        if (b.kind === 'p') return <p key={i}>{b.text}</p>;
        if (b.kind === 'h') return <H key={i} className="cz-prose-h">{b.text}</H>;
        if (b.kind === 'quote') {
          return (
            <figure key={i} className="cz-pull">
              <blockquote>{b.text}</blockquote>
              <figcaption>{b.who} <span>· {b.source}</span></figcaption>
            </figure>
          );
        }
        if (b.kind === 'photo') {
          return (
            <figure key={i} className="cz-photo">
              <img src={b.src} srcSet={b.srcSet} sizes="(min-width: 800px) 720px, 100vw" alt={b.alt} width={b.width} height={b.height} loading="lazy" decoding="async" />
              <figcaption>{b.caption} <span className="cz-photo-credit">{b.credit}</span></figcaption>
            </figure>
          );
        }
        if (b.kind === 'link') {
          return (
            <p key={i} className="cz-story-link">
              <Link to={b.to}>{b.text}<ChevronRight aria-hidden="true" className="inline h-4 w-4" /></Link>
            </p>
          );
        }
        if (!boards) return null;
        return (
          <figure key={i} className="cz-figure">
            <MarkedBoard {...b.marks} />
            <figcaption>
              {b.caption}
              {b.game && <> <Link to={gameHref(champion, b.game)} className="cz-figure-link">Play through from here <ChevronRight className="inline h-3.5 w-3.5" aria-hidden /></Link></>}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

export function SourceList({ sources, reviewed, level = 2 }: { sources: Source[]; reviewed: string; level?: 2 | 3 | 4 | 5 }) {
  const H = `h${level}` as 'h2';
  return (
    <section className="cz-sources">
      <H>Sources</H>
      <ol>
        {sources.map((s) => (
          <li key={s.label}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a> : s.label}</li>
        ))}
      </ol>
      <p>Written by Chess Playbook from the sources above. Last reviewed {reviewed}.</p>
    </section>
  );
}
