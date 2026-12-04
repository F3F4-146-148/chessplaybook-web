/**
 * Game 9's recap, from the owner's notes during the game (2026-12-04: Gukesh surprised again with a new opening, the
 * Modern; Svidler and Leko on the official stream called it a "Dragondorf", which the owner finds a bit forced since
 * there was no ...c5 or ...cxd4; Sindarov chose the f3 and h4 structure, aggressive and risky, a surprise in his match
 * situation after a controlled game 8; the right choice for Gukesh, a complex game with no early simplification) and
 * after it (a crazy game, both had chances, Sindarov the biggest; very different from the rest of the match, both
 * players showed weaknesses; low time dropped the quality of play for both), every chess and clock claim checked:
 *   - Clocks: the [%clk] comments of the Lichess broadcast PGN (games/game-9.pgn), recap_game.py clocks 9. 7.h4 4:14,
 *     8.g4 4:12. 10...Ngf6 25:56 (Gukesh 1:20:21 left), 11.Rh3 21:53 (Sindarov 1:13:30), 11...Nb6 17:58 (1:02:23).
 *     After 20...Kd7 Gukesh 15:15. 26.Bxb4 13:36 (Sindarov 7:07 left). 27...Nxd2+ 0:01 (Gukesh 8:41 left). 32.e5
 *     0:10 (Sindarov 3:53 left). For the game Sindarov used 2:01:07, Gukesh 1:58:55.
 *   - Evaluations: Stockfish 15.1, White's view, depth 20 after every move, MultiPV 5 depth 24 at moves 12, 19, 25,
 *     27 and 32. Before 12... 12...h5 -0.41 first, 12...Qc7 +0.22. Before 19... 19...Nxe3 -0.55 first, 19...a4 +0.44.
 *     Before 25. 25.Nxb4 +1.76 first, 25.Bd2 not in the five, +0.22 after it at depth 20. Before 27... 27...Rc8 +0.25,
 *     27...Nxd2+ +1.80, every other move worse (+2.54 to +3.78). Before 32. 32.Qc4 +2.26 first, 32.e5 not in the
 *     five, +0.33 after it at depth 20. From 33.Qc4 on never more than 0.06 either way.
 *     The baked moments (Stockfish 18 lite, depth 20) agree on Sindarov's chances: 25.Bd2 +1.82 to +0.34, 27...Nxd2+
 *     +0.29 to +1.49, 32.e5 +1.85 to +0.08. On Gukesh's they agree only on the sign (12...h5 -0.13, 19...Nxe3 -0.18),
 *     so the text calls those a small edge for Black, nothing more.
 *   - Openings: Gukesh's Black games in the match (games/game-1..9.pgn): the Berlin in games 1 and 3 (game 3 with
 *     5...Be7), 1.Nf3 in game 5, the French in game 7, 1...g6 here. Our games database (to 2026-07): Gukesh answered
 *     1.e4 with 1...g6 in 13 of 473 Black games, most before 2020 or in rapid and blitz, the last in 2023. No ...Nf6
 *     until 10...Ngf6, so not a Pirc. The "Dragondorf" is a Sicilian nickname (...c5, ...cxd4, ...g6, ...a6).
 *   - Match: Sindarov 5½-3½, 7½ wins the match, so he needs 2 from the last five. Gukesh has White in games 10, 12
 *     and 14. Saturday 5 December is a rest day, game 10 Sunday 6 December (matchDays.ts).
 *   - Photos: FIDE's game 9 album (the owner's zip), all taken between 14:55 and 15:14 Geneva time, so the start of
 *     the game only. Walusza 02239 (15:08:45) both players at the board, Sindarov bent over it, Gukesh sitting back
 *     (hero, owner's choice); 02235 (15:06:26) Sindarov, his hand to his mouth; 02245 (15:12:41) Gukesh at the board.
 */

import type { BakedMoments, GameRecap } from './types';
import pgn from './games/game-9.pgn?raw';
import baked from './moments/game-9.json';

