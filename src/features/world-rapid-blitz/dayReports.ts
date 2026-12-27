/**
 * THE REPORTS OF THE FIVE DAYS (owner, 2026-12-26: short, facts first): when a day has a report here its page shows the
 * report in place of the preview, at the same address. The day's entry in route-meta.json is rewritten with it (the
 * heading and the share title are this file's, tested in dayReports.test.ts).
 *
 * Results and standings from the relay (Lichess's broadcast), read after the day's last game; the game facts from the
 * broadcast's moves and clocks, checked with Stockfish. House style: no em dashes, semicolons or colon breaks.
 */
import type { BoardMarks } from '@/components/chess/MarkedBoard';
import type { GameShort } from '@/features/world-championship/RecapShort';
import { HUB_PATH, type DaySlug } from './days';

export interface ReportPhoto {
  src: string;
  width: number;
  height: number;
  /** What it shows, printed under it. */
  alt: string;
  credit: string;
}

export interface ReportSection {
  title: string;
  paragraphs: string[];
  photo?: ReportPhoto;
  board?: BoardMarks & { caption: string };
  /** Games on our board, linked under the text. */
  links?: { label: string; to: string }[];
  /** Our Short of the moment, played beside the text (in place of a board: its cover shows the position). */
  short?: GameShort;
}

export interface StandingRow {
  name: string;
  country: string;
  rating: number;
  points: string;
}

export interface DayReport {
  heading: string;
  standfirst: string;
  photo: ReportPhoto;
  sections: ReportSection[];
  standings: { title: string; note: string; rows: StandingRow[] }[];
  /** What comes next, one paragraph. */
  next: string;
}

const PHOTOS_1 = '/assets/news/world-rapid-blitz-2026-day-1/';

/** A game of the event, opened on our board over the event's page. */
function gameOnHub(roundId: string, gameId: string): string {
  return `${HUB_PATH}#game=${roundId}.${gameId}`;
}

const row = (name: string, country: string, rating: number, points: string): StandingRow => ({ name, country, rating, points });

