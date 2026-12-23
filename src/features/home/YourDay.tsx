import { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Crown } from 'lucide-react';
import { AuthContext } from '@/features/auth/authContextValue';
import { plansForCountry } from '@/features/premium/premiumPlans';
import { useVisitorCountry } from '@/features/premium/useVisitorCountry';
import { logGA4Event } from '@/services/analytics';
import { isAppMode } from '@/app/appMode';
import { composeYourDay, loadYourDay } from './yourDayData';
import './yourDay.css';

/*
  "YOUR DAY" (#662, plan HOMEPAGE_PREMIUM Phase D, D4-D5): on the right of the hero, over the photo (owner, 2026-12-03,
  placement B); on a phone under the board card. For a visitor who used the site in the last 14 days (index.html's
  pre-paint mark, homeDayPrePaint.ts). Facts only (D0): what the server recorded, never a guess. A tile shows what is
  left of today's free uses; a used one says "Used · Unlimited with Premium" (owner: nothing at a limit says
  tomorrow). Members get the greeting and their Premium, no tiles.
*/

export interface DayCount {
  label?: string;
  left: number;
  limit: number;
}

export interface DayTile {
  title: string;
  href: string;
  /** Counts, or a sentence for a state with no number ("Continue today's line"). */
  rows: Array<DayCount | { label?: string; text: string }>;
}

export interface YourDayData {
  name?: string;
  greeting: string;
  continueTo?: { label: string; sub: string; href: string };
  tiles: DayTile[];
  premiumPrice: string;
}

const isCount = (r: DayTile['rows'][number]): r is DayCount => 'left' in r;

type DayCard = 'continue' | 'tile' | 'tile_offer' | 'premium';

/** GA4 `home_day_click`: what was pressed, the tile ('' when not a tile) and where it goes. */
export function logDayClick(card: DayCard, to: string, tile?: string): void {
  const feature = tile ? tile.toLowerCase().replace(/\s+/g, '_') : '';
  logGA4Event({ name: 'home_day_click', params: { card, feature, to: to.split('?')[0] } });
}

/* "Used" at zero; a labelled count is short ("3 of 3", under the heading "Left today, free") so it stays on one line
   beside its label in a narrow tile; a tile's only count says it in full ("3 left of 5", "1 left"). */
export function countText(r: DayCount): string {
  if (r.left === 0) return 'Used';
  if (r.label) return `${r.left} of ${r.limit}`;
  return `${r.left} left${r.limit > 1 ? ` of ${r.limit}` : ''}`;
}

function Tile({ tile }: { tile: DayTile }) {
  const used = tile.rows.some((r) => isCount(r) && r.left === 0);
  return (
    <div className="yd-tile">
      <Link to={tile.href} className="yd-tile-title" onClick={() => logDayClick('tile', tile.href, tile.title)}>{tile.title}</Link>
      <div className="yd-rows">
        {tile.rows.map((r, i) =>
          isCount(r) ? (
            <div key={i} className="yd-row">
              <div className="yd-row-text">
                {r.label && <span className="yd-row-label">{r.label}</span>}
                <span className="yd-row-count">{countText(r)}</span>
              </div>
              <div className="yd-bar" aria-hidden><span style={{ width: `${(r.left / r.limit) * 100}%` }} /></div>
            </div>
          ) : (
            <div key={i} className="yd-row">
              <div className="yd-row-text">
                {r.label && <span className="yd-row-label">{r.label}</span>}
                <span className="yd-row-count">{r.text}</span>
              </div>
            </div>
          ),
        )}
      </div>
      {used && !isAppMode() && (
        <Link to="/premium#from=home_tile" className="yd-tile-offer" onClick={() => logDayClick('tile_offer', '/premium', tile.title)}>
          Unlimited with Premium
        </Link>
      )}
    </div>
  );
}

/* FOLDED (owner, 2026-12-04): a quiet chevron beside the title folds the day to the greeting and the title; the choice
   stays (this key, read before the first paint too by homeDayPrePaint.ts, so the space held on a phone fits it). */
export const YOUR_DAY_FOLDED_KEY = 'cp_your_day_folded';

function readFolded(): boolean {
  try { return localStorage.getItem(YOUR_DAY_FOLDED_KEY) === '1'; } catch { return false; }
}