export const GAME_9_RECAP: GameRecap = {
  slug: 'game-9',
  game: 9,
  kicker: 'World Championship 2026 · Game 9',
  title: 'Game 9: The wildest game of the match, and Sindarov’s missed chance',
  subtitle: 'Sindarov ½-½ Gukesh, Geneva',
  lead:
    'After eight mostly controlled games, game 9 was a real fight, and perhaps the most exciting game of the match ' +
      'so far. Game 6 had more fireworks, but it was one-sided, while this one was a fight from the first moves, ' +
      'with both players willing to play for a win and both getting chances. Gukesh surprised again with the ' +
      'Modern Defence, and Sindarov, two points ahead, chose a sharp and risky attack instead of a quiet game. Both ' +
      'spent a lot of time early, and in the time scramble Sindarov missed his best chance on move 32. The game was ' +
      'drawn after 41 moves.',
  dateLabel: '4 December 2026',
  resultLine: 'Draw in 41 moves',
  scoreLine: 'Score: Sindarov 5½ - 3½ Gukesh',
  photo: {
    src: '/assets/news/wch-2026-game-9/players-at-the-board.webp',
    width: 1400,
    height: 931,
    alt: 'Sindarov bent over the board early in game 9, Gukesh sitting back and looking up',
    credit: 'FIDE / Michal Walusza',
  },
  /* The hero photo cut to the card's shape: Sindarov at the board, Gukesh looking up. */
  cardImage: '/assets/news/wch-2026-game-9/card-split.webp',
  sections: [
    {
      heading: 'A new answer to 1.e4, and an attack straight away',
      /* After 8.g4: both of White's flank pawns forward, the king still in the centre. */
      diagram: {
        fen: 'r1bqk1nr/2pnppb1/p2p2pp/1p6/3PP1PP/2N1BP2/PPPQ4/R3KBNR b KQkq - 0 8',
        atParagraph: 1,
        lastMove: ['g2', 'g4'],
        caption: 'After 8.g4, White’s pawns storm forward',
      },
      paragraphs: [
        'Once again Gukesh had a surprise ready with Black. He met 1.e4 with the Berlin in games 1 and 3 and with the ' +
          'French in game 7, and this time he played 1...g6, the Modern Defence, with an early ...a6 and ...b5. It ' +
          'is a rare choice for him. In the games we have of his, he answered 1.e4 with 1...g6 only 13 times in 473, ' +
          'and the last of them was in 2023.',
        'The bigger surprise was Sindarov’s answer. After a calm game 8, and two points ahead, we expected a ' +
          'controlled game. Instead he threw caution to the wind, set up with Be3, Qd2 and f3 and pushed his flank ' +
          'pawns with 7.h4 and 8.g4, spending about four minutes on each. It is a double-edged way to play. It ' +
          'promises White a lot, and the position becomes unbalanced, with chances for both sides.',
        'For Gukesh this was the right kind of game. Two points down, he needed a complex position, and there was ' +
          'no early simplification for White.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-9/sindarov-thinking.webp',
        width: 1400,
        height: 932,
        alt: 'Sindarov at the board early in game 9, his hand to his mouth',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'An hour on three moves',
      /* After 11...Nb6: the moves that cost both players most of their time. */
      diagram: {
        fen: 'r2qk2r/1b2ppb1/pn1p1npp/1pp5/3PP1PP/P1N1BP1R/1PPQN3/R3KB2 w Qkq - 3 12',
        atParagraph: 0,
        lastMove: ['d7', 'b6'],
        caption: 'After 11...Nb6, an hour on the clock for three moves',
      },
      paragraphs: [
        'The position was new for both players, and the clock showed it. Gukesh spent 26 minutes on 10...Ngf6, ' +
          'Sindarov 22 minutes on 11.Rh3, and Gukesh another 18 on 11...Nb6. Over an hour went on three moves, and ' +
          'by move 20 Gukesh had a quarter of an hour left for 20 more moves.',
        'In this phase it was Black who had the small chances. On move 12 the engine preferred 12...h5 to ' +
          '12...Qc7, and on move 19 it preferred taking the bishop with 19...Nxe3 to 19...a4. Either would have ' +
          'given Black a small edge. Gukesh chose the other moves, and the balance stayed with White.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-9/gukesh-thinking.webp',
        width: 1400,
        height: 931,
        alt: 'Gukesh at the board early in game 9',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'Sindarov’s chances',
      /* After 31...exd4: White's best moment, with 32.Qc4 (not played) drawn. */
      diagram: {
        fen: 'r6b/3k4/1q1p2p1/6Bn/1P1pP3/p1PQ1P2/N7/1KR5 w - - 0 32',
        atParagraph: 2,
        lastMove: ['e5', 'd4'],
        arrows: [['d3', 'c4']],
        caption: 'After 31...exd4, 32.Qc4 (the arrow, not played) kept White about two pawns ahead',
      },
      paragraphs: [
        'From move 20 the game was on a knife-edge, a sharp position with both clocks running down. After the ' +
          'h-file was opened and the rooks traded on h8, Gukesh’s king was still in the centre, on d7, ' +
          'and White was clearly better. On move 25 Sindarov could have taken the pawn on b4 at once with 25.Nxb4, keeping an ' +
          'advantage of almost two pawns. He played 25.Bd2 instead, with 20 minutes on his clock, and the advantage ' +
          'was nearly gone. He then spent 13 and a half minutes on 26.Bxb4 and was down to seven minutes.',
        'Two moves later Gukesh returned the favour. With 8 minutes and 41 seconds left he played 27...Nxd2+ in ' +
          'one second. Only 27...Rc8 kept the balance, and after the trade White was once again about one and a ' +
          'half pawns better.',
        'The biggest moment came on move 32. After 31...exd4 White was about two pawns ahead, and 32.Qc4 would have ' +
          'kept that, with the queen heading for f7 and Black’s king. Sindarov had 3 minutes and 53 seconds left. ' +
          'He played 32.e5 in ten seconds, the position was level, and his chance slipped through his fingers.',
      ],
    },
    {
      heading: 'A dead draw from move 33',
      /* The final position: material level, a rook, a bishop and a knight each. */
      diagram: {
        fen: 'r7/4k3/4n1p1/4b3/1P6/p2RBP2/N1K5/8 b - - 7 41',
        atParagraph: 0,
        lastMove: ['d1', 'd3'],
        caption: 'The final position, level material',
      },
      paragraphs: [
        'After 32...dxe5 the queens came off on c6, the centre pawns were traded, and from move 33 the engine never ' +
          'gave either side more than a few hundredths of a pawn. Both players made the time control, and the game ' +
          'was drawn after 41 moves.',
      ],
    },
    {
      heading: 'What game 9 told us',
      paragraphs: [
        'This was a very different game from the rest of the match. After eight mostly controlled games it was a ' +
          'real fight, and both players showed weaknesses.',
        'One conclusion is clear. Low on time, the quality of play dropped for both players. Gukesh’s 27...Nxd2+ ' +
          'and Sindarov’s 32.e5 were both played in seconds with a few minutes left. Not every mistake was the ' +
          'clock’s fault, though. Sindarov’s 25.Bd2 came with 20 minutes still on his clock. Both players reached ' +
          'their short time by thinking hard in the opening, and each used about two hours in the game.',
        'Of the two, Sindarov had the bigger chances, and a win would have put him three points ahead with five ' +
          'games left. Gukesh, for his part, got exactly the complex game he needed with Black, and came out of it with a ' +
          'draw rather than a loss.',
        'Still, the bigger lesson is Sindarov’s. Two points ahead, he did not need a fight, and going into ' +
          'hand-to-hand combat was a big strategic mistake. He played with fire and did not get burned this time, but ' +
          'in a game this sharp one bad moment decides it, and next time he may not be so fortunate. At the press ' +
          'conference he admitted ' +
          'himself that choosing this kind of game was a mistake.',
        'Sindarov leads 5½-3½ with five games left, and 7½ points win the match, so he needs 2 more. Gukesh has ' +
          'White in games 10, 12 and 14.',
        'Saturday is a rest day, and game 10 is on Sunday, with Gukesh playing White.',
      ],
    },
  ],
  moments: [
    {
      ply: 24,
      heading: 'The engine’s choice was 12...h5',
      paragraphs: ['12...Qc7 was playable, but 12...h5 would have given Black a small edge.'],
    },
    {
      ply: 38,
      heading: '19...a4, not 19...Nxe3',
      paragraphs: ['Taking the bishop on e3 was the engine’s first choice. After 19...a4 White was better again.'],
    },
    {
      ply: 49,
      heading: 'The first chance, 25.Bd2',
      paragraphs: ['25.Nxb4 kept White almost two pawns ahead. After 25.Bd2 most of it was gone.'],
    },
    {
      ply: 54,
      heading: 'One second, 27...Nxd2+',
      paragraphs: ['Only 27...Rc8 held the balance. After the trade White was well ahead again.'],
    },
    {
      ply: 63,
      heading: 'Ten seconds, 32.e5',
      paragraphs: ['32.Qc4 kept about two pawns. With under four minutes left, Sindarov played 32.e5 and the position was level.'],
    },
  ],
  baked: baked as BakedMoments,
  pgn,
  gameLabel: 'Sindarov ½-½ Gukesh',
  sources: [
    'the game and its clock times from the ',
    { text: 'Lichess broadcast', href: 'https://lichess.org/broadcast/fide-world-chess-championship-2026/game-9/gBI5kKDi' },
    '. Photos: ',
    { text: 'FIDE', href: 'https://www.flickr.com/photos/fide/albums' },
    '.',
  ],
};
