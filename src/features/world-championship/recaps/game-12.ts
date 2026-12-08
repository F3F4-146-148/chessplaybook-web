/**
 * Game 12's recap: Gukesh 0-1 Sindarov, 33 moves, Sindarov leads 7-5. A quick report went out during the game on
 * this URL (owner, as for game 11); this is the full recap that replaced it. From the owner's notes during the game
 * (C:\Projects\recap-notes\wch-2026-game-12.md), every claim checked:
 *   - Moves and clocks: the Lichess broadcast PGN (games/game-12.pgn), recap_game.py clocks 12. 10...a6 took Sindarov
 *     11:39, 11.Kb1 took Gukesh 20:05, 21.g4 8:23, 23.Reg1 0:06, 25.Kc1 3:57, 26.Kd2 6:54, 31...Bd7 9:49, 32.Qg2 5:50
 *     (Gukesh left with 7:55), 33.Bf2 0:10, 33...Qe2+ 4:44. Gukesh used 1:52:15 for the game, Sindarov 1:28:36.
 *   - Opening: game 10 went 5.Nc3 Nxc3 6.dxc3 Be7; today 6...Nc6 and 7...Bf5 (games/game-10.pgn).
 *   - Structure after 21...Bf6 (python-chess): White's pawns a2 b3 c2 c4 f3 g4 h4 (no centre pawns, doubled c-pawns),
 *     each side a queen, two rooks and two bishops.
 *   - Evaluations, White's view. Stockfish 15.1 depth 20 after every move (recap_engine.py moves 12): +0.09 to +0.48
 *     to move 18, level (0.00 to +0.05) from 19.Qf2 to 22...Bd7. Deeper checks, SF 15.1 MultiPV:
 *       before 23 (depth 26): 23.g5 +0.03, Re4 0.00, Rxe8 Rxe8 -0.03, Ref1 -0.09, Reg1 (played) -0.27;
 *       before 25 (depth 25): 25.g5 -0.16, Ba7+ -0.44, a4/gxh5/a3 about -0.51, Kc1 (played) -0.65; SF's reply line
 *         25...Qe6 26.a4 Rh8 27.Kb1 (the king back on b1);
 *       26.Kd2 -1.32 (SF: 26.Kb1), 27.c3 -1.75 (SF: 27.Kc1), 27...Bf4+ -1.20 at depth 26 (27...hxg4 -1.67);
 *       before 31...Bd7 (depth 26): Bd7 -2.36, b6 -1.45, b5 -1.30, d5 -1.18. After ...c5 the d4 bishop's squares c5,
 *         e5, f6, e3 are all covered (python-chess);
 *       before 32 (depth 24): 32.c5 -2.66, b4 -2.73, Ba7+ -2.78; after 32.Qg2 c5 -4.85; after 33.Bf2, 33...Qe2+ -6.43
 *         (SF's first choice), 33...Qf5 -5.34; after 33...Qe2+ (depth 26): 34.Bxe2 Rxe2+ 35.Kd1 Rd2+ 36.Kc1 Ree2
 *         37.Be1 Rxe1+ 38.Rxe1 Rxg2+ -6.69 (Black a rook and two bishops against a rook), 34.Kb1 mate in 4
 *         (34...Qxd3+ 35.Kb2 Re2+ 36.Ka3 Qxc3 37.Rxf7 Qb2#).
 *     The moments' bake (Stockfish 18 lite, depth 20) agrees in direction and roughly in size (-0.36, -0.66, about -2,
 *     -4.1, -5.3), so the text gives sizes in words.
 *   - Photos: FIDE / Michal Walusza, every photo of the album 14:50-15:26 Geneva (start 15:00): 03126 (15:21:53, during
 *     Sindarov's think on 10...a6, 15:16-15:27 by the clocks), 03112 (15:03:42, Gukesh's think on 8.Qd5,
 *     15:03-15:07), 03131 (15:23:57, Sindarov on 10...a6), 03133 (15:24:39, Sindarov on 10...a6: the header and the
 *     News card, both crops centred on his face). The quick report showed game 10's photo first and the share
 *     image wch-2026-game-12.jpg cut from it; today's is wch-2026-game-12-v2.jpg.
 *   - Match: Sindarov led 6-5 before the game, 7-5 after; 7½ wins (match.ts); at 7-7 a tiebreak decides it.
 */

import type { BakedMoments, GameRecap } from './types';
import pgn from './games/game-12.pgn?raw';
import baked from './moments/game-12.json';

