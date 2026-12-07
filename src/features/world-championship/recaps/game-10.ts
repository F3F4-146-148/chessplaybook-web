/**
 * Game 10's recap, from the owner's notes after the game (2026-12-06, C:\Projects\recap-notes\wch-2026-game-10.md:
 * Gukesh started well, a correct and solid opening with good preparation, pressure with an exchange sacrifice whose
 * plan and idea looked prepared even if the exact line was not; again he could not play accurately enough to turn a
 * good position into a clearly won one, and since this keeps happening it is his level now, not only the clock;
 * Sindarov far from perfect but at a high level; practically the match is decided; a good game for spectators, with
 * ups and downs for both), every chess and clock claim checked:
 *   - Clocks: the [%clk] comments of the Lichess broadcast PGN (games/game-10.pgn), recap_game.py clocks 10. Gukesh's
 *     moves 1-9 about 3 minutes (1:56:57 left after 9.O-O-O), 10.h4 23:02, 17.Ng5 18:12 (48:52 left), 25.f4 14:57
 *     (21:27 left), 34.Ka2 5:06 (2:39 left), 36.Qg3+ with 2:19 left (photo 02719 shows the clock), 39.f6 31 s
 *     (1:00 left). Sindarov's 17...Bxd1 7:30, 18...Rfe8 28:44 (38:37 left). For the game Gukesh used 2:17:01,
 *     Sindarov 2:01:18.
 *   - Evaluations: Stockfish 15.1, White's view, depth 20 after every move (scripts/recaps/recap_engine.py moves 10),
 *     MultiPV 5 depth 24 at plies 31, 32, 35, 44, 45, 63, 64, 66, 75, 76, 84 (recap_engine.py key). Up to move 16
 *     between -0.16 (after 12.Qf4) and +0.24. Before 17. 17.Ng5 +0.63 first, every other move 0.00 or less. Before
 *     18... 18...h5 +0.70, 18...Rfe8 +0.72 (played). Before 23. 23.Qxe3 +0.68 first, 23.fxe3 0.00. Before 23...
 *     23...g5 +0.55, 23...Qe5 +1.02 (played, +1.29 at depth 20, White's best of the game). By 30.Bc4 +0.13. Before
 *     32... 32...c5 0.00, 32...d5 +0.49. Before 33. 33.Rh5 +0.30, 33.Rh7 -0.29. Before 34. 34.f6 -0.10, 34.Ka2 -0.59.
 *     Before 39. 39.f6 -0.31, every other move -2.68 or worse. Before 43. 43.Qxe8 and 43.Rh6+ 0.00, Black checks
 *     on b3, d1 and a4 (perpetual).
 *     The baked moments (Stockfish 18 lite, depth 20) agree on 23...Qe5 (+0.33 to +0.88), 33.Rh7 (+0.39 to -0.09),
 *     34.Ka2 (-0.19 to -0.69) and 39.f6 (the engine's choice). On 17.Ng5 they agree it is the first choice but give
 *     White only +0.13 after 17...Bxd1, so the text gives the sacrifice no number.
 *   - Gukesh's best positions earlier in the match (the recaps' own checks): about +0.4 with White (games 2, 4), at
 *     most about 0.4 for Black with Black (games 3, 7, 9). So +1.0 to +1.3 here is his best position of the match.
 *   - Openings: Sindarov's Petrov also in game 4 (3.d4 there), here 3.Nxe5 d6 4.Nf3 Nxe4 5.Nc3.
 *   - Match: Sindarov 6-4, 7½ wins the match, so he needs 1½ from the last four games. Sindarov has White in games 11
 *     and 13, Gukesh in 12 and 14. Game 11 is Monday 7 December (matchDays.ts).
 *   - Photos: FIDE's game 10 album (the owner's two zips). Some files are named 20261204 but are from this game: their
 *     EXIF time is 6 December, and 02200 (17:38:41) shows Gukesh's clock at 47:0x, as after 19.Nxh7 (47:01).
 *     Walusza 02735 (19:20:45) the handshake over the final position (hero and share image); 02186 (17:37:42)
 *     Gukesh, head in hand, while Sindarov thought about 19...Qxh4; 02719 (18:49:26) Gukesh playing 36.Qg3+, the
 *     clock at 2:19; 02722 (18:57:20) Gukesh looking up after 40.Rh4, Sindarov thinking. The News card: 02717 Gukesh looking up
 *     (18:48) and 02723 Sindarov looking up (18:59), side by side.
 */

import type { BakedMoments, GameRecap } from './types';
import pgn from './games/game-10.pgn?raw';
import baked from './moments/game-10.json';

