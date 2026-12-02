/**
 * A game recap of the 2026 World Championship match, /news/world-championship-2026/game-N (owner, 2026-11-23).
 *
 * Every recap is drawn the same way from its data (src/features/world-championship/recaps), TEXT FIRST (owner: for
 * readers who want the story, not the moves): the header and lead, a photo, the story in words (off the board, the
 * venue, the game), then for chess players the key moments (a board, the engine's facts and the recap's own words)
 * and the whole game on the article viewer, then FIDE's replay, the links and the sources. Nothing here asks the
 * engine or the API, so a built page is the whole page.
 *
 * A draft (dev server only) carries `noindex` (DraftRecapHead) and a banner; a published recap takes its title and description from
 * route-meta.json like every other article.
 */

import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { reasonBrushes } from '@/features/openings/reasonBoardMarks';
import { DraftRecapHead } from '@/features/world-championship/recaps/DraftRecapHead';
import type { Key } from '@lichess-org/chessground/types';
import SeoHead, { type RouteMetaKey } from '@/components/SeoHead';
import { ArticleGameViewer } from '@/components/game-viewer/ArticleGameViewer';
import { ChessBoard } from '@/components/chess/ChessBoard';
import { ResponsivePhoto } from '@/components/ResponsivePhoto';
import { MatchVideo } from '@/features/world-championship/MatchVideo';
import { RecapShort } from '@/features/world-championship/RecapShort';
import { MATCH_PATH, gamePath } from '@/features/world-championship/match';
import { recapBySlug, recapOfGame, recapPath } from '@/features/world-championship/recaps/recaps';
import { ChevronLeft, ChevronRight, LayoutList } from 'lucide-react';
import type { BakedMoment, GameRecap, RecapDiagram, RecapMoment, RecapPhoto } from '@/features/world-championship/recaps/types';
import { GIFT_BADGE_SVG, GIFT_SVG_INNER } from '@/features/world-championship/recaps/giftIcon';
import { DRAGON_SVG_INNER, DRAGON_VIEWBOX } from '@/features/world-championship/recaps/dragonIcon';
import NotFound from './NotFound';

const H2 = 'text-2xl font-playfair font-bold text-foreground mb-4 border-b border-primary/30 pb-2';

function moveLabel(m: Pick<BakedMoment, 'moveNumber' | 'color' | 'san'>): string {
  return `${m.moveNumber}${m.color === 'white' ? '.' : '...'}${m.san}`;
}

/* Every recap photo in the width the screen needs (ResponsivePhoto, the standard since 2026-11-30). The top photo is
   near the first screen on a laptop, so it is fetched early with high priority; the story's photos load as the
   reader nears them. */
/* The recap column is `max-w-3xl` with no padding of its own: 768 px from an 800 px window, the window less the
   page's 16 px a side below it (Codex, 2026-11-30: the article default of 704 px let a browser pick too small). */
const RECAP_PHOTO_SIZES = '(min-width: 800px) 768px, calc(100vw - 32px)';

function Photo({ photo, className = 'mb-10', top = false }: { photo: RecapPhoto; className?: string; top?: boolean }) {
  return (
    <figure className={className}>
      <ResponsivePhoto src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} sizes={RECAP_PHOTO_SIZES} priority={top} className="w-full h-auto rounded-lg" />
      <figcaption className="mt-2 text-xs text-muted-foreground">{photo.alt}. PHOTO: {photo.credit}</figcaption>
    </figure>
  );
}

/* The title with its icon right after the icon's own word (game 5: the gift after "gift"; owner), at the end when the
   word is missing. The icon is decoration: the heading reads the same without it. */