export const DAY_REPORTS: Partial<Record<DaySlug, DayReport>> = {
  'rapid-day-1': {
    heading: 'World Rapid 2026, Day 1: Sarana Wins All Five',
    standfirst: 'Carlsen is a point behind, and Nepomniachtchi gives away his queen',
    photo: {
      src: `${PHOTOS_1}sarana.webp`,
      width: 1400,
      height: 933,
      alt: 'Alexey Sarana before his last game of the day',
      credit: 'FIDE / Rafal Oleksiewicz',
    },
    sections: [
      {
        title: 'The only perfect score',
        paragraphs: [
          'Alexey Sarana won all five of his games on the first day of the World Rapid in Istanbul. Nobody else among more than 200 players did that. He finished the day by beating two of the favourites with Black, Arjun Erigaisi and Fabiano Caruana.',
          'The game against Arjun was almost lost. Sarana was far behind, gave up a knight, and had 13 seconds on his clock. Arjun still had more than five minutes. Then Arjun moved his queen to the wrong square on move 31, Sarana took a knight, and three moves later it was over.',
        ],
        links: [
          { label: 'Arjun against Sarana', to: gameOnHub('nY5Oc6z5', '4etrlhPv') },
          { label: 'Caruana against Sarana', to: gameOnHub('RCK2444P', 'a7fVj9CW') },
        ],
      },
      {
        title: 'Carlsen is a point behind',
        paragraphs: [
          'Magnus Carlsen won his first three games, then drew with Hans Niemann and Aydin Suleymanli. He has 4 points, the same as Arjun, Caruana and Niemann.',
          'Leon Livaic and Aldiyar Ansat, neither of them a favourite, are ahead of him with 4½. Ansat beat Volodar Murzin, the 2024 champion, in 26 moves.',
        ],
        photo: {
          src: `${PHOTOS_1}carlsen.webp`,
          width: 1400,
          height: 933,
          alt: 'Magnus Carlsen on the first day',
          credit: 'FIDE / Michal Walusza',
        },
      },
      {
        title: 'A free queen',
        paragraphs: [
          'The move of the day came in round 1. Ian Nepomniachtchi put his queen where Andrei Volokitin\'s king could take it. The king took it, and the next move was checkmate.',
          'Nepomniachtchi then won only one of his next four games and has 3 points.',
        ],
        links: [
          { label: 'Nepomniachtchi against Volokitin', to: gameOnHub('NlCPBXB4', 'wvsLILLQ') },
        ],
        short: {
          id: 'M7PWOVlPQ_E',
          title: 'Nepo\u2019s free queen. What could go wrong?',
          description: 'Ian Nepomniachtchi gave away his queen in round 1 of the World Rapid Championship 2026. One move later it was checkmate.',
          poster: '/assets/shorts/world-rapid-2026-nepo-queen-poster.webp',
          uploaded: '2026-12-26T09:13:51-08:00',
          duration: 'PT12S',
        },
      },
      {
        title: 'The women',
        paragraphs: [
          'Tan Zhongyi, Nana Dzagnidze, Song Yuxin and Mariam Mkrtchyan won all four of their games. Mkrtchyan, rated 2175, beat Koneru Humpy, twice the world rapid champion.',
          'Aleksandra Goryachkina, who defends the title, has 2½.',
        ],
        photo: {
          src: `${PHOTOS_1}mkrtchyan-koneru.webp`,
          width: 1400,
          height: 933,
          alt: 'Mariam Mkrtchyan, on the left, against Koneru Humpy',
          credit: 'FIDE / Michal Walusza',
        },
        links: [{ label: 'Mkrtchyan against Koneru', to: gameOnHub('gdjUKCRw', 'ONimban6') }],
      },
    ],
    standings: [
      {
        title: 'Open, after 5 of 13 rounds',
        note: 'Everyone with 4 points or more. Players on the same score are in order of rating.',
        rows: [
          row('Alexey Sarana', 'SRB', 2681, '5'),
          row('Leon Livaic', 'CRO', 2528, '4½'),
          row('Aldiyar Ansat', 'KAZ', 2484, '4½'),
          row('Magnus Carlsen', 'NOR', 2792, '4'),
          row('Arjun Erigaisi', 'IND', 2741, '4'),
          row('Praggnanandhaa R', 'IND', 2728, '4'),
          row('Fabiano Caruana', 'USA', 2701, '4'),
          row('Maxime Vachier-Lagrave', 'FRA', 2695, '4'),
          row('Hans Niemann', 'USA', 2694, '4'),
          row('Denis Lazavik', 'BLR', 2626, '4'),
          row('Aravindh Chithambaram', 'IND', 2612, '4'),
          row('Nils Grandelius', 'SWE', 2611, '4'),
          row('Raunak Sadhwani', 'IND', 2597, '4'),
          row('Bu Xiangzhi', 'CHN', 2581, '4'),
          row('Aydin Suleymanli', 'AZE', 2581, '4'),
          row('Lev Zverev', 'FIDE', 2455, '4'),
        ],
      },
      {
        title: 'Women, after 4 of 11 rounds',
        note: 'Everyone with 3½ points or more. Players on the same score are in order of rating.',
        rows: [
          row('Tan Zhongyi', 'CHN', 2502, '4'),
          row('Nana Dzagnidze', 'GEO', 2391, '4'),
          row('Song Yuxin', 'CHN', 2343, '4'),
          row('Mariam Mkrtchyan', 'ARM', 2175, '4'),
          row('Alexandra Kosteniuk', 'SUI', 2431, '3½'),
          row('Mariya Muzychuk', 'UKR', 2423, '3½'),
          row('Vaishali Rameshbabu', 'IND', 2391, '3½'),
          row('Vantika Agrawal', 'IND', 2318, '3½'),
          row('Gulrukhbegim Tokhirjonova', 'UZB', 2275, '3½'),
          row('Nilufarkhon Imomkuzieva', 'UZB', 2084, '3½'),
        ],
      },
    ],
    next: 'On Sunday the open section plays rounds 6 to 9 and the women play rounds 5 to 8. The first games start at 14:00 in Istanbul, which is 11:00 UTC.',
  },
};
