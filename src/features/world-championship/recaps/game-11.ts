/**
 * Game 11's recap. The QUICK REPORT went out during the game (owner, 2026-12-07: as chess.com does); this replaces it
 * on the same URL. From the owner's notes during the game (C:\Projects\recap-notes\wch-2026-game-11.md: at 6-4
 * Sindarov took a risk he did not need with 1.Nf3 and a full fight; Gukesh had chances and again could not be
 * accurate enough to make the most of them; "Sindarov got lucky again" means exactly that, no Carlsen quote), every
 * chess and clock claim checked:
 *   - Clocks: the [%clk] comments of the Lichess broadcast PGN (games/game-11.pgn), recap_game.py clocks 11. 4.d3
 *     9:07, 14.Ne1 13:36, 17.b4 4:33 (1:01:17 left), 19...O-O 29:57 (29:14 left against 54:27), 39.g4 10:21 (2:09
 *     left), 39...hxg4 with 0:42 left, 41...Qb7 26:14, 42.Qxb7 5:47, 54.Rc4 with 8:40 left, 54...Rd5 1:21.
 *   - Evaluations: Stockfish 15.1, White's view, depth 20 after every move (recap_engine.py moves 11), deeper where
 *     the text leans on them. Before 17: 17.Bxb6 -0.16 (depth 24), 17.b4 -0.58, sixth choice. After 21.Rfd1 -0.55,
 *     21...c5 kept it, 21...Rc7 -0.18, level from 23.bxc5. 37.Qc4 -0.65 (37.Bxe6). Before 39...: depth 45, every move
 *     level (39...h4 -0.04), so 39...hxg4 is not a blunder by the number; the text says what it did (the h-file, 41.Rh2,
 *     SF's second choice at 0.00 behind 41.Qe4). Rook ending: depth 49 at move 50 about -0.7 with shuffling lines,
 *     holdable. Before 54: 54.Rf5, 54.Ke2, 54.Kf2 all -0.74 (depth 49); after 54.Rc4 Rd5 about -2.9 (depth 31); after
 *     56...Kc6 -5.7 (depth 42), the a-pawn free.
 *   - The baked moments (Stockfish 18 lite, depth 20) agree on 17.b4, 21...Rc7 and 42.Qxb7. They do not see 54.Rc4
 *     lose (-1.17 to -1.03): SF 15.1 finds it at depth 39 (54...Rd5 over +5 for Black, every other reply about 0.4).
 *     The page shows no evaluation, so the text follows the deep search. On 39...hxg4 they have -0.89 to 0.00, but
 *     depth 45 has every move level, so the text gives that move no number.
 *   - Sindarov's experience: his first World Championship match.
 *   - Photos: FIDE, Michal Walusza. 02772 (14:55, before the start) Gukesh walking in (hero, kept by the owner);
 *     02803 (15:00:03) the handshake at the start; 02809 (15:11) Gukesh thinking; 02821 (15:18) Sindarov thinking.
 *     All from the first 20 minutes, so the captions say early or during, never a moment later in the game.
 *   - Match: Sindarov led 6-4 before the game; 7½ wins the match. Game 12 is Tuesday 8 December (matchDays.ts),
 *     Gukesh with White.
 *   - The end: 63...Kxe4, 65...a3, 67...Kxg4, Sindarov resigned after 68...Kf4 (Result 0-1 in the broadcast PGN).
 */

import type { BakedMoments, GameRecap } from './types';
import pgn from './games/game-11.pgn?raw';
import baked from './moments/game-11.json';