function TitleWithIcon({ title, icon }: { title: string; icon?: GameRecap['titleIcon'] }) {
  if (!icon) return <>{title}</>;
  const at = title.toLowerCase().indexOf(icon);
  const end = at < 0 ? title.length : at + icon.length;
  // The word and its icon stay on one line (a phone wrapped the dragon away from "Dragon").
  const start = at < 0 ? end : at;
  return (
    <>
      {title.slice(0, start)}
      <span className="whitespace-nowrap">
      {title.slice(start, end)}
      <svg
        viewBox={icon === 'dragon' ? DRAGON_VIEWBOX : '0 0 24 24'}
        aria-hidden="true"
        className={icon === 'dragon'
          ? 'inline-block h-[1.2em] w-[1.07em] ml-[0.18em] align-[-0.22em]'
          : 'inline-block h-[0.9em] w-[0.9em] ml-[0.22em] align-[-0.08em]'}
        dangerouslySetInnerHTML={{ __html: icon === 'dragon' ? DRAGON_SVG_INNER : GIFT_SVG_INNER }}
      />
      </span>
      {title.slice(end)}
    </>
  );
}

/* An arrow's colour is the side whose piece it moves: the piece on its start square (a move to come, 13...bxc4), else
   the piece on its end square (the move just played, 31...Qd2, owner 2026-11-29), else the side to move. */
function arrowSide(fen: string, from: string, to: string, fallback: 'white' | 'black'): 'white' | 'black' {
  const rows = fen.split(' ')[0].split('/');
  const pieceAt = (sq: string): string | undefined => {
    let file = 0;
    for (const c of rows[8 - Number(sq[1])]) {
      if (/\d/.test(c)) file += Number(c);
      else if (file++ === sq.charCodeAt(0) - 97) return c;
    }
    return undefined;
  };
  const p = pieceAt(from) ?? pieceAt(to);
  return p ? (p === p.toUpperCase() ? 'white' : 'black') : fallback;
}

