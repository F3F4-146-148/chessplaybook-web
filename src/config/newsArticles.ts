/**
 * The editorial news list — SINGLE SOURCE.
 *
 * Consumed by `/news` (the full index) and by `NewsTeaser` (the homepage
 * teaser, which takes the newest few). Before this module existed the two kept
 * their own copies and the homepage teaser silently went four months stale,
 * missing the four most recent articles.
 *
 * Ordering is newest-first and is the display order in both places.
 *
 * Relationship to `route-meta.json`: that file remains the single source of
 * page *metadata* (title/description/OG/schema, rendered by `SeoHead` and baked
 * into the prerendered HTML). This file holds the *editorial* fields metadata
 * does not carry — category, card excerpt, card image. `newsArticles.test.ts`
 * asserts every entry here has a matching route-meta entry, so adding an
 * article to one and not the other fails the build rather than drifting.
 */

import { PUBLISHED_RECAPS, recapPath } from '@/features/world-championship/recaps/recaps';

export interface NewsArticle {
  /** Route path, and the key by which route-meta is cross-checked (minus the leading slash). */
  href: string;
  category: string;
  title: string;
  excerpt: string;
  /** Human-readable publication date, as displayed on the cards. */
  date: string;
  image: string;
  /** A tall version for the card's narrow column from the `sm` width up (the recaps, 2026-11-24); else `image`. */
  cardImage?: string;
}

export const TATA_STEEL_PATH = '/tata-steel-chess-tournament';

/** The match's game recaps, newest first (2026-11-23): each published recap is listed with no line here. */
const recapArticles: NewsArticle[] = [...PUBLISHED_RECAPS].reverse().map((r) => ({
  category: 'World Championship 2026',
  title: r.title,
  excerpt: r.lead,
  date: r.dateLabel,
  href: recapPath(r),
  image: r.photo?.src ?? '/assets/news/title-matches-2026/geneva-jet-deau.webp',
  cardImage: r.cardImage,
}));

