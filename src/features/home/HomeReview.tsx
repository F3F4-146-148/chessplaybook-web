import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { logGA4Event } from '@/services/analytics';
import { SITE_NAME, rememberedPlayer, usernameProblem, type PlayerSite } from '@/features/game-review/playerSite';

/*
  GAME REVIEW AT THE TOP OF THE HOME PAGE (#1319, owner 2026-12-29; the co-founder's idea, Fable and Codex asked): everyone who
  lands here sees this place, and it said nothing about the review. The daily puzzle stays.

  Two forms, one shown at a time (index.css, `.home-review*`), each in room the hero already had, so nothing moves:
  the box beside the standing Master on a wide window, and one button where there is no room for it (a phone: beside the
  Master's head, above the board; a narrow desktop window, or "Your day" on screen: in the title's row of chips).
  Judged after 4 weeks: 10 people using it and 5 finished reviews keep it, under 5 take it out.
*/

/** One button to the review page. */
export function HomeReviewLink({ className }: { className: string }) {
  return (
    <Link
      to="/game-review"
      className={`home-review-link ${className}`}
      onClick={() => logGA4Event({ name: 'home_section_click', params: { section: 'review', to: '/game-review', position: 0 } })}
    >
      Review your last game
      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
    </Link>
  );
}

/** Site and username; the review page opens with that player's games listed. */
export function HomeReviewBox() {
  const navigate = useNavigate();
  const [site, setSite] = useState<PlayerSite>('chesscom');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  // After the first render: the built page knows nobody, so the takeover matches it.
  useEffect(() => {
    const p = rememberedPlayer();
    if (p) { setSite(p.site); setUsername(p.username); }
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const name = username.trim();
    const problem = usernameProblem(site, name);
    if (problem) { setError(problem); return; }
    logGA4Event({ name: 'home_review_submitted', params: { site } });
    navigate('/game-review', { state: { player: { site, username: name } } });
  };

  return (
    <form className="home-glass home-review" onSubmit={submit} noValidate>
      <h2 className="home-review-title font-playfair">Review your last game</h2>
      {/* What is wrong with the name is said in this line's place, two lines high always: the box never grows, so a press
          never moves it (owner, 2026-12-29; `scripts/verify-no-jump.mjs`). */}
      <p id="home-review-error" role={error ? 'alert' : undefined} className="home-review-line">
        {error ? <strong>{error}</strong> : 'See each mistake and the better move, explained. Free, no account.'}
      </p>
      <div className="player-games-sites" role="radiogroup" aria-label="Site">
        {(['chesscom', 'lichess'] as const).map((s) => (
          <button key={s} type="button" role="radio" aria-checked={site === s}
            className={`player-games-site${site === s ? ' is-on' : ''}`} onClick={() => { setSite(s); setError(null); }}>
            {SITE_NAME[s]}
          </button>
        ))}
      </div>
      <label htmlFor="home-review-username" className="sr-only">Your {SITE_NAME[site]} username</label>
      <input
        id="home-review-username" value={username} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={30}
        onChange={(e) => { setUsername(e.target.value); setError(null); }}
        placeholder={`Your ${SITE_NAME[site]} username`} className="game-review-input home-review-input"
        aria-invalid={!!error} aria-describedby={error ? 'home-review-error' : undefined}
      />
      <button type="submit" className="home-btn home-btn-gold">Show my games</button>
    </form>
  );
}
