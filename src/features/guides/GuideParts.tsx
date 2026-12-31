/**
 * THE PIECES OF A GUIDE (/guides/<name>, #1307): text for people who search a question about reviewing their games, with
 * real positions on boards. The outline and the rules: docs/Features Development/GAME_REVIEW_GUIDES_OUTLINE.md.
 */
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { BoardMarks } from '@/components/chess/MarkedBoard';
import { logGA4Event } from '@/services/analytics';
import { GUIDES, type GuidePath } from './guideList';

const MarkedBoard = lazy(() => import('@/components/chess/MarkedBoard').then((m) => ({ default: m.MarkedBoard })));

export const GuideH2 = ({ children, id }: { children: ReactNode; id?: string }) => (
  <h2 id={id} className="scroll-mt-16 mb-3 mt-12 font-playfair text-2xl font-bold text-foreground sm:text-3xl">{children}</h2>
);
export const P = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <p className={`mb-4 text-base leading-7 text-foreground sm:text-lg sm:leading-8 ${className}`}>{children}</p>
);
export const Steps = ({ children }: { children: ReactNode }) => (
  <ol className="mb-5 list-decimal space-y-2 pl-6 text-base leading-7 text-foreground marker:font-semibold marker:text-link sm:text-lg sm:leading-8">{children}</ol>
);

/** The other guides, at the end of each one. */
export function MoreGuides({ current }: { current: GuidePath }) {
  return (
    <>
      <GuideH2>More guides</GuideH2>
      <ul className="space-y-2 text-base leading-7 sm:text-lg sm:leading-8" data-more-guides>
        {GUIDES.filter((g) => g.path !== current).map((g) => (
          <li key={g.path}><Link to={g.path} className="text-link underline underline-offset-2">{g.title}</Link></li>
        ))}
      </ul>
    </>
  );
}

/** The way from a guide to the tool: `source` says which button, for the count of readers who go on to a review. */
export function ReviewButton({ children, source }: { children: ReactNode; source: 'middle' | 'example' }) {
  return (
    <p className="my-6">
      <Link to="/game-review" className="home-btn home-btn-gold" onClick={() => logGA4Event({ name: 'guide_review_clicked', params: { source } })}>{children}</Link>
    </p>
  );
}

/** A position and what to see in it. The board loads near the screen (chessground stays out of the first load); its square is held. */
export function GuideBoard({ marks, label, children }: { marks: BoardMarks; label: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setNear(true); return; }
    const seen = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setNear(true); seen.disconnect(); }
    }, { rootMargin: '400px' });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  const held = <div className="aspect-square w-full rounded-md bg-muted" aria-hidden />;
  return (
    <div className="my-6 grid gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-2 sm:items-center sm:gap-6 sm:p-5" data-guide-board>
      <figure className="mx-auto w-full max-w-[360px]">
        <div ref={box} className="aspect-square w-full" role="img" aria-label={label}>
          {near ? <Suspense fallback={held}><MarkedBoard {...marks} /></Suspense> : held}
        </div>
        <figcaption className="mt-2 text-sm text-muted-foreground">{label}</figcaption>
      </figure>
      <div className="min-w-0 text-base leading-7 text-foreground sm:text-lg sm:leading-8">{children}</div>
    </div>
  );
}