export const newsArticles: NewsArticle[] = [
  // The event's days, newest first, live or reported: dayReports.test.ts fails when one of them is not here.
  {
    category: 'World Rapid and Blitz 2026',
    title: 'World Blitz 2026, Day 2: Live, the Last Rounds and the Knockout',
    excerpt: 'Both blitz titles are decided on 30 December. The leaders, the results and both finals, updated through the day.',
    date: '30 December 2026',
    href: '/news/world-rapid-blitz-2026/blitz-day-2',
    image: '/assets/news/world-rapid-blitz-2026-day-4/carlsen-praggnanandhaa.webp',
  },
  {
    category: 'World Rapid and Blitz 2026',
    title: 'World Blitz 2026, Day 1: Niemann Leads After Carlsen Misses a Win',
    excerpt: 'Carlsen had a win against the leader and drew. Song Yuxin leads the women, and an 11-year-old is second.',
    date: '29 December 2026',
    href: '/news/world-rapid-blitz-2026/blitz-day-1',
    image: '/assets/news/world-rapid-blitz-2026-day-4/niemann.webp',
  },
  {
    category: 'World Rapid and Blitz 2026',
    title: 'World Rapid 2026, Day 3: Pranav V and Lei Tingjie Are the Champions',
    excerpt:
      'Pranav beats Praggnanandhaa in the last round. Carlsen is half a point behind, and Lagno misses the draw that would have won her the women\'s title.',
    date: '28 December 2026',
    href: '/news/world-rapid-blitz-2026/rapid-day-3',
    image: '/assets/news/world-rapid-blitz-2026-day-3/pranav.webp',
  },
  {
    category: 'World Rapid and Blitz 2026',
    title: 'World Rapid 2026, Day 2: Carlsen Escapes Against Praggnanandhaa',
    excerpt:
      'Praggnanandhaa was one move from beating Carlsen. Six players share the lead, two of them from India, and Lagno leads the women.',
    date: '27 December 2026',
    href: '/news/world-rapid-blitz-2026/rapid-day-2',
    image: '/assets/news/world-rapid-blitz-2026-day-2/praggnanandhaa.webp',
  },
  {
    category: 'World Rapid and Blitz 2026',
    title: 'World Rapid 2026, Day 1: Sarana Wins All Five',
    excerpt:
      'Sarana beats Arjun and Caruana with Black, Carlsen is a point behind, and Nepomniachtchi gives away his queen.',
    date: '26 December 2026',
    href: '/news/world-rapid-blitz-2026/rapid-day-1',
    image: '/assets/news/world-rapid-blitz-2026-day-1/sarana.webp',
  },
  // The tournament's own page is its preview (owner, 2026-12-27): there is no separate article.
  {
    category: 'Tata Steel 2027',
    title: 'Tata Steel Chess 2027 in Wijk aan Zee',
    excerpt:
      'Masters, Challengers and the amateurs play in one hall by the dunes from 16 to 31 January. The schedule, both line-ups and the story since 1938.',
    date: '22 December 2026',
    href: TATA_STEEL_PATH,
    image: '/assets/images/tata-steel-v1/amateurs-hall-800.webp',
  },
  // Growth W3 A3: the date is the deploy day (set it then, here and in route-meta's datePublished).
  {
    category: 'World Rapid and Blitz 2026',
    title: 'World Rapid and Blitz 2026: Four Titles, and Carlsen Defends Both',
    excerpt:
      'Four world titles in five days in Istanbul. The format, the schedule, the favourites, and Carlsen\'s record of six rapid and eight blitz titles since 2012.',
    date: '12 December 2026',
    href: '/news/world-rapid-blitz-2026-preview',
    image: '/assets/images/champions/carlsen-v1/hero-960.webp',
  },
  // Growth W2: the match conclusion. The date is the deploy day (set it then, here and in route-meta's datePublished).
  {
    category: 'World Championship 2026',
    title: 'Sindarov\'s Match: Pressure, Youth and a Champion Who Wants More',
    excerpt:
      'The youngest title match in history, played without a war. What decided Geneva, Sindarov\'s best moments, what Gukesh must fix, and the road to 2028.',
    date: '12 December 2026',
    href: '/news/world-championship-2026-conclusion',
    image: '/assets/news/wch-2026-conclusion/sindarov-trophy.webp',
  },
  ...recapArticles,
  {
    category: 'Title Match Build-up',
    title: 'Geneva, 24 November: The World Championship Schedule',
    excerpt:
      'The match was played in Cologny, Geneva, from 24 November to 10 December. Sindarov beat Gukesh 7½-5½. The venue, the schedule and the prize fund.',
    date: '29 July 2026',
    href: '/news/world-championship-2026-geneva',
    image: '/assets/news/title-matches-2026/geneva-jet-deau.webp',
  },
  {
    category: 'Title Match Build-up',
    title: 'Vaishali vs Ju Wenjun: The Reign and the Underdog',
    excerpt:
      "Ju Wenjun has not lost a title match in eight years and just produced her most dominant defense. Vaishali has never beaten her in classical - and just won the Candidates as the lowest-rated player in the field. The women's title match, previewed.",
    date: '27 July 2026',
    href: '/news/vaishali-ju-wenjun-title-match',
    image: '/assets/news/title-matches-2026/vaishali-ju-wenjun.webp',
  },
  {
    category: 'Title Match Build-up',
    title: 'The Champion Is Ranked 26th: Sindarov vs Gukesh, Head-to-Head',
    excerpt:
      'The challenger is the world number 4. The reigning World Champion is 26th, has lost 91 points from his peak, and just finished last and winless at home in Chennai. Every game they have played, and the uncomfortable question underneath it.',
    date: '27 July 2026',
    href: '/news/sindarov-gukesh-head-to-head',
    image: '/assets/news/title-matches-2026/sindarov-portrait.webp',
  },
  {
    category: 'Tournament Conclusion',
    title: 'The Tournament Nobody Else Turned Up To: Candidates 2026 Conclusions',
    excerpt:
      "Sindarov's record 10/14, unbeaten across fourteen rounds, and Vaishali winning the women's section as the lowest-rated player in the field — who delivered in Paphos, who did not, and where both tournaments turned.",
    date: '25 July 2026',
    href: '/news/candidates-2026-conclusion',
    image: '/assets/news/candidates-2026-conclusion/sindarov-champion.webp',
  },
  {
    category: 'Round Recap',
    title: 'A Star Is Born: Sindarov and Caruana Surge Clear',
    excerpt:
      'Sindarov demolishes Praggnanandhaa with a masterpiece sacrifice in the QGD, Caruana crushes Wei Yi in just 19 moves. The two co-leaders pull a full point clear of the field.',
    date: '31 March 2026',
    href: '/news/candidates-2026-round-3',
    image: '/assets/news/candidates-2026-r3/sindarov.webp',
  },
  {
    category: 'Round Recap',
    title: 'Fireworks in Paphos: Three Decisive Games Ignite the Candidates',
    excerpt:
      'Caruana stuns Nakamura in an 83-move epic, Praggnanandhaa dismantles Giri with flawless precision, and Sindarov downs Esipenko. An explosive Round 1.',
    date: '29 March 2026',
    href: '/news/candidates-2026-round-1',
    image: '/assets/news/candidates-2026-r1/caruana-nakamura.webp',
  },
  {
    category: 'Tournament',
    title: "Eight Queens, One Crown: Women's Candidates 2026",
    excerpt:
      "Eight of the world's strongest women compete in Cyprus for the right to challenge Women's World Champion Ju Wenjun. Player profiles, the Humpy withdrawal controversy, and Round 1 pairings.",
    date: '29 March 2026',
    href: '/news/candidates-2026-women',
    image: '/assets/news/candidates-2026-women/zhu.webp',
  },
  {
    category: 'Tournament',
    title: 'The Road to the Crown: FIDE Candidates 2026 in Cyprus',
    excerpt:
      'Eight elite grandmasters competed in Paphos for the right to challenge Gukesh, then World Champion. The full preview from before the event, with player profiles, betting odds, Round 1 pairings, and expert predictions.',
    date: '24 March 2026',
    href: '/news/candidates-2026',
    image: '/assets/news/candidates-2026/caruana.webp',
  },
];

// `latestArticles()` fed the homepage NewsTeaser, which was removed on
// 2026-08-02 when the homepage became a six-card chooser. /news renders the
// full list, so nothing needs a "newest n" slice any more.
