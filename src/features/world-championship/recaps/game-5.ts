/**
 * Game 5's recap, from the owner's account during the game (messages of 2026-11-29: a King's Indian type of position,
 * nothing like the first four games; 1.Nf3 the first surprise; Gukesh's long thinks early and risky choices; move 13
 * the critical point, the best move taking on c4; "a late semi-blunder by Gukesh, a queen trade offered that was not
 * necessary"), every chess and clock claim checked:
 *   - Clocks: the [%clk] comments of the Lichess broadcast PGN (games/game-5.pgn), recap_game.py clocks 5. Gukesh:
 *     2...Nf6 9:57, 10...Rd8 25:40, 13...Nd5 32:45 (45:01 left for 27 moves), 31...Qd2 2:35 (7:57 left), 39...gxf5
 *     with 0:31 left before move 40. Sindarov: 11.Nc4 25:35, 15.Rfd1 12:49, 17.Ng5 21:11, 34.Ra8+ 0:06.
 *     At the end Sindarov 30:16, Gukesh 23:29.
 *   - Evaluations: Stockfish 15.1, White's view. After 13.e5 (depth 22, MultiPV 10): 13...bxc4 +0.44, 13...Be6
 *     +0.61, 13...Nd5 +0.67, the rest +0.85 to +4.4. After 13...Nd5 only 14.Ne3 keeps the edge (+0.63; 14.Ncd2
 *     -0.43, 14.Na3 -1.73, 14.e6 -2.08). Depth 18 per move: 0.00 from 20.Nd5 to 31.f3. Before 31...Qd2 (depth 26,
 *     MultiPV 6): 31...a5, bxa4, Qc6, Rd7, Qb7, Ke7 all 0.00. 31...Qd2 +1.76, the rook ending +2.2 to +2.5. After
 *     33...axb5 (depth 28): 34.Ra8+ +2.72, every other move 0.00 to +0.09. Before 39.f5 (depth 22): 39.f5 +4.99.
 *   - Openings: games 1 and 3 (Sindarov White) opened 1.e4, both Berlins. Lichess masters explorer: after 11.Nc4
 *     no master game had 11...b5 (11...e5 3, 11...Ng4 1).
 *   - Photos: FIDE's "Round 5" album (the owner's zips, 134 photos), checked by looking: 01410 Sindarov (hero, owner:
 *     a nice Sindarov photo), 01386 Giri's first move, 01373 Sindarov, 01397 both players, 01434 Gukesh.
 */

import type { BakedMoments, GameRecap } from './types';
import pgn from './games/game-5.pgn?raw';
import baked from './moments/game-5.json';