export const GAME_10_RECAP: GameRecap = {
  slug: 'game-10',
  game: 10,
  kicker: 'World Championship 2026 · Game 10',
  title: 'Game 10: Gukesh’s own exchange sacrifice, and still only a draw',
  subtitle: 'Gukesh ½-½ Sindarov, Geneva',
  lead:
    'Game 10 was a good game to watch, a real fight with ups and downs for both players. Gukesh came well prepared, ' +
      'sacrificed the exchange and reached his best position of the match. But he could not turn it into a clearly ' +
      'winning one, and by move 34 he was down to his last two minutes and slightly worse. He saved the game with the ' +
      'only move, 39.f6, played with a minute and a half on his clock, and the game was drawn after 43 moves. ' +
      'Sindarov leads 6-4 with four games left.',
  dateLabel: '6 December 2026',
  resultLine: 'Draw in 43 moves',
  scoreLine: 'Score: Sindarov 6 - 4 Gukesh',
  photo: {
    src: '/assets/news/wch-2026-game-10/handshake.webp',
    width: 1400,
    height: 933,
    alt: 'Gukesh and Sindarov shake hands over the final position of game 10',
    credit: 'FIDE / Michal Walusza',
  },
  /* The News card (v2, owner 2026-12-06: the first cut showed half faces): Gukesh looking up (02717, 18:48) and
     Sindarov looking up (02723, 18:59), side by side, tall for the list's column. */
  cardImage: '/assets/news/wch-2026-game-10/card-split-v2.webp',
  sections: [
    {
      heading: 'A Petrov again, and a plan that looked prepared',
      paragraphs: [
        'Sindarov answered 1.e4 with the Petrov, as he did in game 4. This time Gukesh chose a different line, ' +
          '3.Nxe5 d6 4.Nf3 Nxe4 5.Nc3, traded knights, castled on the queenside and pushed his h-pawn. It was a ' +
          'sensible choice, solid but with chances to attack, and the kind of position where Gukesh could play for ' +
          'a win without taking big risks.',
        'His preparation was clear on the clock. He played his first nine moves in about three minutes, then spent ' +
          '23 minutes on 10.h4. Around moves 11 and 12 the engine even had Black very slightly better, but the ' +
          'position stayed balanced and full of play.',
      ],
    },
    {
      heading: 'The exchange sacrifice',
      /* After 17...Bxd1: White is the exchange down, the knight on g5 eyes h7. */
      diagram: {
        fen: '1r3rk1/ppp2ppp/2np1b2/6N1/q6P/2PBB3/PPP2PPQ/1K1b3R w - - 0 18',
        atParagraph: 0,
        lastMove: ['h5', 'd1'],
        arrows: [['g5', 'h7']],
        caption: 'After 17...Bxd1, White is the exchange down, and the knight is heading for h7',
      },
      paragraphs: [
        'After 16...Bf6, a move the engine did not like much, Gukesh found the strongest idea in the position. With ' +
          '17.Ng5 Gukesh threw down the gauntlet, letting Sindarov take his rook on d1 and going straight for the ' +
          'black king, with the knight and the bishop on d3 both aimed at h7. It was the second exchange sacrifice of the match. Sindarov gave up ' +
          'his rook for the knight on f3 in game 6, and won that game. This one was the engine’s first choice, and ' +
          'the only move that kept an edge for White. He spent 18 minutes on it, so the exact line was probably new to him, but the plan and ' +
          'the sacrifice looked like something he had prepared.',
        'Sindarov took the rook after seven and a half minutes, and then thought for almost half an hour, 28 minutes ' +
          'and 44 seconds, before playing 18...Rfe8. It was a good move, as good as anything else he had, and after ' +
          '19.Nxh7 Qxh4 20.Nxf6+ Qxf6 the h-file was open and White’s pieces were very active.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-10/gukesh-head-in-hand.webp',
        width: 1400,
        height: 933,
        alt: 'Gukesh with his head in his hand while Sindarov thinks after the exchange sacrifice',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'Gukesh’s best position of the match',
      /* After 23...Qe5: White's best moment of the game. */
      diagram: {
        fen: '1r3k2/ppp2pp1/2np4/4q3/8/2PBQ3/PPP2PP1/1K5R w - - 1 24',
        atParagraph: 0,
        lastMove: ['f6', 'e5'],
        caption: 'After 23...Qe5, White was about a pawn better, his best moment of the match',
      },
      paragraphs: [
        'On move 22 Sindarov gave the exchange back with 22...Rxe3, and Gukesh found the only good recapture, ' +
          '23.Qxe3. After 23...Qe5, where 23...g5 was better, White was about a pawn better. It was the best ' +
          'position Gukesh had in the whole match. In the earlier games his edges were small, never more than about ' +
          'half a pawn.',
        'This is where the game could have turned. But Gukesh did not find the precise moves to make the advantage ' +
          'grow. He spent 15 minutes on 25.f4 and was down to 21 minutes, and a few small inaccuracies followed, ' +
          '27.a4 and 28.Qf3 among them. It was not one big mistake but a slow puncture, and by move 30 the position ' +
          'was almost level again.',
      ],
    },
    {
      heading: 'Two minutes, and the only move',
      /* After 38...Qd2: 39.f6, the only move, with a minute and a half left. */
      diagram: {
        fen: '3nr3/pp1k1ppR/8/3p1P2/P1p5/2P2Q2/KPPq2P1/5B2 w - - 8 39',
        atParagraph: 1,
        lastMove: ['e1', 'd2'],
        arrows: [['f5', 'f6']],
        caption: 'After 38...Qd2, 39.f6 (the arrow) was the only move, and Gukesh found it',
      },
      paragraphs: [
        'Sindarov was not perfect either. His 32...d5 gave White another chance, but Gukesh answered with 33.Rh7, ' +
          'where 33.Rh5 kept a small edge. Then he spent five minutes on 34.Ka2 and had 2 minutes and 39 seconds ' +
          'left for six moves.',
        'From then on Gukesh was walking a tightrope, with Black slightly better and less than half a minute for ' +
          'each move. He played 36.Qg3+ with 2 minutes and 19 seconds on his clock. On ' +
          'move 39, with a minute and a half left, he found 39.f6, the only move. Every other move would have lost ' +
          'about three pawns. After 39...gxf6 40.Rh4 he made the time control.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-10/gukesh-clock.webp',
        width: 1400,
        height: 933,
        alt: 'Gukesh reaching for the clock after 36.Qg3+, with 2 minutes and 19 seconds left',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'A perpetual check at the end',
      /* The final position: after 43.Qxe8 Black gives a perpetual check. */
      diagram: {
        fen: '4Q3/pp6/2nk4/3p4/P1p4R/2P5/KPq3P1/5B2 b - - 0 43',
        atParagraph: 0,
        lastMove: ['f7', 'e8'],
        caption: 'The final position, Black has a perpetual check',
      },
      paragraphs: [
        'With 30 more minutes after move 40, Gukesh thought for 17 minutes on 41.Qxf6, and Sindarov answered by ' +
          'taking on c2. After 42.Qxf7+ Kd6 43.Qxe8 White took the rook on e8, but Black’s queen could check the ' +
          'white king on b3, d1 and a4 for ever. The players agreed a draw.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-10/players-after-f6.webp',
        width: 1400,
        height: 933,
        alt: 'Gukesh looks up after reaching the time control, while Sindarov thinks about his 40th move',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'What game 10 told us',
      paragraphs: [
        'For the spectators this was a good game, a real fight with chances for both sides.',
        'Gukesh did a lot right. His opening choice was good, he was well prepared, and the exchange sacrifice ' +
          'put real pressure on Sindarov. But once again he could not make the most of a good position. In earlier ' +
          'games the clock may have been part of the reason, and it played a part again today. Still, this has ' +
          'happened too many times now. In our view it is simply the level Gukesh is playing at right now, and it ' +
          'is not enough to beat Sindarov.',
        'Sindarov, for his part, was far from perfect. His 23...Qe5 and 32...d5 gave White chances. But he played ' +
          'at a high level overall, and when Gukesh’s attack was at its strongest, Sindarov bent but did not break.',
        'Sindarov leads 6-4 with four games left, and 7½ points win the match, so he needs 1½ more. Gukesh would need ' +
          'three points from four games just to reach a tiebreak. And we will be bold here. We do ' +
          'not think it is only a question of games running out. At the level the two players are at right now, we would not ' +
          'expect Gukesh to win this match even if more than four games were left to play.',
        'Game 11 is on Monday, with Sindarov playing White.',
      ],
    },
  ],
  moments: [
    {
      ply: 33,
      heading: 'The exchange sacrifice, 17.Ng5',
      paragraphs: ['The engine’s first choice, and the only move that kept an edge for White.'],
    },
    {
      ply: 46,
      heading: '23...Qe5, Gukesh’s best chance',
      paragraphs: ['23...g5 was better. After 23...Qe5 White was about a pawn better, his best moment of the match.'],
    },
    {
      ply: 65,
      heading: '33.Rh7, not 33.Rh5',
      paragraphs: ['33.Rh5 kept a small edge. After 33.Rh7 the position was level.'],
    },
    {
      ply: 67,
      heading: 'Five minutes on 34.Ka2',
      paragraphs: ['Gukesh had 2 minutes and 39 seconds left for six moves, and Black was slightly better.'],
    },
    {
      ply: 77,
      heading: 'The only move, 39.f6',
      paragraphs: ['Every other move lost about three pawns. Gukesh found it with a minute and a half on his clock.'],
    },
  ],
  baked: baked as BakedMoments,
  pgn,
  gameLabel: 'Gukesh ½-½ Sindarov',
  sources: [
    'the game and its clock times from the ',
    { text: 'Lichess broadcast', href: 'https://lichess.org/broadcast/fide-world-chess-championship-2026/game-10/NhfhTSep' },
    '. Photos: ',
    { text: 'FIDE', href: 'https://www.flickr.com/photos/fide/albums' },
    '.',
  ],
};