export const GAME_12_RECAP: GameRecap = {
  slug: 'game-12',
  game: 12,
  kicker: 'World Championship 2026 · Game 12',
  title: 'Game 12: Sindarov’s masterpiece, finished with a stunning queen sacrifice',
  subtitle: 'Gukesh 0-1 Sindarov, Geneva',
  lead:
    'Thirty-three moves, not one mistake, and a stunning queen sacrifice to finish. Gukesh came to test Sindarov’s ' +
      'nerves, and Sindarov answered with the best game of the match, ending it with 33...Qe2+!!. He leads 7-5 with ' +
      'two games left and is one draw from the crown.',
  dateLabel: '8 December 2026',
  resultLine: 'Sindarov won in 33 moves',
  scoreLine: 'Score: Sindarov 7 - 5 Gukesh',
  /* Sindarov in the centre of the picture (owner, 2026-12-08: the News list shows him, centred; phones show this
     photo, wider screens the card). A 3:2 crop of 03133 centred on his face. */
  photo: {
    src: '/assets/news/wch-2026-game-12/sindarov-hands.webp',
    width: 1400,
    height: 933,
    alt: 'Sindarov thinking over 10...a6, about 25 minutes into game 12',
    credit: 'FIDE / Michal Walusza',
  },
  /* The News card: Sindarov, the winner, centred (owner rule, 600x800), a 3:4 crop of 03133. */
  cardImage: '/assets/news/wch-2026-game-12/card-sindarov.webp',
  sections: [
    {
      heading: 'The Petroff again, and Sindarov changes first',
      paragraphs: [
        'Sindarov led 6-5 before the game, so with three games left he needed 1½ points to win the match, and Gukesh ' +
          'had White. Sindarov chose the Petroff Defence again, and Gukesh repeated 5.Nc3, the line he played in game 10.',
        'This time Sindarov was the first to change course, with 6...Nc6 instead of 6...Be7 and then 7...Bf5. Gukesh ' +
          'answered with 8.Qd5, castled queenside and played 10.h4. The first long thinks came after that. Sindarov ' +
          'spent 11 minutes on 10...a6, and Gukesh 20 minutes on 11.Kb1, taking his king one square further from the centre. ' +
          'After 12.Re1 Be6 13.Qd2 Sindarov castled queenside too.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-12/gukesh-qd5.webp',
        width: 1400,
        height: 931,
        alt: 'Gukesh during his four-minute think on 8.Qd5',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'Only straight lines left',
      diagram: {
        fen: '1k1qr1r1/1pp2p2/p2pbbp1/7p/2PB2PP/1P3P2/P1P1BQ2/1K2R2R w - - 1 22',
        atParagraph: 1,
        lastMove: ['e7', 'f6'],
        caption: 'The position after 21...Bf6, with only queens, rooks and bishops left and White’s doubled c-pawns',
      },
      paragraphs: [
        'It looked like a promising start for Gukesh, but the promise faded quickly. With 14.Nd4 Nxd4 15.Bxd4 the ' +
          'second pair of knights came off, and only queens, rooks and bishops were left, pieces that move in straight ' +
          'lines. Positions like this are hard to play for a win, because there is little to manoeuvre with.',
        'White had no pawns in the centre and doubled c-pawns, so his only ways forward were the pushes c5 and g4, and ' +
          'neither could be played at once. Gukesh prepared both with 17.b3, 18.f3, 19.Qf2 and 20.Be2, and then chose ' +
          '21.g4, after 8 minutes. The engine gave a level position from move 19 on.',
        'In our view Gukesh’s plan was to test the waters. Had Sindarov been careless or tired, he could have pushed for ' +
          'more. Sindarov did everything right, so the sensible course was to keep the game safe and take the draw. ' +
          'Testing Sindarov was reasonable. Keeping the pieces on after he had passed the test was a bridge too far.',
      ],
    },
    {
      heading: 'The rook trade not taken, and the king walk',
      diagram: {
        fen: '1k2r3/1ppbrpR1/p2pq3/7p/2PB1b1P/1PPB1P2/P1K2Q2/7R w - - 2 32',
        atParagraph: 2,
        lastMove: ['c6', 'd7'],
        badge: { square: 'd7', text: '!' },
        caption: 'The position after 31...Bd7!, with ...c5 coming against the bishop on d4 and White’s king on c2',
      },
      paragraphs: [
        'Instead Gukesh crossed the safety line. With 23.Reg1 he was tempting fate. The rook trade 23.Rxe8 kept the ' +
          'game level, and he turned it down in six seconds, then played 24.Rh3 in ten, keeping the pieces on. It was not ' +
          'serious yet, about a third of a pawn for Black, but with 35 minutes left for 16 moves the clock was starting ' +
          'to matter.',
        'Then the king started to walk. 25.Kc1, 26.Kd2 and, after 27...Bf4+, 28.Kc2 took it back towards the centre and ' +
          'the e-file, where Black’s rooks were waiting. The engine wanted it back on b1 instead of 26.Kd2, and on c1 instead of 27.c3. In our view ' +
          'this broke the basic rules of a safe middlegame, and Black was clearly better, with no risk at all.',
        'Once both of Black’s rooks stood on the e-file, every Black piece was active. Sindarov then spent almost ten ' +
          'minutes on 31...Bd7!, the engine’s first choice by a wide margin. After 31...Bd7! the noose tightened around the bishop ' +
          'on d4. Once ...c5 came, it had no safe square but g7, and on g7 it would not have lasted long.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-12/sindarov-a6.webp',
        width: 1400,
        height: 933,
        alt: 'Sindarov during his 11-minute think on 10...a6',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: '33...Qe2+!!',
      diagram: {
        fen: '1k2r3/1p1brpR1/p2p4/2p4p/2P2b1P/1PPB1P2/P1K1qBQ1/7R w - - 2 34',
        atParagraph: 1,
        lastMove: ['e6', 'e2'],
        badge: { square: 'e2', text: '!!' },
        caption: 'The final position after 33...Qe2+!!, where Gukesh resigned',
      },
      paragraphs: [
        'Gukesh spent almost six minutes on 32.Qg2, leaving himself under eight, and after 32...c5 33.Bf2, played in ten ' +
          'seconds, his position was already lost. 33...Qe2+!! was the coup de grâce, a queen left to be taken because taking it loses everything.',
        'After 34.Bxe2 Rxe2+ 35.Kd1 Rd2+ 36.Kc1 Ree2 both rooks reach the second rank, Black wins the queen on g2 back ' +
          'and ends up two pieces ahead. 34.Kb1 is even worse, mate in four. Gukesh resigned.',
      ],
    },
    {
      heading: 'One draw from the crown',
      photo: {
        src: '/assets/news/wch-2026-game-12/at-the-board.webp',
        width: 1400,
        height: 933,
        alt: 'Gukesh and Sindarov at the board about 20 minutes into game 12, while Sindarov thought over 10...a6',
        credit: 'FIDE / Michal Walusza',
      },
      paragraphs: [
        'Sindarov now leads 7-5 with two games left and needs only a draw from either of them. Gukesh has to win both ' +
          'to force a tiebreak.',
        'Gukesh came into the game wanting to test Sindarov, and it was Sindarov who passed the test. From the first ' +
          'move to the last, his game was a tour de force, and none of his 33 moves cost even half a pawn by the ' +
          'engine’s count. Sindarov played with ice in his veins. He spent ten minutes finding 31...Bd7! while Gukesh was already ' +
          'short of time, and then found the queen sacrifice. Gukesh had a safe draw within reach and turned it down, the same kind of ' +
          'risk Sindarov took and lost with in game 11.',
      ],
    },
  ],
  moments: [
    {
      ply: 45,
      heading: '23.Reg1, not the rook trade',
      paragraphs: ['23.Rxe8 or 23.g5 kept the game level. After 23.Reg1, played in six seconds, Black was slightly better.'],
    },
    {
      ply: 49,
      heading: '25.Kc1, the king walk begins',
      paragraphs: ['Only 25.g5 held the position close. After 25.Kc1 Black was more than half a pawn better.'],
    },
    {
      ply: 62,
      heading: '31...Bd7!, almost ten minutes',
      badge: { square: 'd7', text: '!' },
      paragraphs: ['The engine’s first choice by far, preparing ...c5 against the bishop on d4. Black was about two pawns better.'],
    },
    {
      ply: 63,
      heading: '32.Qg2, leaving eight minutes',
      paragraphs: ['32.c5 kept up the defence. After 32.Qg2 c5 Black was more than four pawns better.'],
    },
    {
      ply: 66,
      heading: '33...Qe2+!!, the queen sacrifice',
      badge: { square: 'e2', text: '!!' },
      paragraphs: ['After 34.Bxe2 Rxe2+ 35.Kd1 Rd2+ 36.Kc1 Ree2 Black wins the queen back with two pieces to spare.'],
    },
  ],
  baked: baked as BakedMoments,
  pgn,
  gameLabel: 'Gukesh 0-1 Sindarov',
  sources: [
    'the game and its clock times from the ',
    { text: 'Lichess broadcast', href: 'https://lichess.org/broadcast/fide-world-chess-championship-2026/game-12/vRbnvNEi' },
    '. Photos: ',
    { text: 'FIDE', href: 'https://www.flickr.com/photos/fide/albums' },
    '.',
  ],
};
