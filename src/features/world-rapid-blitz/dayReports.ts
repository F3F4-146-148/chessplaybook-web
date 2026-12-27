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
const PHOTOS_2 = '/assets/news/world-rapid-blitz-2026-day-2/';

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
  'rapid-day-2': {
    heading: 'World Rapid 2026, Day 2: Carlsen Escapes Against Praggnanandhaa',
    standfirst: 'Six players share the lead with four rounds to go, and two of them are from India',
    photo: {
      src: `${PHOTOS_2}praggnanandhaa.webp`,
      width: 1400,
      height: 933,
      alt: 'Praggnanandhaa on the second day',
      credit: 'FIDE / Michal Walusza',
    },
    sections: [
      {
        title: 'One move from beating Carlsen',
        paragraphs: [
          'In the last round of the day Praggnanandhaa had Magnus Carlsen beaten. It was a rook ending, and on move 42 Carlsen pushed his f-pawn, which loses.',
          'There was one winning move, the king to f1. Praggnanandhaa had 16 seconds on his clock and pushed his own pawn to b7 instead. Carlsen found the only answer, f3, and the game was drawn.',
        ],
        board: {
          fen: '1R6/6k1/1P6/6p1/5p2/4P3/1r3P2/4K3 w - - 0 43',
          lastMove: ['f5', 'f4'],
          arrows: [['e1', 'f1']],
          caption: 'White to play. Only 43.Kf1 wins',
        },
        links: [{ label: 'Praggnanandhaa against Carlsen', to: gameOnHub('sAGCqd0u', 'RwTPAscR') }],
        photo: {
          src: `${PHOTOS_2}carlsen.webp`,
          width: 1400,
          height: 933,
          alt: 'Magnus Carlsen on the second day',
          credit: 'FIDE / Michal Walusza',
        },
      },
      {
        title: 'India against India for the lead',
        paragraphs: [
          'Arjun Erigaisi and Praggnanandhaa both won with Black in round 7 and led the tournament together. In round 8 they had to play each other. Arjun gave up a bishop on move 15 to open up the black king, and they played on until only the two kings were left on the board.',
          'The draw let Carlsen and Fabiano Caruana catch them. Arjun then drew with Caruana, and all four have 7 points from nine games.',
        ],
        links: [
          { label: 'Arjun against Praggnanandhaa', to: gameOnHub('HJeQ24fb', 'ni79hSVf') },
          { label: 'Leon Livaic against Arjun', to: gameOnHub('K5DSIpsb', 'JvPXJoOy') },
        ],
        photo: {
          src: `${PHOTOS_2}arjun.webp`,
          width: 1400,
          height: 933,
          alt: 'Arjun Erigaisi on the second day',
          credit: 'FIDE / Michal Walusza',
        },
      },
      {
        title: 'The other two leaders',
        paragraphs: [
          'Khagan Ahmad of Azerbaijan is an International Master rated 2437, and he has not lost a game. In the last round he beat Pranesh M.',
          'Marc\'Andria Maurizzi of France lost two of his first three games, one of them to Ahmad. He has won all six since, the last two against Levon Aronian and Vladislav Artemiev.',
          'Alexey Sarana, who won all five games on the first day, lost to Livaic and drew the other three. He is half a point behind the leaders.',
        ],
        links: [
          { label: 'Artemiev against Maurizzi', to: gameOnHub('sAGCqd0u', 'Rl0dIVoW') },
          { label: 'Ahmad against Pranesh', to: gameOnHub('sAGCqd0u', '844qhYTi') },
        ],
      },
      {
        title: 'The women',
        paragraphs: [
          'Kateryna Lagno has won six games in a row and leads alone, with 7 points from eight games. In the last round she beat Nana Dzagnidze, who was half a point ahead of her. A round earlier Dzagnidze had been losing to Zhu Jiner and won.',
          'Koneru Humpy, twice the world rapid champion, is half a point behind Lagno. She checkmated Song Yuxin with the king in the middle of the board.',
          'Velpula Sarayu of India is rated 1986 and is unbeaten after eight games. She has drawn with Aleksandra Goryachkina, who defends the title, and with Harika Dronavalli and Anna Muzychuk.',
        ],
        photo: {
          src: `${PHOTOS_2}dzagnidze-song.webp`,
          width: 1400,
          height: 933,
          alt: 'Nana Dzagnidze and Song Yuxin in round 6',
          credit: 'FIDE / Michal Walusza',
        },
        links: [
          { label: 'Dzagnidze against Lagno', to: gameOnHub('t2ltArlh', 'q4xTZRwv') },
          { label: 'Koneru against Song', to: gameOnHub('t2ltArlh', 'J4UMyInP') },
        ],
      },
    ],
    standings: [
      {
        title: 'Open, after 9 of 13 rounds',
        note: 'Everyone with 6½ points or more. Players on the same score are in order of rating.',
        rows: [
          row('Magnus Carlsen', 'NOR', 2792, '7'),
          row('Arjun Erigaisi', 'IND', 2741, '7'),
          row('Praggnanandhaa R', 'IND', 2728, '7'),
          row('Fabiano Caruana', 'USA', 2701, '7'),
          row('Marc\'Andria Maurizzi', 'FRA', 2591, '7'),
          row('Khagan Ahmad', 'AZE', 2437, '7'),
          row('Nodirbek Abdusattorov', 'UZB', 2701, '6½'),
          row('Jeffery Xiong', 'USA', 2694, '6½'),
          row('Alexey Sarana', 'SRB', 2681, '6½'),
          row('Bogdan-Daniel Deac', 'ROU', 2609, '6½'),
          row('Maxim Matlakov', 'RUS', 2604, '6½'),
          row('Pranav V', 'IND', 2594, '6½'),
          row('Bu Xiangzhi', 'CHN', 2581, '6½'),
        ],
      },
      {
        title: 'Women, after 8 of 11 rounds',
        note: 'Everyone with 6 points or more. Players on the same score are in order of rating.',
        rows: [
          row('Kateryna Lagno', 'RUS', 2412, '7'),
          row('Koneru Humpy', 'IND', 2431, '6½'),
          row('Mariya Muzychuk', 'UKR', 2423, '6½'),
          row('Polina Shuvalova', 'FIDE', 2423, '6½'),
          row('Nana Dzagnidze', 'GEO', 2391, '6½'),
          row('Tan Zhongyi', 'CHN', 2502, '6'),
          row('Lei Tingjie', 'CHN', 2488, '6'),
          row('Alexandra Kosteniuk', 'SUI', 2431, '6'),
          row('Nino Batsiashvili', 'GEO', 2409, '6'),
          row('Gulrukhbegim Tokhirjonova', 'UZB', 2275, '6'),
        ],
      },
    ],
    next: 'Both titles are decided on Monday. The open section plays rounds 10 to 13 and the women play rounds 9 to 11, with a playoff if first place is shared. The first games start at 14:00 in Istanbul, which is 11:00 UTC.',
  },
};