export const GAME_11_RECAP: GameRecap = {
  slug: 'game-11',
  game: 11,
  kicker: 'World Championship 2026 · Game 11',
  title: 'Game 11: Sindarov’s unnecessary risk, and Gukesh wins',
  subtitle: 'Sindarov 0-1 Gukesh, Geneva',
  lead:
    'Gukesh won game 11, and the match is alive again. Sindarov leads 6-5 with three games left. At 6-4 Sindarov chose ' +
      'a sharp game he did not need. Gukesh had his chances in the middlegame and again could not make the most of ' +
      'them, but the sting came in the tail, when Sindarov went wrong in the rook ending with 54.Rc4, and Gukesh’s a-pawn decided the game. Sindarov resigned after 68 moves.',
  dateLabel: '7 December 2026',
  resultLine: 'Gukesh won in 68 moves',
  scoreLine: 'Score: Sindarov 6 - 5 Gukesh',
  photo: {
    src: '/assets/news/wch-2026-game-11/gukesh-arrives.webp',
    width: 1400,
    height: 933,
    alt: 'Gukesh walks into the playing hall before game 11',
    credit: 'FIDE / Michal Walusza',
  },
  /* The News card (owner, 2026-12-07: Gukesh the main point, not the organiser beside him): a 3:4 crop of the hero. */
  cardImage: '/assets/news/wch-2026-game-11/card-gukesh.webp',
  sections: [
    {
      heading: '1.Nf3 at 6-4',
      diagram: {
        fen: 'r2qk2r/pp1n4/1bp1bp2/4p1pp/4P3/1PQNB1PP/P1P2PB1/R4RK1 w kq - 3 17',
        atParagraph: 1,
        lastMove: ['c7', 'b6'],
        caption: 'The position after 16...Bb6, with Black’s pawns on f6, g5 and h5 facing White’s king',
      },
      paragraphs: [
        'Sindarov came into game 11 leading 6-4 with four games left, so he needed only 1½ points from them. With ' +
          'White he chose 1.Nf3 and a quiet set-up with g3, Bg2 and d3, and spent nine minutes on 4.d3.',
        'Gukesh answered by pushing his kingside pawns, ...h6, ...g5, ...f6 and then ...h5, towards White’s king. ' +
          'After 15.h3 the pawns in front of Sindarov’s king were loosened. Sindarov spent 13 minutes on 14.Ne1 and was 14 minutes behind on the clock.',
        'In our view it was an unnecessary risk, and he was playing with fire. At 6-4 Sindarov did not need complications, and a solid, ' +
          'well-known opening could have kept the game quiet. Instead he had to defend his king, which is never easy ' +
          'in a World Championship game.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-11/handshake-start.webp',
        width: 1400,
        height: 933,
        alt: 'Gukesh and Sindarov shake hands before the start of game 11',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'Chances for Gukesh, and not taken',
      paragraphs: [
        'With 17.b4 Sindarov kept stirring the pot. The engine had it only as its sixth choice, and after 17...Bxe3 18.fxe3 ' +
          'Black was about half a pawn better. Gukesh then thought for 30 minutes before castling with 19...O-O, and ' +
          'had 29 minutes left against Sindarov’s 54.',
        'On move 21 he could have kept his edge with 21...c5. He played 21...Rc7 instead, and after 22.Nc5 Nxc5 ' +
          '23.bxc5 the position was level for about ten moves. After 37.Qc4 Black was better again, but both players ' +
          'were short of time. Sindarov spent ten minutes on 39.g4 and had two minutes left, and Gukesh took on g4 ' +
          'with 42 seconds on his clock. That opened the h-file, and after the time control Sindarov’s rook went ' +
          'straight to h2. Once again the chances slipped through Gukesh’s fingers, because he could not be accurate ' +
          'enough to make the most of them.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-11/gukesh-early.webp',
        width: 1400,
        height: 933,
        alt: 'Gukesh thinking at the board early in game 11',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'The queens come off',
      diagram: {
        fen: '8/pQ1r2k1/3P1p2/P3p1p1/2p3P1/4P3/7R/6K1 b - - 0 42',
        atParagraph: 0,
        lastMove: ['d5', 'b7'],
        caption: 'After 42.Qxb7, the queens come off and the game goes into a rook ending',
      },
      paragraphs: [
        'Gukesh spent 26 minutes on 41...Qb7, offering the queen trade, and Sindarov took it with 42.Qxb7. In the ' +
          'rook ending that followed, Gukesh won the pawn on d6 and was a pawn up. But the result was far from a foregone ' +
          'conclusion, and White could still hold it with careful play.',
      ],
    },
    {
      heading: '54.Rc4, the move that lost',
      diagram: {
        fen: '8/3k4/p2r1p2/P5p1/2R1p1P1/4P3/8/4K3 b - - 7 54',
        atParagraph: 0,
        lastMove: ['c5', 'c4'],
        arrows: [['d6', 'd5']],
        caption: 'After 54.Rc4, 54...Rd5 attacks the pawn on a5',
      },
      paragraphs: [
        'For a few moves Sindarov held the ending, and on move 54 several moves kept it, 54.Rf5, 54.Ke2 or 54.Kf2. ' +
          'He played 54.Rc4 with eight and a half minutes on his clock, and Gukesh did not need a second invitation. ' +
          '54...Rd5 attacked the pawn on a5. After 55.Rxe4 Rxa5 Black had a free a-pawn on the edge of the board, with his ' +
          'king close enough to help it.',
        'Sindarov’s king was cut off on the first rank. Gukesh took the e-pawn with his king, pushed the a-pawn to a3 ' +
          'and then took the g-pawn as well. After 68...Kf4, with two pawns against none and the a-pawn two squares ' +
          'from queening, Sindarov resigned.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-11/sindarov-thinking.webp',
        width: 1400,
        height: 933,
        alt: 'Sindarov thinking at the board during game 11',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'What game 11 told us',
      paragraphs: [
        'At 6-4 Sindarov did not need a fight, and he chose one. For most of the game he got away with it, because ' +
          'Gukesh again could not make the most of his chances. This time the chickens came home to roost, in a ' +
          'rook ending that should have been a draw.',
        'It is hard to explain. A solid, well-known line from the first moves would have taken most of the risk out of ' +
          'the game, and at 6-4 that was all Sindarov needed. Perhaps it is the inexperience of a first World ' +
          'Championship match, where a draw with White can be worth more than a good fight.',
        'Sindarov leads 6-5 with three games left, and 7½ points win the match, so he needs 1½ more. Game 12 is on ' +
          'Tuesday, with Gukesh playing White.',
      ],
    },
  ],
  moments: [
    {
      ply: 33,
      heading: '17.b4, the engine’s sixth choice',
      paragraphs: ['17.Bxb6 was best. After 17.b4 Black was about half a pawn better.'],
    },
    {
      ply: 42,
      heading: '21...Rc7, not 21...c5',
      paragraphs: ['21...c5 kept Black’s edge. After 21...Rc7 and 22.Nc5 the position became level.'],
    },
    {
      ply: 78,
      heading: '39...hxg4 with 42 seconds left',
      paragraphs: ['It opened the h-file, and after the time control White’s rook went to h2.'],
    },
    {
      ply: 83,
      heading: 'The queen trade, 42.Qxb7',
      paragraphs: ['A rook ending in which Gukesh won the d6 pawn, but which White could still hold.'],
    },
    {
      ply: 107,
      heading: '54.Rc4, the losing move',
      paragraphs: ['54.Rf5, 54.Ke2 or 54.Kf2 held. After 54...Rd5 the pawn on a5 fell, and Black’s a-pawn was free.'],
    },
  ],
  baked: baked as BakedMoments,
  pgn,
  gameLabel: 'Sindarov 0-1 Gukesh',
  sources: [
    'the game and its clock times from the ',
    { text: 'Lichess broadcast', href: 'https://lichess.org/broadcast/fide-world-chess-championship-2026/game-11/bAU22Apj' },
    '. Photos: ',
    { text: 'FIDE', href: 'https://www.flickr.com/photos/fide/albums' },
    '.',
  ],
};
