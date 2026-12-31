import { openConsentSettings } from "@/services/consent";
import { startTransition, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Youtube } from 'lucide-react';
import { COMPANY } from '@/config/company';
import { YOUTUBE_CHANNEL_URL } from '@/config/social';
import { androidAppUrl, PLAY_BADGE } from '@/config/androidApp';
import { logGA4Event } from '@/services/analytics';

/**
 * The SITE footer, rendered once by the content layout route (#72).
 *
 * `data-site-footer` marks it, for the same reason `[data-nav-row]` marks the
 * bar: a probe counting `<footer>` elements cannot tell this apart from an
 * article's own closing note, which is valid HTML and which `/news/candidates-2026`
 * legitimately has. Counting bare tags reported two footers on that page and it
 * was the probe that was wrong.
 */
export const Footer = () => {
  // Prerender plan A4: the build's year first (the same in the built page and the browser's first render), today's after.
  const [currentYear, setCurrentYear] = useState<number>(() => (typeof __BUILD_YEAR__ !== 'undefined' ? __BUILD_YEAR__ : new Date().getFullYear()));
  // a transition, held until a built page is taken over (see ThemeProvider)
  useEffect(() => { startTransition(() => setCurrentYear(new Date().getFullYear())); }, []);

  const footerSections = [
    {
      title: "Play",
      links: [
        { label: "Play Online", to: "/play-online" },
        { label: "Play vs Computer", to: "/play" },
        // Guided games are /play with the Master's help switched on, its default (owner, 2026-12-12: list them).
        { label: "Guided Games", to: "/play" },
        { label: "Puzzle Training", to: "/puzzles" },
        { label: "Champion Challenge", to: "/champion-challenge" },
        { label: "Leaderboard", to: "/leaderboard" },
      ],
    },
    {
      // "Events", not "Watch" (2026-12-12, FOOTER_UPDATE_ANALYSIS): the column holds the cycle explainer and the
      // archives too. The Rapid and Blitz link points at the event's hub (W3, live from 2026-12-14).
      title: "Events",
      links: [
        { label: "World Championship 2026", to: "/world-championship-2026" },
        { label: "Championship Cycle", to: "/world-championship-cycle" },
        { label: "Rapid & Blitz 2026", to: "/world-rapid-blitz-championship" },
        { label: "Live Events", to: "/live-events" },
        { label: "Candidates 2026", to: "/candidates-2026" },
        { label: "World Cup 2025", to: "/world-cup-2025" },
        { label: "Tata Steel India 2027", to: "/events/tata-steel-chess-india" },
        { label: "Tata Steel 2027", to: "/tata-steel-chess-tournament" },
        { label: "Tata Steel History", to: "/tata-steel-chess-tournament/history" },
      ],
    },
    {
      // The header's Champions menu, as footer links (2026-12-12). The single story pages are reached from
      // Champion Stories, so the footer does not grow with each new story.
      title: "Champions",
      links: [
        { label: "World Champions", to: "/champions/list" },
        { label: "Champion Stories", to: "/champions/stories" },
        { label: "Rapid Champions", to: "/champions/rapid" },
        { label: "Blitz Champions", to: "/champions/blitz" },
      ],
    },
    {
      title: "Learn",
      links: [
        { label: "Opening Trainer", to: "/openings" },
        { label: "Explain a Position", to: "/explain" },
        { label: "Free Game Review", to: "/game-review" },
        { label: "Game Review Guides", to: "/guides" },
        { label: "Review Chess.com Games Free", to: "/guides/review-chess-com-games-free" },
        { label: "What Is a Good Accuracy?", to: "/guides/what-is-a-good-accuracy-in-chess" },
        { label: "Blunder, Mistake, Inaccuracy", to: "/guides/blunder-mistake-inaccuracy" },
        { label: "Analysis Board", to: "/analysis" },
        { label: "News & Articles", to: "/news" },
      ],
    },
    {
      title: "About",
      links: [
        { label: "Premium", to: "/premium" },
        { label: "Contact", to: "/contact" },
        { label: "Credits", to: "/credits" },
        { label: "Privacy Policy", to: "/privacy" },
        { label: "Terms of Service", to: "/terms" },
        { label: "Refund Policy", to: "/refund-policy" },
      ],
    },
  ];

  return (
    <footer data-site-footer className="border-t border-border/50 mt-auto">
      <div data-footer-container className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {/* The brand, then the link columns (2026-12-12, FOOTER_UPDATE_ANALYSIS section 4). Columns are sized to
            their longest label, never equal fractions, so no label wraps from 1024 (the widest five need 804px):
            from 1280 the brand sits beside them in one row, 1024-1279 above them with the five in one row,
            768-1023 above them in rows of three, phones two columns from sm and one below. */}
        <div className="mb-10 flex flex-col gap-8 xl:flex-row xl:gap-12">
          {/* Brand column */}
          <div className="xl:w-[16rem] xl:shrink-0">
            {/*
              THE BRAND SITS ON THE COLUMN TITLES' LINE (owner, 2026-08-15: *"move
              the logo and the king crown icon at the bottom of the page a bit
              higher so it will be aligned with the rest of the titles"*).

              Both rows START at the same y — measured 373 — so nothing was
              mis-stacked. What differs is the ROW HEIGHT: the brand is an 18px
              wordmark centred in a 32px tile, while `Play`, `Watch`, `Learn` and
              `About` are a 20px line. Equal tops, unequal heights, so the
              wordmark's centre lands 6px below theirs and the eye reads the whole
              brand as dropped.

              An OPTICAL correction, which is why it is a negative margin rather
              than a layout change: the tile has to keep its size, and aligning
              the two centres is exactly what "aligned with the titles" means when
              one row is taller than the other. `xl:` only (2026-12-12): below it the
              brand sits above the columns and there is nothing beside it to align to.
            */}
            <Link to="/" className="flex items-center gap-2 mb-4 xl:-mt-1.5">
              <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <span className="text-sm">&#9812;</span>
              </div>
              <span translate="no" className="font-playfair font-bold text-lg text-foreground">Chess Playbook</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Your complete chess platform for playing, watching, and learning.
            </p>
            {/* The channel's videos (2026-11-25): a link a visitor can find on every page, counted. */}
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => logGA4Event({ name: 'social_link_clicked', params: { network: 'youtube', from: 'footer' } })}
              className="mt-3 inline-flex items-center gap-2 min-h-[36px] py-1 text-sm text-muted-foreground hover:text-link transition-colors"
            >
              <Youtube className="h-4 w-4" aria-hidden />
              Watch us on YouTube
            </a>
            {/* The Android app (2026-12-23). Google's own badge, unchanged, with the clear space it asks for. */}
            <a
              href={androidAppUrl('footer')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => logGA4Event({ name: 'android_app_clicked', params: { from: 'footer' } })}
              className="mt-3 block w-fit rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <img src={PLAY_BADGE.src} alt="Get it on Google Play" width={PLAY_BADGE.width} height={PLAY_BADGE.height} loading="lazy" decoding="async" className="h-11 w-auto" />
            </a>
          </div>

          {/* Link columns */}
          <div className="grid flex-1 grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 md:grid-cols-3 lg:grid-cols-[repeat(5,auto)] lg:justify-between">
          {footerSections.map((section) => (
            <div key={section.title}>
              {/* Not a heading (2026-12-10, SEO analysis S3): "Play", "Learn" on every page tell search engines
                  nothing about the page and outnumbered its real section headings. The list keeps its name for
                  screen readers through aria-labelledby. */}
              <p id={`footer-${section.title.toLowerCase()}`} className="font-semibold text-foreground text-sm mb-4">{section.title}</p>
              <ul aria-labelledby={`footer-${section.title.toLowerCase()}`} className="space-y-0.5 sm:space-y-1">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      /* Every footer link is counted (2026-12-12), and Premium also with the other ways to it (#467 B6). */
                      onClick={() => {
                        logGA4Event({ name: 'footer_link_clicked', params: { to: link.to } });
                        if (link.to === '/premium') logGA4Event({ name: 'premium_link_clicked', params: { from: 'footer' } });
                      }}
                      className="inline-flex items-center min-h-[36px] py-1 text-sm text-muted-foreground hover:text-link transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-muted-foreground text-sm">
            &copy; {currentYear} {COMPANY.legalName.replace(/\.$/, '')}. All rights reserved.
            <span className="mt-1 block text-xs">Google Play and the Google Play logo are trademarks of Google LLC.</span>
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <button type="button" onClick={openConsentSettings} className="hover:text-link transition-colors">Cookie settings</button>
            <a
              href="https://github.com/F3F4-146-148/chessplaybook-web"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-link transition-colors"
            >
              Source code
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
