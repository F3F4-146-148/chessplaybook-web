import { lazy, Suspense, useEffect, useState } from 'react';
import { RouteHeading } from '@/components/RouteHeading';
import { highFetchPriority } from '@/lib/fetchPriority';
import { HOME_DAY_LIVE } from '@/design/designFlags';
import { HomeReviewBox, HomeReviewLink } from './HomeReview';
import { HomeDaily } from './HomeDaily';
import { returningVisit } from './homeDayVisit';
import { heroSizes, heroSrc, heroSrcSet } from './homeAssets';

/** The homepage's page width: the nav and footer's 1680px in v2 (index.css). */
export const HOME_WRAP = 'mx-auto w-full max-w-[1680px] px-4 sm:px-6 lg:px-[3.5vw]';

/*
  THE HERO (#662). Desktop (layout B3, owner 2026-12-02): today's position on the left in a glass card, the title
  above the Master standing beside it, the castle photo on its own on the right. Phone: a short title over the top of the
  castle, then the same card with the Master leaning over it (owner, 2026-12-02).

  The heights are fixed per screen size so the board loading in does not move anything (`home-hero` in index.css).
  The `<h1>` is still RouteHeading's, from route-meta.json, the one source the <title>, the prerender and the ads share.
*/
/* "Your day" (#662 Phase D): the column's code loads only for a returning visitor, after the page is shown. */
const YourDaySlot = lazy(() => import('./YourDay'));

/** What the site is, in one sentence with its name (owner, 2026-12-29): beside the title on desktop, under the board card on a phone. */
const WHAT_WE_ARE = 'Chess Playbook helps you get better at chess: solve puzzles, learn openings, have your games reviewed and play against a computer that plays like a person.';

export function HomeHero() {
  // Never at first render: the built page has no "Your day", so the takeover matches it; filled in just after.
  const [day, setDay] = useState(false);
  useEffect(() => {
    if ((HOME_DAY_LIVE || import.meta.env.DEV) && returningVisit(import.meta.env.DEV)) setDay(true);
  }, []);
  return (
    <section className="home-hero relative isolate overflow-hidden">
      <img
        src={heroSrc(1200)}
        srcSet={heroSrcSet()}
        sizes={heroSizes()}
        alt="Wooden chess pieces in front of a castle at sunset"
        aria-hidden
        className="home-hero-photo v2-stage-img"
        {...highFetchPriority(true)}
      />
      {/* LIGHT: "Morning", the board pages' light picture, in the photo's box (owner, 2026-12-04: the homepage follows
          the theme too). A CSS background (index.css, `.home-hero-photo-light`), fetched only in light. */}
      <div className="home-hero-photo-light" aria-hidden />
      <div className="home-hero-shade" aria-hidden />

      <div className={`${HOME_WRAP} home-hero-grid relative`}>
        <div className="home-hero-title">
          <RouteHeading routeKey="" variant="hero" hideBody />
          <p className="home-hero-sub">{WHAT_WE_ARE}</p>
          <div className="home-hero-chips">
            <HomeReviewLink className="home-review-in-title" />
            <span className="home-chip">A new position every day</span>
            <span className="home-chip">Free, no sign-up</span>
          </div>
        </div>

        <div className="yd-slot">
          {day && <Suspense fallback={null}><YourDaySlot /></Suspense>}
        </div>

        <div className="home-hero-board">
          <HomeReviewLink className="home-review-by-master" />
          <img
            src="/assets/master-v1/master-thinking-half-300.webp"
            alt="The Master, thinking"
            aria-hidden
            width={150}
            height={150}
            className="home-master-lean"
            loading="lazy"
            decoding="async"
          />
          <div className="home-glass">
            <HomeDaily />
          </div>
        </div>
        <p className="home-hero-what">{WHAT_WE_ARE}</p>
        {/* Desktop: the Master standing beside the board card, gesturing to it (owner, 2026-12-02, layout B3). Hidden
            on phones, where he leans over the card; lazy, so a phone never downloads it. */}
        <img
          src="/assets/master-v4/master-presenting-half-600.webp"
          alt="The Master"
          aria-hidden
          width={600}
          height={600}
          className="home-master-stand"
          loading="lazy"
          decoding="async"
        />
        <HomeReviewBox />
      </div>
      {/* The end of the hero: the built homepage asks the browser not to paint before it has arrived
          (`<link rel="expect" blocking="render">`, generate-route-html.cjs), so the first paint is the whole hero. */}
      <span id="home-stage-end" hidden />
    </section>
  );
}