/* The badge in a square's corner, drawn by chessground in the square's own 0-100 box (the wrong-move cross's way). */
function badgeSvg(text: string): string {
  // a gift (game 5's queen trade): a white disc with a gold ring and the gift inside
  if (text === 'gift') {
    return GIFT_BADGE_SVG;
  }
  const safe = text.replace(/[^!?+=#]/g, '');
  return '<circle class="recap-badge" cx="76" cy="24" r="27" stroke-width="5"/>'
    + `<text class="recap-badge-text" x="76" y="35" text-anchor="middle" font-size="32" font-weight="800">${safe}</text>`;
}

/* The way to the other games, at the top and the foot (owner, 2026-12-02: readers did not see that the other games
   and recaps exist; the one link was a quiet box at the very end). Buttons, outlined in the primary colour so they read
   as buttons without competing with the page's gold actions. The neighbours appear only when their recap is out. */
const NAV_BUTTON =
  'inline-flex items-center gap-1.5 rounded-md border border-primary/60 bg-primary/10 px-4 py-2 text-sm font-semibold text-foreground hover:bg-primary/20 transition-colors';

function RecapNav({ recap, className = '', liveBoard = false }: { recap: GameRecap; className?: string; liveBoard?: boolean }) {
  const prev = recap.game ? recapOfGame(recap.game - 1) : undefined;
  const next = recap.game ? recapOfGame(recap.game + 1) : undefined;
  return (
    <nav aria-label="More from the match" className={`flex flex-wrap gap-3 ${className}`}>
      {prev && (
        <Link to={recapPath(prev)} className={NAV_BUTTON}>
          <ChevronLeft className="h-4 w-4" aria-hidden />
          Game {prev.game} recap
        </Link>
      )}
      <Link to={`${MATCH_PATH}#games`} className={NAV_BUTTON}>
        <LayoutList className="h-4 w-4" aria-hidden />
        All games and recaps
      </Link>
      {next && (
        <Link to={recapPath(next)} className={NAV_BUTTON}>
          Game {next.game} recap
          <ChevronRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
      {liveBoard && recap.game && (
        <Link to={gamePath(recap.game)} className={NAV_BUTTON}>
          Game {recap.game} on the live board
        </Link>
      )}
    </nav>
  );
}

/* A board in the story: in the section's corner with the text wrapping around it in an L (owner, 2026-11-28). On a
   phone a floated board would leave a column of two or three words, so it stands alone between the paragraphs. */
function Diagram({ diagram }: { diagram: RecapDiagram }) {
  return (
    <figure className="mx-auto mb-5 w-full max-w-[320px] sm:float-right sm:ml-6 sm:mb-3 sm:w-[260px]">
      <MarkedBoard fen={diagram.fen} lastMove={diagram.lastMove} arrows={diagram.arrows} badge={diagram.badge} />
      <figcaption className="mt-2 text-center text-xs text-muted-foreground">{diagram.caption}</figcaption>
    </figure>
  );
}

/* A recap's board with the marks of the Shorts (owner, 2026-11-29): the move that led here with its landing square
   strong and its starting square soft, in the colour of the side that moved (White blue, Black red), arrows in the
   colour of the piece they move (the opening trainer's marks, a knight's move drawn as an L), and a corner badge. */
function MarkedBoard({ fen, lastMove, arrows, badge }: Pick<RecapDiagram, 'fen' | 'lastMove' | 'arrows' | 'badge'>) {
  const brushes = useMemo(() => reasonBrushes(), []);
  const mover = fen.split(' ')[1] === 'b' ? 'black' : 'white';
  const shapes = [
    ...(arrows ?? []).map(([from, to]) => ({ orig: from as Key, dest: to as Key, brush: `mark-${arrowSide(fen, from, to, mover)}` })),
    ...(badge ? [{ orig: badge.square as Key, brush: '', customSvg: { html: badgeSvg(badge.text) } }] : []),
  ];
  const moved = mover === 'white' ? 'black' : 'white';
  const squareClasses = useMemo(() => {
    const m = new Map<Key, string>();
    if (lastMove) {
      m.set(lastMove[0] as Key, `reason-mark-soft-${moved}`);
      m.set(lastMove[1] as Key, `reason-mark-${moved}`);
    }
    return m;
  }, [lastMove, moved]);
  /* Coordinates on (a reader could not tell the squares apart, 2026-12-02): `.recap-diagram` places them in the
     squares' corners at any board size (chessboard.css). */
  return (
    <div className="recap-diagram">
      <ChessBoard fen={fen} squareClasses={squareClasses} shapes={shapes} brushes={brushes} viewOnly coordinates className="w-full aspect-square" />
    </div>
  );
}

/* A key moment is the board and the recap's own words (owner, 2026-11-24: "people don't really care about the
   evaluation number, they want to see a human story"). The baked evaluations stay in moments/*.json as the facts the
   words are checked against; a number appears only where the text itself chooses to say it. */
function KeyMoment({ moment, baked }: { moment: RecapMoment; baked: BakedMoment }) {
  return (
    <section className="mb-12">
      <h3 className="text-xl font-playfair font-bold text-foreground mb-3">{moment.heading}</h3>
      <div className="grid gap-5 md:grid-cols-[minmax(0,280px)_1fr] md:items-start">
        <figure className="mx-auto w-full max-w-[280px]">
          {/* the move played, as an arrow over its marked squares (owner, 2026-11-29), plus the recap's own marks */}
          <MarkedBoard fen={baked.fen} lastMove={baked.lastMove} arrows={[baked.lastMove, ...(moment.arrows ?? [])]} badge={moment.badge} />
          <figcaption className="mt-2 text-center text-xs text-muted-foreground">After {moveLabel(baked)}</figcaption>
        </figure>
        <div className="min-w-0">
          {moment.paragraphs.map((p) => (
            <p key={p.slice(0, 40)} className="text-muted-foreground leading-relaxed mb-3">{p}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

function RecapBody({ recap }: { recap: GameRecap }) {
  const bakedByPly = new Map(recap.baked.moments.map((m) => [m.ply, m]));
  const linkClass = 'underline hover:text-link';

  return (
    <div className="bg-background flex flex-col">
      {recap.draft && (
        <div className="bg-warning/15 border-b border-warning/40 px-4 py-2 text-center text-sm text-foreground">
          Draft, shown on the dev server only. Not published.
        </div>
      )}

      {/* The header */}
      <div className="bg-gradient-to-b from-card via-card to-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 text-center">
          <p className="text-editorial font-semibold tracking-wider uppercase text-sm mb-4">{recap.kicker}</p>
          <h1 className="text-4xl sm:text-5xl font-playfair font-bold text-foreground mb-3 leading-tight">
            <TitleWithIcon title={recap.title} icon={recap.titleIcon} />
          </h1>
          <h2 className="text-xl sm:text-2xl font-playfair text-link mb-6">{recap.subtitle}</h2>
          <div className="inline-flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-sm text-muted-foreground mb-6">
            <span>{recap.resultLine}</span>
            <span className="hidden sm:inline text-border">|</span>
            <span>{recap.scoreLine}</span>
            <span className="hidden sm:inline text-border">|</span>
            <span>{recap.dateLabel}</span>
          </div>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">{recap.lead}</p>
          <RecapNav recap={recap} className="mt-8 justify-center" />
        </div>
      </div>

      <article className="py-8 px-4 sm:px-6 lg:px-8 flex-grow">
        <div className="max-w-3xl mx-auto">
          {recap.photo && <Photo photo={recap.photo} top />}

          {/* The story, in words */}
          {recap.sections.map((s) => (
            <section key={s.heading} className="mb-10 flow-root">
              <h2 className={H2}>{s.heading}</h2>
              {s.paragraphs.map((p, i) => (
                <div key={p.slice(0, 40)} className="contents">
                  {s.diagram?.atParagraph === i && <Diagram diagram={s.diagram} />}
                  <p className="text-muted-foreground leading-relaxed mb-4">{p}</p>
                </div>
              ))}
              {s.photo && <Photo photo={s.photo} className="mt-6" />}
            </section>
          ))}

          {/* Our Short of the game, after the story (owner, 2026-11-25; GAME_SHORTS, nothing when there is none) */}
          {recap.game && <RecapShort game={recap.game} />}

          {/* For chess players: the key moments, then the whole game */}
          {recap.moments.length > 0 && (
            <section className="mb-6">
              <h2 className={H2}>The key moments</h2>
              {recap.moments.map((m) => {
                const baked = bakedByPly.get(m.ply);
                return baked ? <KeyMoment key={m.ply} moment={m} baked={baked} /> : null;
              })}
            </section>
          )}

          {recap.pgn && (
            <ArticleGameViewer
              title="Replay the whole game"
              games={[{ id: recap.slug, label: recap.gameLabel, section: 'The game', pgn: recap.pgn }]}
              backLabel={recap.game ? `Game ${recap.game} recap` : 'The recap'}
            />
          )}

          {/* FIDE's replay */}
          {recap.videoId && recap.game && (
            <section className="mb-10">
              <h2 className={H2}>Watch the broadcast</h2>
              <MatchVideo video={{ id: recap.videoId, kind: 'replay', game: recap.game }} />
            </section>
          )}

          {/* Where next */}
          <RecapNav recap={recap} className="mb-10" liveBoard />

          {/* Sources: one short line (owner, 2026-11-24); the photo credit is under each photo */}
          {recap.sources.length > 0 && (
            <p className="mb-8 border-t border-border pt-6 text-xs text-muted-foreground leading-relaxed">
              Sources:{' '}
              {recap.sources.map((part, i) =>
                typeof part === 'string' ? (
                  <span key={i}>{part}</span>
                ) : part.href.startsWith('/') ? (
                  <Link key={i} to={part.href} className={linkClass}>{part.text}</Link>
                ) : (
                  <a key={i} href={part.href} className={linkClass} target="_blank" rel="noopener noreferrer">{part.text}</a>
                ),
              )}
            </p>
          )}
        </div>
      </article>
    </div>
  );
}

export default function WorldChampionship2026Recap() {
  const { slug } = useParams<{ slug: string }>();
  const recap = recapBySlug(slug);
  if (!recap) return <NotFound />;

  return (
    <>
      {recap.draft ? (
        <DraftRecapHead title={recap.title} />
      ) : (
        <SeoHead routeKey={recapPath(recap).slice(1) as RouteMetaKey} />
      )}
      <RecapBody recap={recap} />
    </>
  );
}
