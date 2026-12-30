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
  /** Who won, or who is leading, with the scores, before anything else. The event's page says it too, with `more` as the link's words. */
  winners?: { question: string; answers: string[]; more?: string };
  photo: ReportPhoto;
  sections: ReportSection[];
  standings: { title: string; note: string; rows: StandingRow[] }[];
  /** What comes next, one paragraph. */
  next: string;
}

const PHOTOS_1 = '/assets/news/world-rapid-blitz-2026-day-1/';
const PHOTOS_2 = '/assets/news/world-rapid-blitz-2026-day-2/';
const PHOTOS_3 = '/assets/news/world-rapid-blitz-2026-day-3/';
const PHOTOS_4 = '/assets/news/world-rapid-blitz-2026-day-4/';
const PHOTOS_5 = '/assets/news/world-rapid-blitz-2026-day-5/';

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
  'rapid-day-3': {
    heading: 'World Rapid 2026, Day 3: Pranav V and Lei Tingjie Are the Champions',
    standfirst: 'Pranav beats Praggnanandhaa in the last round, and Lagno misses a draw that would have made her the champion',
    winners: {
      question: 'Who won the World Rapid 2026?',
      answers: [
        'Pranav V of India won the World Rapid Championship 2026 in Istanbul on 28 December. He scored 10 points from 13 games, half a point more than six players, Magnus Carlsen among them.',
        'Lei Tingjie of China won the women\'s World Rapid Championship with 9 points from 11 games, half a point ahead of Kateryna Lagno.',
      ],
    },
    photo: {
      src: `${PHOTOS_3}pranav.webp`,
      width: 1400,
      height: 933,
      alt: 'Pranav V on the last day',
      credit: 'FIDE / Michal Walusza',
    },
    sections: [
      {
        title: 'Who Pranav V is',
        paragraphs: [
          'Pranav V is twenty years old and comes from India. He became a grandmaster in 2022 and won the World Junior Championship in 2025. In Istanbul he was rated 2594, and 44 players in the tournament were rated higher.',
          'He is the world rapid champion with 10 points from thirteen games, and he did not lose one. He is the first player from India to win the open title since Viswanathan Anand in 2017.',
          'For two days there was little to notice. After seven rounds he had 4½ points and five draws, all of them against players rated below 2520. Then he won five of his last six games. Three of those wins came on the last day, and they decided the tournament.',
        ],
      },
      {
        title: 'Checkmate against Ponomariov',
        paragraphs: [
          'At the start of the day Pranav was half a point behind six leaders, and he drew with Alexey Sarana in round 10. In round 11 he had Black against Ruslan Ponomariov, who was the FIDE world champion in 2002.',
          'The game was level and both players were short of time when Ponomariov took a pawn on e5 and then moved the knight to the wrong square. Pranav answered by putting his own knight on h4, where a pawn could take it. The pawn took it, and four moves later it was checkmate, with the white king out on g3.',
        ],
        board: {
          fen: 'R1n4r/3Q1pk1/1p1b2n1/1Pp3p1/2PpP1N1/3P2Pq/5P1N/4B1K1 b - - 4 49',
          lastMove: ['c7', 'd7'],
          arrows: [['g6', 'h4']],
          caption: 'Black to play. 49...Nh4 threatens checkmate on g2',
        },
        links: [
          { label: 'Ponomariov against Pranav', to: gameOnHub('7AeZkmDK', 'dTt1r3xq') },
        ],
      },
      {
        title: 'A king walk that ended badly',
        paragraphs: [
          'In round 12 he had Black again, against Bu Xiangzhi, who had not lost a game. Bu\'s king was already out in the open, but he was still holding on. With 28 seconds left he took a pawn on a5 with his queen, too far away to help his king.',
          'Pranav gave a check on g2 and Bu resigned a move later. Now four players shared the lead with one round to go, Magnus Carlsen, Nodirbek Abdusattorov, Praggnanandhaa and Pranav.',
        ],
        board: {
          fen: '8/5p1k/4p1p1/Q7/Pp4Kp/3BP3/1q6/8 b - - 0 50',
          lastMove: ['c5', 'a5'],
          arrows: [['b2', 'g2']],
          caption: 'Black to play. The check on g2 wins',
        },
        links: [
          { label: 'Bu against Pranav', to: gameOnHub('m1ELbX9u', 'eku9iNWL') },
        ],
      },
      {
        title: 'The last round',
        paragraphs: [
          'Carlsen and Abdusattorov played each other, so Pranav against Praggnanandhaa was the other game for the title. On move 17 Pranav took a pawn on d5 with his knight. Praggnanandhaa thought for about three minutes and took the knight. That was the mistake, because the white queen could now take the bishop on d7. Pranav was a pawn up with a winning position, and he won in 48 moves.',
          'On the first board Carlsen and Abdusattorov drew. A win for either of them would have meant a playoff.',
        ],
        board: {
          fen: '2r2r1k/pp1bbppp/q1n5/3pP3/3P2QP/5N2/PP3PP1/R1BR2K1 w - - 0 18',
          lastMove: ['e6', 'd5'],
          arrows: [['g4', 'd7']],
          caption: 'Black has just taken the knight on d5. The queen takes the bishop',
        },
        links: [
          { label: 'Pranav against Praggnanandhaa', to: gameOnHub('QPqdheug', 'xipX0Bbx') },
          { label: 'Carlsen against Abdusattorov', to: gameOnHub('QPqdheug', 'YsKLDQcd') },
        ],
        photo: {
          src: `${PHOTOS_3}carlsen-abdusattorov.webp`,
          width: 1400,
          height: 933,
          alt: 'Magnus Carlsen, on the left, against Nodirbek Abdusattorov',
          credit: 'FIDE / Rafal Oleksiewicz',
        },
      },
      {
        title: 'How the favourites lost the title',
        paragraphs: [
          'Carlsen has won this title six times. He did not lose a game this year either, but on the last day he won only one, against Jeffery Xiong, and drew the other three. He finished half a point behind.',
          'Arjun Erigaisi started the day in the lead and won nothing. He drew three games and then lost to Anish Giri, who had a winning position, let it go twice, and won in the end.',
          'Praggnanandhaa led after eleven rounds with Carlsen. He then played 137 moves against Sarana in a queen ending with an extra pawn, and it was a draw. In the next round he lost to Pranav.',
          'Fabiano Caruana also started the day in the lead. He drew three and won the last one. Six players share second place with 9½ points: Carlsen, Sarana, Abdusattorov, Caruana, Levon Aronian and Giri.',
        ],
        links: [
          { label: 'Praggnanandhaa against Sarana', to: gameOnHub('m1ELbX9u', 'c0BfLJJ9') },
          { label: 'Giri against Arjun', to: gameOnHub('QPqdheug', 'J3e9fxwR') },
        ],
      },
      {
        title: 'Lei loses the first game and wins the title',
        paragraphs: [
          'Lei Tingjie of China is the women\'s world rapid champion. Her tournament started with a loss to Liya Kurmangaliyeva, who is rated 2241. After that she won eight games and drew two, and finished with 9 points from eleven.',
          'She started the last day a point behind Kateryna Lagno and won all three of her games. She beat Mariya Muzychuk, then Nana Dzagnidze with Black. In the last round she had White against Lagno.',
        ],
        links: [
          { label: 'Kurmangaliyeva against Lei', to: gameOnHub('0RDeqYKY', 'UQ5cXcbl') },
          { label: 'Dzagnidze against Lei', to: gameOnHub('Xt5gn75i', '2nK3PAw1') },
        ],
        photo: {
          src: `${PHOTOS_3}lei.webp`,
          width: 1400,
          height: 933,
          alt: 'Lei Tingjie after winning the title',
          credit: 'FIDE / Michal Walusza',
        },
      },
      {
        title: 'Lagno was one move from the title',
        paragraphs: [
          'Lagno led by half a point, and a draw was enough for her. She had been losing earlier in the game and had found a way back. On move 54 she could take a rook with her queen, and the game would have been a draw.',
          'She had about ten seconds on her clock. She gave a check with the queen instead. Lei\'s king walked across the board until the checks ran out, and Lei still had the rook. She won on move 86.',
        ],
        board: {
          fen: '6k1/5p2/2pb1Pp1/7p/5q2/3Q1B1P/5K2/2R5 b - - 2 54',
          lastMove: ['e2', 'f3'],
          arrows: [['f4', 'c1']],
          caption: 'Black to play. Taking the rook on c1 is a draw',
        },
        links: [
          { label: 'Lei against Lagno', to: gameOnHub('3RxG9nCA', 'WfqrIl8j') },
        ],
        photo: {
          src: `${PHOTOS_3}lei-lagno.webp`,
          width: 1400,
          height: 933,
          alt: 'Lei Tingjie, on the left, and Kateryna Lagno in the last round',
          credit: 'FIDE / Michal Walusza',
        },
      },
      {
        title: 'Ahmad, rated 2437',
        paragraphs: [
          'Khagan Ahmad of Azerbaijan is an International Master, and to us he is the surprise of the tournament after Pranav. He played ten opponents rated above 2580 and lost only to Praggnanandhaa. He finished with 9 points, the same as Praggnanandhaa, Ian Nepomniachtchi and Maxime Vachier-Lagrave.',
        ],
        links: [
          { label: 'Ahmad against Anton Guijarro', to: gameOnHub('QPqdheug', '6htlSjl5') },
        ],
        photo: {
          src: `${PHOTOS_3}arjun-ahmad.webp`,
          width: 1400,
          height: 933,
          alt: 'Arjun Erigaisi, on the left, against Khagan Ahmad in round 10',
          credit: 'FIDE / Michal Walusza',
        },
      },
    ],
    standings: [
      {
        title: 'Open, final standings',
        note: 'Everyone with 9 points or more. Players on the same score are in order of rating.',
        rows: [
          row('Pranav V', 'IND', 2594, '10'),
          row('Magnus Carlsen', 'NOR', 2792, '9½'),
          row('Levon Aronian', 'USA', 2727, '9½'),
          row('Nodirbek Abdusattorov', 'UZB', 2701, '9½'),
          row('Fabiano Caruana', 'USA', 2701, '9½'),
          row('Alexey Sarana', 'SRB', 2681, '9½'),
          row('Anish Giri', 'NED', 2664, '9½'),
          row('Ian Nepomniachtchi', 'RUS', 2731, '9'),
          row('Praggnanandhaa R', 'IND', 2728, '9'),
          row('Maxime Vachier-Lagrave', 'FRA', 2695, '9'),
          row('Khagan Ahmad', 'AZE', 2437, '9'),
        ],
      },
      {
        title: 'Women, final standings',
        note: 'Everyone with 8 points or more. Players on the same score are in order of rating.',
        rows: [
          row('Lei Tingjie', 'CHN', 2488, '9'),
          row('Kateryna Lagno', 'RUS', 2412, '8½'),
          row('Zhu Jiner', 'CHN', 2444, '8'),
          row('Koneru Humpy', 'IND', 2431, '8'),
          row('Alexandra Kosteniuk', 'SUI', 2431, '8'),
          row('Mariya Muzychuk', 'UKR', 2423, '8'),
          row('Polina Shuvalova', 'FIDE', 2423, '8'),
          row('Song Yuxin', 'CHN', 2343, '8'),
        ],
      },
    ],
    next: 'The World Blitz Championship starts on Tuesday, with 3 minutes for each player and 2 seconds a move. The open section plays 13 rounds and the women play 10. The first games start at 14:00 in Istanbul, which is 11:00 UTC.',
  },
  'blitz-day-1': {
    heading: 'World Blitz 2026, Day 1: Niemann Leads After Carlsen Misses a Win',
    standfirst: 'They drew in the last round, and Bodhana Sivanandan, 11 years old, is second in the women\'s section',
    winners: {
      question: 'Who was leading the World Blitz 2026 after day 1?',
      answers: [
        'Hans Niemann of the USA was leading the World Blitz Championship 2026 in Istanbul with 10½ points from thirteen games. Jeffery Xiong of the USA and Ediz Gurel of Turkey were half a point behind, and Magnus Carlsen was a point behind. Carlsen won the title the next day.',
        'Song Yuxin of China was leading the women\'s World Blitz with 9 points from ten games. Bodhana Sivanandan of England, 11 years old, was second with 8½. Zhu Jiner won the title.',
      ],
      more: 'How the day went: our report',
    },
    photo: {
      src: `${PHOTOS_4}niemann.webp`,
      width: 1400,
      height: 933,
      alt: 'Hans Niemann on the first day of the World Blitz',
      credit: 'FIDE / Michal Walusza',
    },
    sections: [
      {
        title: 'Carlsen misses a win against Niemann',
        paragraphs: [
          'The last round of the day brought the leader, Hans Niemann, and Magnus Carlsen together on board 1. Carlsen had White and was a point behind.',
          'On move 29 he had a win with his rook to d1. With 15 seconds left he put it on e3 instead. Niemann moved his pawn to c4 and opened the diagonal for his bishop, which attacked the rook. The game was level again, and they drew in 65 moves.',
          'Niemann has 10½ points from thirteen games. Jeffery Xiong of the USA, who beat Praggnanandhaa with Black in the same round, and Ediz Gurel of Turkey have 10. Carlsen and Arjun Erigaisi are next with 9½.',
        ],
        board: {
          fen: 'r7/bb3Qpk/7p/q1p1N3/8/7P/PP3PP1/4R1K1 w - - 1 29',
          lastMove: ['g8', 'h7'],
          arrows: [['e1', 'd1']],
          caption: 'White to play. The rook to d1 wins',
        },
        links: [
          { label: 'Carlsen against Niemann', to: gameOnHub('CH3adY7P', '9VRmcKVs') },
          { label: 'Praggnanandhaa against Xiong', to: gameOnHub('CH3adY7P', 'agaeOBXD') },
        ],
      },
      {
        title: 'Niemann wins eight of his first nine games',
        paragraphs: [
          'Hans Niemann of the USA drew with Baadur Jobava in round 5 and won his other eight games up to round 9. Nihal Sarin, Jan-Krzysztof Duda, Arjun Erigaisi and Daniil Dubov lost to him one after the other.',
          'Against Duda he had Black. Duda had 4 seconds left when he moved his queen to c7. Niemann put a rook on c2, Duda took it, and after the black queen took back nothing could stop checkmate on g2.',
          'Yu Yangyi beat him in round 10. The game was level when Niemann took a pawn on d5 on move 34. Yu gave a check on e1, and Niemann was losing.',
          'In round 11 he won a bishop ending against Alexey Sarana with Black.',
        ],
        board: {
          fen: '8/2Q2ppk/2p3qp/p7/P2P4/4nPBP/2R3PK/8 b - - 0 32',
          lastMove: ['f2', 'c2'],
          arrows: [['g6', 'c2']],
          caption: 'Black to play. The queen takes the rook, and checkmate on g2 comes next',
        },
        links: [
          { label: 'Duda against Niemann', to: gameOnHub('bDNumlhe', 'juWQME8S') },
          { label: 'Niemann against Yu', to: gameOnHub('SDejJZIU', 'DfvqhSmg') },
        ],
      },
      {
        title: 'Jobava, rated 2610, beats three favourites',
        paragraphs: [
          'Baadur Jobava of Georgia beat Arjun Erigaisi in round 4, Yu Yangyi in round 7 and Praggnanandhaa in round 8, the last with Black. Duda beat him in round 9, and a round later he beat Andrey Esipenko.',
          'Then he lost to Carlsen, on time in a level position, and to Gurel in the last round. He has 9 points.',
        ],
        links: [
          { label: 'Erigaisi against Jobava', to: gameOnHub('XXIwjCxW', 'zXcT4939') },
          { label: 'Praggnanandhaa against Jobava', to: gameOnHub('dvLnnFvO', '9x5Fy3GG') },
        ],
      },
      {
        title: 'Carlsen loses two games',
        paragraphs: [
          'Magnus Carlsen defends the title and is rated 79 points above anyone else here. He won his first three games. In round 4 he had Black against Andrey Esipenko, got the better position after move 26, and lost in 66 moves.',
          'In round 7 Praggnanandhaa beat him with Black. Carlsen had 48 seconds left on move 28 and could have kept the balance with his bishop to e8. He moved his queen instead, and Praggnanandhaa\'s extra pawn decided the game.',
          'He won eight games and drew three. The first four go through to the semifinals, and he shares fourth place.',
        ],
        links: [
          { label: 'Esipenko against Carlsen', to: gameOnHub('XXIwjCxW', 'y3ylOfAk') },
          { label: 'Carlsen against Praggnanandhaa', to: gameOnHub('bDNumlhe', 'EgVxk6Ge') },
        ],
        photo: { src: `${PHOTOS_4}carlsen-praggnanandhaa.webp`, width: 1400, height: 933, alt: 'Magnus Carlsen against Praggnanandhaa in round 7', credit: 'FIDE / Michal Walusza' },
      },
      {
        title: 'Ediz Gurel wins four in a row at home',
        paragraphs: [
          'Ediz Gurel of Turkey is rated 2599 and plays at home. In round 11 he beat Daniil Dubov with Black, and in round 12 he beat Alexander Grischuk, who won this title in 2012 and 2015.',
          'The game was level, with both players short of time, when Grischuk moved his queen to e1. Gurel took the rook on c8 with a check, and Grischuk resigned.',
          'In round 13 he beat Jobava with Black. It was his fourth win in a row, and he is half a point behind Niemann.',
        ],
        board: {
          fen: '1rr3k1/5p2/6p1/p3p3/4P3/1P5Q/PKRR2P1/4q3 w - - 2 29',
          lastMove: ['g3', 'e1'],
          arrows: [['c2', 'c8']],
          caption: 'White to play. The rook takes on c8 with a check',
        },
        links: [
          { label: 'Dubov against Gurel', to: gameOnHub('GT6OIftN', 'KqqUOcZ4') },
          { label: 'Gurel against Grischuk', to: gameOnHub('szEbiBoK', '9txf6QrQ') },
          { label: 'Jobava against Gurel', to: gameOnHub('CH3adY7P', '37qUerGy') },
        ],
        photo: { src: `${PHOTOS_4}gurel.webp`, width: 1400, height: 931, alt: 'Ediz Gurel signing for young fans', credit: 'FIDE / Michal Walusza' },
      },
      {
        title: 'Bodhana Sivanandan is eleven and has not lost',
        paragraphs: [
          'Bodhana Sivanandan of England is eleven years old and is second in the women\'s section with 8½ points from ten games. In round 7 she beat Bibisara Assaubayeva, who defends the title. In round 8 she beat Mariya Muzychuk, the women\'s world champion of 2015, and in round 9 she drew with the leader, Song Yuxin.',
          'In round 10 she had Black against Humpy Koneru, twice the world rapid champion. Both had 8 seconds left when Koneru moved her king to d2 and did not protect her pawn on g2. The black knight took it, two more pawns fell, and Sivanandan won in 52 moves.',
        ],
        board: {
          fen: '5k2/3Rb1p1/p3pp2/6p1/PpN1P2n/1r3P1P/1B1K2P1/8 b - - 5 37',
          lastMove: ['e2', 'd2'],
          arrows: [['h4', 'g2']],
          caption: 'Black to play. The knight takes the pawn on g2',
        },
        links: [
          { label: 'Assaubayeva against Sivanandan', to: gameOnHub('a4FoiWNw', 'xRwNJMjk') },
          { label: 'Koneru against Sivanandan', to: gameOnHub('JGUxrNtu', 'jZkbFK4f') },
        ],
        photo: { src: `${PHOTOS_4}assaubayeva-sivanandan.webp`, width: 1400, height: 931, alt: 'Bibisara Assaubayeva, on the left, against Bodhana Sivanandan in round 7', credit: 'FIDE / Michal Walusza' },
      },
      {
        title: 'Song Yuxin leads the women',
        paragraphs: [
          'Song Yuxin of China won her first seven games, drew with Tan Zhongyi and with Sivanandan, and then beat Vaishali Rameshbabu. She has 9 points from ten.',
          'The game with Vaishali took 80 moves. From move 50 neither player had more than 11 seconds, and both had winning positions before Song won.',
          'Lu Miaoyi of China is rated 2197. She beat Kateryna Lagno in the last round of the day and is third with 8 points. Lei Tingjie, the new world rapid champion, had 3½ points after six rounds and then won four games in a row.',
        ],
        links: [
          { label: 'Song against Vaishali', to: gameOnHub('JGUxrNtu', 'ISwn2KK1') },
          { label: 'Lu against Lagno', to: gameOnHub('JGUxrNtu', 'ASDPnyuY') },
        ],
        photo: { src: `${PHOTOS_4}song.webp`, width: 1400, height: 933, alt: 'Song Yuxin of China, who leads after the first day', credit: 'FIDE / Michal Walusza' },
      },
    ],
    standings: [
      {
        title: 'Open, after 13 rounds of 19',
        note: 'Everyone with 9 points or more. Players on the same score are in order of rating.',
        rows: [
          row('Hans Niemann', 'USA', 2712, '10½'),
          row('Jeffery Xiong', 'USA', 2703, '10'),
          row('Ediz Gurel', 'TUR', 2599, '10'),
          row('Magnus Carlsen', 'NOR', 2867, '9½'),
          row('Arjun Erigaisi', 'IND', 2788, '9½'),
          row('Nodirbek Abdusattorov', 'UZB', 2787, '9'),
          row('Ian Nepomniachtchi', 'RUS', 2734, '9'),
          row('Yu Yangyi', 'CHN', 2722, '9'),
          row('Nihal Sarin', 'IND', 2721, '9'),
          row('Jan-Krzysztof Duda', 'POL', 2718, '9'),
          row('Vladislav Artemiev', 'RUS', 2693, '9'),
          row('Lu Shanglei', 'CHN', 2693, '9'),
          row('Praggnanandhaa R', 'IND', 2692, '9'),
          row('Dmitry Andreikin', 'FIDE', 2686, '9'),
          row('Volodar Murzin', 'FIDE', 2670, '9'),
          row('Alexey Sarana', 'SRB', 2669, '9'),
          row('Maxim Matlakov', 'RUS', 2614, '9'),
          row('Baadur Jobava', 'GEO', 2610, '9'),
          row('Zhamsaran Tsydypov', 'RUS', 2591, '9'),
          row('Pranav V', 'IND', 2586, '9'),
          row('Dmitrij Kollars', 'GER', 2584, '9'),
          row('Sina Movahed', 'IRI', 2524, '9'),
        ],
      },
      {
        title: 'Women, after 10 rounds of 15',
        note: 'Everyone with 7½ points or more. Players on the same score are in order of rating.',
        rows: [
          row('Song Yuxin', 'CHN', 2407, '9'),
          row('Bodhana Sivanandan', 'ENG', 2343, '8½'),
          row('Lu Miaoyi', 'CHN', 2197, '8'),
          row('Lei Tingjie', 'CHN', 2430, '7½'),
          row('Tan Zhongyi', 'CHN', 2424, '7½'),
          row('Leya Garifullina', 'FIDE', 2416, '7½'),
          row('Zhu Jiner', 'CHN', 2408, '7½'),
          row('Koneru Humpy', 'IND', 2386, '7½'),
          row('Umida Omonova', 'UZB', 2382, '7½'),
          row('Vaishali Rameshbabu', 'IND', 2359, '7½'),
        ],
      },
    ],
    next: 'The Swiss ends on Wednesday 30 December, with six more rounds in the open section and five for the women, from 14:00 in Istanbul (11:00 UTC). The first four in each section then play semifinals and a final, and both World Blitz titles are decided that evening. Every game and the standings will be live on the page of day 2.',
  },
  'blitz-day-2': {
    heading: 'World Blitz 2026, Day 2: Carlsen and Zhu Jiner Are the Champions',
    standfirst: 'Carlsen needs five games to get past Yu Yangyi, and an 11-year-old comes one move from the lead in the women\'s final',
    winners: {
      question: 'Who won the World Blitz 2026?',
      answers: [
        'Magnus Carlsen won the World Blitz Championship 2026 in Istanbul on 30 December. He finished second in the Swiss with 14 points, beat Yu Yangyi in the semifinal and Ediz Gurel of Turkey 2½-½ in the final.',
        'Zhu Jiner of China won the women\'s World Blitz Championship. She finished first in the Swiss with 12 points, and beat Bodhana Sivanandan of England, 11 years old, 3-1 in the final.',
      ],
    },
    photo: { src: `${PHOTOS_5}carlsen.webp`, width: 1400, height: 933, alt: 'Magnus Carlsen on the second day of the World Blitz', credit: 'FIDE / Michal Walusza' },
    sections: [
      {
        title: 'Carlsen wins the final',
        paragraphs: [
          'Magnus Carlsen is the world blitz champion again. It is his ninth World Blitz title since 2012, one of them shared, and he won it last year too.',
          'In the final he met Ediz Gurel, who is rated 2599 and played for Turkey in front of his home crowd. Carlsen won the first game with White in 36 moves and the second with Black in 35.',
          'A draw in the third game was enough. Gurel\'s queen kept giving checks, Carlsen\'s king went back and forth, and the game was drawn on move 40. Carlsen won the final 2½-½.',
        ],
        links: [
          { label: 'Carlsen against Gurel, game 1', to: gameOnHub('dYHvKHhl', '35UD0iGu') },
          { label: 'Gurel against Carlsen, game 2', to: gameOnHub('dYHvKHhl', 'yBWTRMce') },
          { label: 'Carlsen against Gurel, game 3', to: gameOnHub('dYHvKHhl', 'aLYgJjyH') },
        ],
      },
      {
        title: 'Bodhana had the first game won',
        paragraphs: [
          'Bodhana Sivanandan is 11 years old, and in the first game of the women\'s final she had a won ending against Zhu Jiner. Her pawn was on a6, two squares from becoming a queen, and Zhu\'s rook was giving checks.',
          'On move 57 her king could go to f2 and get away from the checks. With 14 seconds left she went to g2. The rook gave another check and the king went back to g1. The same thing happened again two moves later. After move 60 the position was on the board for the third time, and the game was a draw.',
          'Zhu won the second game with White, when her pawn from the c-file could not be stopped. The third was a draw in 41 moves.',
          'In the fourth game a draw was enough for Zhu, who had White. On move 28 Bodhana had 14 seconds left and put her rook on f8. Zhu\'s pawns went forward and trapped the black bishop on c5, and the game ended with checkmate on move 51. Zhu won the final 3-1, and it is her first World Blitz title.',
        ],
        board: {
          fen: '8/8/P4p2/8/6kp/1R6/1P6/2r3K1 w - - 1 57',
          lastMove: ['c2', 'c1'],
          arrows: [['g1', 'f2']],
          caption: 'White to play. The king to f2 wins',
        },
        links: [
          { label: 'Sivanandan against Zhu, game 1', to: gameOnHub('R6IKIOM5', 'WbLPlgzd') },
          { label: 'Zhu against Sivanandan, game 2', to: gameOnHub('R6IKIOM5', 'UvVmCaby') },
          { label: 'Zhu against Sivanandan, game 4', to: gameOnHub('R6IKIOM5', 'cdXeKsxK') },
        ],
        photo: { src: `${PHOTOS_5}bodhana.webp`, width: 1400, height: 933, alt: 'Bodhana Sivanandan of England on the second day of the World Blitz', credit: 'FIDE / Michal Walusza' },
      },
      {
        title: 'Four draws, then a fifth game',
        paragraphs: [
          'Carlsen\'s semifinal was much closer than his final. All four games with Yu Yangyi were drawn. In the first one Yu had winning chances just before the end, and in the second they agreed to a draw after four moves.',
          'One more game had to decide. Carlsen had Black, and Yu opened with his c-pawn. Carlsen\'s queen and rook came in on White\'s side of the board, and he won in 41 moves.',
        ],
        links: [
          { label: 'Carlsen against Yu, game 1', to: gameOnHub('CovD9SWa', 'W6FN9T1o') },
          { label: 'Yu against Carlsen, game 5', to: gameOnHub('CovD9SWa', 'F7uVGWVx') },
        ],
      },
      {
        title: 'Gurel knocks out the leader',
        paragraphs: [
          'Hans Niemann finished the Swiss a point ahead of everyone and met the player with the last place in the top four. Gurel won the first game and the third, both with Black, and drew the second.',
          'Niemann was already losing the first game when he put his knight on g6, with 7 seconds left. The black bishop gave a check on h2, and three moves later the game was over.',
        ],
        board: {
          fen: '5q2/3Q2pk/4BrNp/p2p3P/1p1P1b2/4n3/P3R3/6K1 b - - 2 43',
          lastMove: ['h4', 'g6'],
          arrows: [['f4', 'h2']],
          caption: 'Black to play. The check on h2 leads to checkmate',
        },
        links: [
          { label: 'Niemann against Gurel, game 1', to: gameOnHub('CovD9SWa', 'H50XIE3X') },
          { label: 'Niemann against Gurel, game 3', to: gameOnHub('CovD9SWa', 'vqffKHGs') },
        ],
        photo: { src: `${PHOTOS_5}niemann-gurel.webp`, width: 1400, height: 933, alt: 'Hans Niemann against Ediz Gurel on the second day', credit: 'FIDE / Michal Walusza' },
      },
      {
        title: 'Zhu comes from behind',
        paragraphs: [
          'Zhu Jiner lost the second game of her semifinal to Tan Zhongyi and was a point behind with two to play. She won the third with Black in 50 moves and the fourth with White.',
          'Bodhana beat Lu Miaoyi 2½-½. The first game went on for 72 moves, and at the end both players had only a few seconds. She won the second with Black in 28 moves.',
        ],
        links: [
          { label: 'Tan against Zhu, game 3', to: gameOnHub('v940WbYd', 'aC9l0mAQ') },
          { label: 'Sivanandan against Lu, game 1', to: gameOnHub('v940WbYd', 'uf1niut0') },
          { label: 'Lu against Sivanandan, game 2', to: gameOnHub('v940WbYd', 'Byu9BAB8') },
        ],
        photo: { src: `${PHOTOS_5}zhu-song-round-12.webp`, width: 1400, height: 933, alt: 'Zhu Jiner and Song Yuxin in round 12', credit: 'Rafal Oleksiewicz / FIDE' },
      },
      {
        title: 'Niemann and Movahed in the last rounds',
        paragraphs: [
          'Hans Niemann led from the first round of the day to the last. He finished with 15 points from nineteen games, and Carlsen was second with 14.',
          'Sina Movahed of Iran is rated 2524 and was half a point ahead of Yu before the last round. They met in it, Yu won with White in 52 moves, and he took the place in the semifinals. Movahed finished with 13 points.',
          'In the women\'s section Bodhana had to win her last game to be sure of a place. She beat Anna Ushenina, a former women\'s world champion, with Black in 65 moves.',
        ],
        photo: { src: `${PHOTOS_5}niemann.webp`, width: 1400, height: 933, alt: 'Hans Niemann on the second day of the World Blitz', credit: 'Rafal Oleksiewicz / FIDE' },
      },
    ],
    standings: [
      {
        title: 'Open, final standings of the Swiss',
        note: 'Everyone with 12½ points or more after 19 rounds. The first four played the knockout.',
        rows: [
          row('Hans Niemann', 'USA', 2712, '15'),
          row('Magnus Carlsen', 'NOR', 2867, '14'),
          row('Yu Yangyi', 'CHN', 2722, '13½'),
          row('Ediz Gurel', 'TUR', 2599, '13½'),
          row('Arjun Erigaisi', 'IND', 2788, '13'),
          row('Jeffery Xiong', 'USA', 2703, '13'),
          row('Baadur Jobava', 'GEO', 2610, '13'),
          row('Sina Movahed', 'IRI', 2524, '13'),
          row('Jan-Krzysztof Duda', 'POL', 2718, '12½'),
          row('Fabiano Caruana', 'USA', 2711, '12½'),
          row('Praggnanandhaa R', 'IND', 2692, '12½'),
          row('Volodar Murzin', 'FIDE', 2670, '12½'),
          row('Alexey Sarana', 'SRB', 2669, '12½'),
          row('Pranav V', 'IND', 2586, '12½'),
          row('Jose Martinez Alcantara', 'MEX', 2580, '12½'),
        ],
      },
      {
        title: 'Women, final standings of the Swiss',
        note: 'Everyone with 10 points or more after 15 rounds. The first four played the knockout.',
        rows: [
          row('Zhu Jiner', 'CHN', 2408, '12'),
          row('Bodhana Sivanandan', 'ENG', 2343, '11½'),
          row('Lu Miaoyi', 'CHN', 2197, '11½'),
          row('Tan Zhongyi', 'CHN', 2424, '11'),
          row('Stavroula Tsolakidou', 'GRE', 2421, '11'),
          row('Kateryna Lagno', 'RUS', 2429, '10½'),
          row('Song Yuxin', 'CHN', 2407, '10½'),
          row('Koneru Humpy', 'IND', 2386, '10½'),
          row('Aleksandra Goryachkina', 'FIDE', 2469, '10'),
          row('Anna Muzychuk', 'UKR', 2440, '10'),
          row('Alexandra Kosteniuk', 'SUI', 2422, '10'),
          row('Alice Lee', 'USA', 2406, '10'),
          row('Anna Ushenina', 'UKR', 2360, '10'),
          row('Vaishali Rameshbabu', 'IND', 2359, '10'),
          row('Vantika Agrawal', 'IND', 2330, '10'),
        ],
      },
    ],
    next: 'The World Rapid and Blitz Championships are over. The next one is Tata Steel Chess India in Kolkata, from 7 to 10 January.',
  },
};