export function YourDay({ data, member = false }: { data: YourDayData; member?: boolean }) {
  const [folded, setFolded] = useState(readFolded);
  // The mark the phone's held space reads (index.css); the pre-paint script sets it first where it runs.
  useEffect(() => {
    if (folded) document.documentElement.setAttribute('data-home-folded', '');
    else document.documentElement.removeAttribute('data-home-folded');
  }, [folded]);
  const toggle = () => {
    const next = !folded;
    setFolded(next);
    try {
      if (next) localStorage.setItem(YOUR_DAY_FOLDED_KEY, '1'); else localStorage.removeItem(YOUR_DAY_FOLDED_KEY);
    } catch { /* storage refused: folded for this visit only */ }
    logGA4Event({ name: 'home_day_fold', params: { state: next ? 'folded' : 'open' } });
  };
  return (
    <div className="yd" data-folded={folded || undefined}>
      <div className="home-bubble yd-greeting">
        <span className="home-who">The Master</span>
        {data.greeting}
      </div>
      <div className="yd-title-row">
        <h2 className="yd-title">Your day{data.name ? <>, <span className="yd-name">{data.name}</span></> : null}</h2>
        <button type="button" className="yd-fold" onClick={toggle} aria-expanded={!folded} aria-controls="yd-body"
          aria-label={folded ? 'Show your day' : 'Fold your day'}>
          <ChevronDown className="yd-fold-icon" aria-hidden />
        </button>
      </div>
      {!folded && <div id="yd-body" className="yd-body">
      {data.continueTo && (
        <Link to={data.continueTo.href} className="yd-continue" onClick={() => logDayClick('continue', data.continueTo!.href)}>
          <span className="yd-continue-label">Continue: {data.continueTo.label} →</span>
          <span className="yd-continue-sub">{data.continueTo.sub}</span>
        </Link>
      )}
      {member ? (
        <p className="yd-member"><Crown className="yd-premium-crown" aria-hidden /> Premium: everything, as often as you like</p>
      ) : (
        <>
          {data.tiles.length > 0 && (
            <>
              <p className="yd-eyebrow">Left today, free</p>
              <div className="yd-tiles">
                {data.tiles.map((t) => <Tile key={t.title} tile={t} />)}
              </div>
            </>
          )}
          {!isAppMode() && <Link to="/premium#from=home_tile" className="yd-premium" onClick={() => logDayClick('premium', '/premium')}>
            <Crown className="yd-premium-crown" aria-hidden />
            <span><b>Premium</b> · every guided game, opening and review, as often as you like{data.premiumPrice ? ` · ${data.premiumPrice} a year` : ''}</span>
            <span aria-hidden>→</span>
          </Link>}
        </>
      )}
      </div>}
    </div>
  );
}

/** The column: read after the page is shown (never at first render, so the built page hydrates as built). */
export default function YourDaySlot() {
  const auth = useContext(AuthContext);
  const country = useVisitorCountry();
  const [view, setView] = useState<(YourDayData & { member: boolean }) | null>(null);
  const [loaded, setLoaded] = useState<Awaited<ReturnType<typeof loadYourDay>> | undefined>(undefined);

  useEffect(() => {
    let live = true;
    void loadYourDay().then((r) => {
      if (!live) return;
      // A failed read: the first-visit hero, and the space held for "Your day" goes.
      if (!r) document.documentElement.removeAttribute('data-home');
      setLoaded(r);
    });
    return () => { live = false; };
  }, []);

  const name = auth?.user?.username?.split(/[\s@]/)[0] || undefined;
  useEffect(() => {
    if (!loaded) return;
    const plans = country === undefined ? null : plansForCountry(country);
    const yearly = plans?.find((p) => p.key === 'yearly') ?? plans?.find((p) => p.key === 'one_year') ?? null;
    setView(composeYourDay(loaded.allowance, loaded.activity, loaded.repertoires, { now: new Date(), name, premiumPrice: yearly?.price ?? null }));
  }, [loaded, country, name]);

  // Shown once per visit, when it first has content (the price or the name arriving later does not count again).
  const shown = useRef(false);
  useEffect(() => {
    if (!view || shown.current) return;
    shown.current = true;
    logGA4Event({ name: 'home_day_shown', params: { kind: view.member ? 'member' : 'free', card: view.continueTo ? 'continue' : 'none' } });
  }, [view]);

  if (!view) return null;
  return <YourDay data={view} member={view.member} />;
}
