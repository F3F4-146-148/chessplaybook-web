/**
 * Each game's YouTube Short on its recap (owner, 2026-11-25: the channel's videos on the site too). The Shorts are
 * ours (scripts/video/shorts/make-short.mjs), one per game, listed by game number in `GAME_SHORTS` so a new game's
 * Short is one line here and nothing in its recap file.
 *
 * MatchVideo's pattern: our own poster first (the Short's thumbnail, ~30 KB WebP, lazy: the section sits after the
 * story, below the fold), YouTube's player only after a press (about 1 MB of script and YouTube's cookies; the
 * Privacy page names them, `www.youtube.com` is in the CSP's frame-src). A vertical 9:16 box, at most 300 px wide.
 * Its VideoObject goes in the page's head, so search engines can list the video with the recap.
 */
import { useState } from 'react';
import recapShorts from './recapShorts.json';
import { Helmet } from 'react-helmet-async';
import { Play } from 'lucide-react';
import { logGA4Event } from '@/services/analytics';

export interface GameShort {
  /** YouTube's id */
  id: string;
  /** The title as on YouTube */
  title: string;
  /** One sentence, as the Short's description opens */
  description: string;
  /** Our poster, under public/assets/shorts (a new name for a new picture: assets are immutable for a year) */
  poster: string;
  /** When it went up, as YouTube's own uploadDate: an ISO datetime WITH its offset (Google rejects a bare date or no zone) */
  uploaded: string;
  /** Its length, ISO 8601 */
  duration: string;
}

/* The Shorts, one per game (owner, 2026-11-25): add a new Short in recapShorts.json. Its VideoObject reaches the recap's
   built HTML through the build render (entry-prerender.tsx, renderedHeadScripts; SEO audit 2026-11-30). */
export const GAME_SHORTS = recapShorts as Record<string, GameShort>;

/** The Short as schema.org VideoObject. */
export function videoObjectFor(short: GameShort) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: short.title,
    description: short.description,
    thumbnailUrl: [`https://www.chessplaybook.com${short.poster}`, `https://i.ytimg.com/vi/${short.id}/hqdefault.jpg`],
    uploadDate: short.uploaded,
    duration: short.duration,
    embedUrl: `https://www.youtube.com/embed/${short.id}`,
    contentUrl: `https://www.youtube.com/shorts/${short.id}`,
  };
}

/** The Short itself: our poster, YouTube's player after a press, a line to the channel, its VideoObject in the head. */
export function ShortPlayer({ short, playLabel, onPlay }: { short: GameShort; playLabel: string; onPlay: () => void }) {
  const [playing, setPlaying] = useState(false);
  return (
    <>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(videoObjectFor(short))}</script>
      </Helmet>
      <div className="relative mx-auto w-full max-w-[300px] overflow-hidden rounded-lg bg-muted" style={{ aspectRatio: '9 / 16' }}>
        {playing ? (
          <iframe
            src={`https://www.youtube.com/embed/${short.id}?autoplay=1&playsinline=1&rel=0`}
            title={short.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setPlaying(true);
              onPlay();
            }}
            aria-label={playLabel}
            className="group absolute inset-0 h-full w-full"
          >
            <img src={short.poster} width={540} height={960} alt={short.title} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-105 group-focus-visible:ring-4 group-focus-visible:ring-ring">
                <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden />
              </span>
            </span>
          </button>
        )}
      </div>
      <p className="mt-3 text-center text-sm text-muted-foreground">
        From our{' '}
        <a href={`https://www.youtube.com/shorts/${short.id}`} target="_blank" rel="noopener noreferrer" className="underline hover:text-link">
          YouTube channel
        </a>
      </p>
    </>
  );
}

export function RecapShort({ game, className = 'mb-10' }: { game: number; className?: string }) {
  const short = GAME_SHORTS[game];
  if (!short) return null;
  return (
    <section className={className} aria-labelledby={`short-${game}`}>
      <h2 id={`short-${game}`} className="text-2xl font-playfair font-bold text-foreground mb-4 border-b border-primary/30 pb-2">
        Game {game} in under a minute
      </h2>
      <ShortPlayer
        short={short}
        playLabel={`Play the game ${game} Short`}
        onPlay={() => logGA4Event({ name: 'match_video_played', params: { surface: 'recap', video: 'short', game } })}
      />
    </section>
  );
}