export const GAME_5_RECAP: GameRecap = {
  slug: 'game-5',
  game: 5,
  kicker: 'World Championship 2026 · Game 5',
  title: 'Game 5: A gift from Gukesh, and Sindarov takes the lead',
  titleIcon: 'gift',
  subtitle: 'Sindarov 1-0 Gukesh, Geneva',
  lead:
    'Four careful games, then a bolt from the blue. Sindarov opened with 1.Nf3 and a King’s Indian Attack, a ' +
      'far cry from the solid lines of the first week, and the game promised a fight. It delivered one, but not ' +
      'the way anyone expected. Just as the position seemed to be settling into a calm draw, Gukesh, short of ' +
      'time and with nothing forcing him, offered a queen trade. Sindarov took the gift and converted the rook ' +
      'ending in 47 moves.',
  dateLabel: '29 November 2026',
  resultLine: 'Sindarov won in 47 moves',
  scoreLine: 'Score: Sindarov 3 - 2 Gukesh',
  photo: {
    src: '/assets/news/wch-2026-game-5/sindarov-portrait.webp',
    width: 1400,
    height: 933,
    alt: 'Sindarov at the board in game 5, his hand at his chin',
    credit: 'FIDE / Michal Walusza',
  },
  /* The hero photo cut to the card's shape (owner: the same Sindarov photo in the News list; CREDITS.md). */
  cardImage: '/assets/news/wch-2026-game-5/card-portrait.webp',
  sections: [
    {
      heading: 'A fighting start',
      /* After 1.Nf3 d5 2.g3 Nf6 3.Bg2 c5 4.O-O g6 5.d3 Bg7 6.Nbd2 O-O 7.e4. */
      diagram: {
        fen: 'rnbq1rk1/pp2ppbp/5np1/2pp4/4P3/3P1NP1/PPPN1PBP/R1BQ1RK1 b - - 0 7',
        atParagraph: 0,
        lastMove: ['e2', 'e4'],
        caption: 'After 7.e4, the King’s Indian Attack',
      },
      paragraphs: [
        'The first four games were built on solid ground. Two Berlins, a London and a Petroff, even if not always ' +
          'in their main lines, gave little away. This time Sindarov set a different tone from the very first move. ' +
          'He opened with 1.Nf3, the first game of the match to start with neither 1.e4 nor 1.d4, and with g3, Bg2, ' +
          'd3, Nbd2 and e4 it became a King’s Indian Attack, a set-up where the pieces stay on and both sides play ' +
          'for more.',
        'Gukesh took up the challenge. He spent ten minutes on his second move and 25 minutes on 10...Rd8, then ' +
          'struck out on his own with 11...b5, a move no master had played in this position before. It hit the ' +
          'knight on c4 at once and left chances for both sides.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-5/first-move.webp',
        width: 1400,
        height: 933,
        alt: 'Anish Giri makes the ceremonial first move between Sindarov and Gukesh before game 5',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'A crossroads at move 13',
      /* After 13.e5: both black knights' squares under fire, the best reply 13...bxc4 (Black red). */
      diagram: {
        fen: 'r1br2k1/pq2ppbp/2n2np1/1pp1P3/2N2B2/2P2NP1/PP2QPBP/R4RK1 b - - 0 13',
        atParagraph: 0,
        lastMove: ['e4', 'e5'],
        arrows: [['b5', 'c4']],
        caption: 'After 13.e5, the best answer was 13...bxc4',
      },
      paragraphs: [
        'By move 13 the game had already reached a crossroads. Sindarov pushed 13.e5, and suddenly both knights ' +
          'were under fire, White’s on c4 from the b5 pawn and Black’s on f6 from the e5 pawn.',
        'The best answer was 13...bxc4. After 14.exf6 Bxf6 the knights are gone, White’s strong e5 pawn has ' +
          'disappeared and Black’s bishop rules the long diagonal. Black gets doubled pawns but open lines, and the ' +
          'game takes on a completely different character.',
        'Gukesh weighed it for 32 minutes and chose 13...Nd5 instead, keeping the structure intact. The move was ' +
          'perfectly playable, but the time it took would come back to haunt him. He now had 45 minutes for the ' +
          'next 27 moves, while Sindarov still had more than an hour and twenty minutes.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-5/sindarov-at-the-board.webp',
        width: 1400,
        height: 931,
        alt: 'Sindarov looks at the board in game 5',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'The calm before the storm',
      paragraphs: [
        'Sindarov found the one good reply, 14.Ne3, and the pieces began to come off. After 20.Nd5 Bxd5 21.Bxd5 ' +
          'the engine showed exactly 0.00, and it stayed there for the next ten moves. Everything pointed to a ' +
          'quiet evening and a fifth draw.',
        'There was one small detail. White’s h-pawn had marched up to h6, and together with the pawn on g5 it ' +
          'held Black’s pawns on f7 and h7 in place, so the pawn on h7 would need watching. As long as the queens ' +
          'stayed on, it hardly mattered, because Gukesh’s queen and rooks kept White busy.',
        'The real pressure was on the clock. After move 30 Gukesh had ten minutes left for ten moves, while ' +
          'Sindarov still had more than twenty.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-5/players-at-the-board.webp',
        width: 1400,
        height: 933,
        alt: 'Sindarov with his hands over his face and Gukesh sitting back at the board in game 5',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'The shock',
      /* After 31...Qd2: the queen offers the trade on d2 (Black red), the move that lost. */
      diagram: {
        fen: '3rk3/5p1p/p3p1pP/1p2P1P1/P1p5/2P1QPK1/1P1q4/R7 w - - 1 32',
        atParagraph: 0,
        lastMove: ['d5', 'd2'],
        arrows: [['d5', 'd2']],
        badge: { square: 'd2', text: 'gift' },
        caption: 'After 31...Qd2, the queen trade, a gift for Sindarov',
      },
      paragraphs: [
        'Then, just as the game seemed to be drifting towards a draw, came the shock. With the queens on, Black ' +
          'had nothing to fear. White’s king on g3 was open to checks, and the engine found six different moves ' +
          'that kept the balance. Nothing forced Gukesh’s hand. He spent two and a half minutes and played ' +
          '31...Qd2, offering the queens.',
        'It was an unforced error, and a startling one at this level. With the queens gone Black lost his ' +
          'counterplay, and the small detail became the whole story. The pawn on h7 could no longer be held. ' +
          'Black’s king had walked to the centre, so a white rook on the eighth rank would check it away and pick ' +
          'off h7, and then the h-pawn would run. The rook ending was lost.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-5/gukesh-thinking.webp',
        width: 1400,
        height: 933,
        alt: 'Gukesh at the board in game 5, his hands at his head',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'Sindarov takes the gift',
      /* After 33...axb5: 34.Ra8+, the only winning move (White blue). */
      diagram: {
        fen: '4k3/5p1p/4p1pP/1p2P1P1/2p5/2P2PK1/1P1r4/R7 w - - 0 34',
        atParagraph: 0,
        lastMove: ['a6', 'b5'],
        arrows: [['a1', 'a8']],
        badge: { square: 'a8', text: '!!' },
        caption: '34.Ra8+, the only winning move',
      },
      paragraphs: [
        'Sindarov had done nothing special to earn it, but he did not look a gift horse in the mouth. After ' +
          '32.Qxd2 Rxd2 33.axb5 axb5 only one move kept the win. Everything else let the black rook take on b2 and ' +
          'set the b- and c-pawns rolling, with a likely draw.',
        'Sindarov found 34.Ra8+ in six seconds. The rook swung round to h8 and took the pawn on h7, and from then ' +
          'on the writing was on the wall.',
        'Gukesh had half a minute left before move 40 when the breakthrough came, 39.f5 and 40.g6, but by then the ' +
          'ending was lost whatever the clock said. The pawns came off, the e-pawn ran, and after 47.e7 Gukesh resigned.',
      ],
    },
    {
      heading: 'What game 5 told us',
      paragraphs: [
        'Game 5 had what the first four lacked, a sharp opening and a winner, and yet neither the opening nor the ' +
          'fight decided it. For hours Gukesh held a balanced position, and then he gave the point away with one ' +
          'move, played short of time, that nobody expected from him.',
        'It is a bitter pill for Gukesh to swallow, and a welcome gift for Sindarov. How the champion recovers ' +
          'may matter more than the game itself.',
        'The first decisive game puts Sindarov ahead, 3-2. Game 6 is on Monday, with Gukesh playing White and a ' +
          'point to win back.',
      ],
    },
  ],
  moments: [
    {
      ply: 26,
      heading: 'The structure is kept, 13...Nd5',
      paragraphs: ['13...bxc4 was the better choice. Gukesh spent 32 minutes on this move.'],
    },
    {
      ply: 62,
      badge: { square: 'd2', text: 'gift' },
      heading: 'The queen trade, 31...Qd2',
      paragraphs: ['Six other moves held the balance. After this one the rook ending is lost.'],
    },
    {
      ply: 67,
      badge: { square: 'a8', text: '!!' },
      heading: 'The only winning move, 34.Ra8+',
      paragraphs: ['Every other move let Black’s rook take on b2 and draw.'],
    },
    {
      ply: 77,
      heading: 'The breakthrough, 39.f5',
      paragraphs: ['With Gukesh down to seconds, the pawns break through on the kingside.'],
    },
  ],
  baked: baked as BakedMoments,
  pgn,
  gameLabel: 'Sindarov 1-0 Gukesh',
  sources: [
    'the game and its clock times from the ',
    { text: 'Lichess broadcast', href: 'https://lichess.org/broadcast/fide-world-chess-championship-2026/game-5/ueVpeXxW' },
    '. Photos: ',
    { text: 'FIDE', href: 'https://www.flickr.com/photos/fide/albums' },
    '.',
  ],
};
