import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react';
import { SourceList, StoryText, gameHref, readingMinutes } from './StoryParts';
import { ToldBoard } from './ToldBoard';
import type { Chapter, ToldGame } from './types';

/*
  HIS STORY ON HIS OWN PAGE (#654, owner 2026-12-08: "have it directly on the champion page, not navigate away... under
  some chevron to display it then hide it away"). One row per episode of his life, in order; a row opens the episode in
  place: the text with its boards and pictures, its famous game told move by move, its games and sources.

  Every episode has its own address, `#<slug>`, and its told game `#<game slug>`: a link to either opens the episode and
  scrolls to it. A closed episode's text is in the page (`hidden="until-found"`), so search engines and find-in-page see
  it and a find opens it; its boards and the told game's board are drawn only when it opens.
*/
export function Episodes({ chapters, told, champion }: { chapters: Chapter[]; told: ToldGame[]; champion: string }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const set = useCallback((slug: string, on: boolean) => {
    setOpen((cur) => {
      if (cur.has(slug) === on) return cur;
      const next = new Set(cur);
      if (on) next.add(slug); else next.delete(slug);
      return next;
    });
  }, []);

  // The address opens its episode: on arrival, and when a link on the page changes the hash.
  useEffect(() => {
    const go = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const ep = chapters.find((c) => c.slug === id || (c.famous ?? []).includes(id));
      if (!ep) return;
      set(ep.slug, true);
      // After the open has rendered, so the scroll lands on the episode's final place.
      requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' })));
    };
    go();
    window.addEventListener('hashchange', go);
    return () => window.removeEventListener('hashchange', go);
  }, [chapters, set]);

  return (
    <ol className="cz-episodes">
      {chapters.map((c) => (
        <Episode
          key={c.slug}
          chapter={c}
          told={(c.famous ?? []).map((s) => told.find((t) => t.slug === s)).filter((t): t is ToldGame => !!t)}
          champion={champion}
          open={open.has(c.slug)}
          onToggle={(on) => set(c.slug, on)}
        />
      ))}
    </ol>
  );
}

function Episode({ chapter, told, champion, open, onToggle }: {
  chapter: Chapter; told: ToldGame[]; champion: string; open: boolean; onToggle: (on: boolean) => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLLIElement>(null);
  const panelId = `${chapter.slug}-text`;

  // React 18 writes `hidden` as a boolean; "until-found" is set by hand, and a find in the page opens the episode.
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    if (open) el.removeAttribute('hidden'); else el.setAttribute('hidden', 'until-found');
  }, [open]);
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const found = () => onToggle(true);
    el.addEventListener('beforematch', found);
    return () => el.removeEventListener('beforematch', found);
  }, [onToggle]);

  const close = () => {
    onToggle(false);
    // Only a chapter anchor is removed; a view state after `#` (`#game=`, SEO plan B5) is not this code's to drop.
    if (window.location.hash && !window.location.hash.includes('=')) history.replaceState(null, '', window.location.pathname + window.location.search);
    requestAnimationFrame(() => row.current?.scrollIntoView({ block: 'start' }));
  };
  const minutes = readingMinutes(chapter.blocks) + told.reduce((n, t) => n + readingMinutes(t.blocks), 0);

  return (
    <li ref={row} id={chapter.slug} className="cz-card cz-episode" data-open={open || undefined}>
      <h3 className="cz-episode-h">
        <button type="button" className="cz-episode-row" aria-expanded={open} aria-controls={panelId} onClick={() => (open ? close() : onToggle(true))}>
          {/* The 800px file: the thumbnail is 132px wide, and hidden on phones (display: none loads nothing). */}
          {chapter.art && <span className="cz-episode-thumb" style={{ backgroundImage: `url(${chapter.art.replace('-1600.webp', '-800.webp')})` }} aria-hidden />}
          <span className="cz-episode-text">
            <span className="cz-year">{chapter.years}</span>
            <span className="cz-episode-title">{chapter.title}</span>
            <span className="cz-episode-sum">{chapter.summary}</span>
            <span className="cz-episode-meta">{minutes} min read{told.length > 0 && ` · with ${told.length === 1 ? 'a game' : `${told.length} games`} told move by move`}</span>
          </span>
          <ChevronDown className="cz-episode-chev h-6 w-6" aria-hidden />
        </button>
      </h3>

      <div ref={panel} id={panelId} className="cz-episode-panel">
        {/* The painting loads when the episode opens, not with the page (2026-12-09: seven folded paintings were 1.1 MB
            on a phone's first load). The box is there either way, so opening it moves nothing else. */}
        {chapter.art && (
          <div className="cz-episode-art" style={open ? { backgroundImage: `url(${chapter.art})` } : undefined}>
            <span className="cz-art-label" data-photo={chapter.artCredit ? '' : undefined}>{chapter.artCredit ?? 'AI-generated illustration'}</span>
          </div>
        )}
        <div className="cz-episode-body">
          <StoryText blocks={chapter.blocks} champion={champion} boards={open} level={4} />
        </div>

        {told.map((t) => (
          <section key={t.slug} id={t.slug} className="cz-told" aria-labelledby={`${t.slug}-h`}>
            <div className="cz-episode-body">
              <span className="home-eyebrow">The game told move by move</span>
              <h4 id={`${t.slug}-h`} className="cz-told-title">{t.title}</h4>
              <p className="cz-chapter-meta">{t.white} - {t.black}, {t.occasion} · {t.result}</p>
              <StoryText blocks={t.blocks} champion={champion} boards={open} level={5} />
            </div>
            {open && <div className="cz-told-board"><ToldBoard told={t} /></div>}
            <div className="cz-episode-body"><SourceList sources={t.sources} reviewed={t.reviewed} level={5} /></div>
          </section>
        ))}

        <div className="cz-episode-body">
          {chapter.games.length > 0 && (
            <section className="cz-chapter-games">
              <h4>Games from this episode</h4>
              <ul>
                {chapter.games.map((g) => (
                  <li key={g.label}>
                    <Link to={gameHref(champion, g)} className="cz-card cz-game-link">
                      <span><b>{g.label}</b><small>Play through the game</small></span>
                      <ChevronRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <SourceList sources={chapter.sources} reviewed={chapter.reviewed} level={4} />
          <button type="button" className="home-btn home-btn-gold-line cz-episode-close" onClick={close}>
            <ChevronUp className="h-5 w-5" aria-hidden /> Close this episode
          </button>
        </div>
      </div>
    </li>
  );
}
