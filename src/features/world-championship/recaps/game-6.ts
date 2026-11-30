/**
 * Game 6's recap, from the owner's account after the game (messages of 2026-11-30: Sindarov stole the show with a
 * fantastic display of attacking chess; 13...Rxf3 the most important moment, a thematic positional exchange sacrifice
 * with no immediate winning combination; why it was so good, in the owner's order; the Sicilian a surprise, a different
 * defence with Black each time; Gukesh pressing for an immediate comeback, where the old school would have steadied the
 * ship; the title and the particle accelerator in the lead, the owner's choice), every chess and clock claim checked:
 *   - Clocks: the [%clk] comments of the Lichess broadcast PGN (games/game-6.pgn), recap_game.py clocks 6. Gukesh's
 *     first ten moves about 4 minutes, then 11.exf6 24:31, 12.Qg3 4:32, 13.Be3 5:11, 14.Qxf3 21:40, 15.Ne4 16:23
 *     (72 minutes on moves 11-15; 43:28 left after 15.Ne4 against Sindarov's 1:26:15), 23.Qg4 10:13 (9:04 left).
 *     Sindarov: 12...d5 17:46, 13...Rxf3 13:10, 15...Be6 15:03, 16...Bd5 22:18. At the end Gukesh 6:36, Sindarov 23:58.
 *     The hero photo's clock reads 1:16:55 and 1:26:30 with the rook on f3: taken during Gukesh's think on 14.Qxf3.
 *   - Evaluations: Stockfish 15.1, White's view, depth 24, MultiPV 6 before each move named. Before 13...Rxf3:
 *     13...Rxf3 0.00 (first), 13...Rf5 +0.13, 13...Bf5 +0.19, 13...Rf8 +0.27. Before 14: 14.gxf3 0.00, 14.Qxf3 -0.02.
 *     Before 15: 15.Bg5 -0.06, 15.Ne4 -0.46. Before 16...Bd5: 16...Bd5 0.00 (first), the rest -0.49 to -0.80 or worse
 *     for Black. Depth 20 per move: 0.00 from 16...Bd5 to 20.Bd3. Before 21: 21.Rhe1 0.00 (only move), 21.Qe2 -1.53.
 *     Before 21...: 21...Rc8 -1.41, 21...Nac4 -0.75. Before 23: 23.h4 -0.73 (best), 23.Qg4 about -4.5. Final -6.4.
 *   - Openings: games 2 (1.d4 d5, a London) and 4 (1.e4 e5, a Petroff), Sindarov's other Black games. Lichess masters
 *     explorer after 6...Nd5: 7.Qe4 342 games, 7.Bd2 2; after 8.Nc3 one game, 8...Nc7, so 8...Nb6 new to it.
 *   - Geneva: CERN and the Large Hadron Collider, at Meyrin on the edge of Geneva.
 *   - Photos: FIDE's "Round 6" album (the owner's zip), checked by looking: 01486 Gukesh with his head in his hand over
 *     the board after 13...Rxf3 (hero, the owner's pick), 00983 Gukesh moves early in the game, 00919 Sindarov
 *     thinking, 01052 both players, 01182 the Bodmer library hall with the spectators.
 */

import type { BakedMoments, GameRecap } from './types';
import pgn from './games/game-6.pgn?raw';
import baked from './moments/game-6.json';

export const GAME_6_RECAP: GameRecap = {
  slug: 'game-6',
  game: 6,
  kicker: 'World Championship 2026 · Game 6',
  title: 'Game 6: The Dragon accelerates, and Sindarov leads 4-2',
  titleIcon: 'dragon',
  subtitle: 'Gukesh 0-1 Sindarov, Geneva',
  lead:
    'In the city of the world’s most famous particle accelerator, Sindarov reached for an accelerated opening of ' +
      'his own, the Hyperaccelerated Dragon. One day after losing game 5, Gukesh came out to win back the point at ' +
      'once, and Sindarov answered with a thematic exchange sacrifice on move 13. The champion spent most of his ' +
      'time trying to find his way, and in 25 moves Sindarov stole the show with a fantastic display of attacking ' +
      'chess.',
  dateLabel: '30 November 2026',
  resultLine: 'Sindarov won in 25 moves',
  scoreLine: 'Score: Sindarov 4 - 2 Gukesh',
  photo: {
    src: '/assets/news/wch-2026-game-6/gukesh-after-rxf3.webp',
    width: 1400,
    height: 933,
    alt: 'Gukesh with his head in his hand over the board after Sindarov’s 13...Rxf3',
    credit: 'FIDE / Y.E. Nisenbaum',
  },
  /* The hero photo cut to the card's shape: Gukesh, the board and the rook on f3. */
  cardImage: '/assets/news/wch-2026-game-6/card-portrait.webp',
  sections: [
    {
      heading: 'A new defence, and a surprise',
      /* After 10...f6: the break that started Gukesh's long thinks. */
      diagram: {
        fen: 'r1bq1rk1/pp1pp1bp/1nn2pp1/4P3/5Q2/2N2N2/PPPB1PPP/2KR1B1R w - - 0 11',
        atParagraph: 1,
        lastMove: ['f7', 'f6'],
        caption: 'After 10...f6, Gukesh thought for 24 minutes',
      },
      paragraphs: [
        'Sindarov has had Black three times in this match, and each time he has chosen a different defence. In ' +
          'game 2 it was 1...d5 against the London, in game 4 a Petroff. This time he answered 1.e4 with 1...c5, the ' +
          'first Sicilian of the match, and after 2.Nf3 g6 it was a Hyperaccelerated Dragon.',
        'Once again Sindarov had something up his sleeve. Gukesh knew the first moves and played them quickly, ' +
          'with 7.Bd2, a move only two masters had tried before. ' +
          'His first ten moves took about four minutes. Then the game left the beaten track, Sindarov played 8...Nb6 ' +
          'and 10...f6, and the clock started to run. Gukesh spent 24 minutes on 11.exf6, and from that moment the ' +
          'game was fought on his clock as much as on the board.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-6/first-move.webp',
        width: 1400,
        height: 933,
        alt: 'Gukesh makes a move early in game 6, Sindarov across the board',
        credit: 'FIDE / Y.E. Nisenbaum',
      },
    },
    {
      heading: 'The exchange sacrifice, 13...Rxf3',
      /* After 13...Rxf3: the rook takes the knight (Black red). */
      diagram: {
        fen: 'r1bq2k1/pp2p1bp/1nn3p1/3p4/8/2N1BrQ1/PPP2PPP/2KR1B1R w - - 0 14',
        atParagraph: 0,
        lastMove: ['f6', 'f3'],
        badge: { square: 'f3', text: '!' },
        caption: 'After 13...Rxf3, the rook for the knight',
      },
      paragraphs: [
        'The most important moment of the game came on move 13. After 13 minutes of thought Sindarov played ' +
          '13...Rxf3, giving his rook for White’s knight.',
        'It was a thematic positional exchange sacrifice, and there was no winning combination behind it. The ' +
          'engine gives the position as exactly level after it, and it is also the engine’s own first choice. Sindarov ' +
          'was playing for the long haul.',
        'The knight on f3 was an important defender. It controlled the dark squares d4 and e5 in the centre, and the ' +
          'sensitive g5 square on the kingside. With it gone, those squares belonged to Black.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-6/players-at-the-board.webp',
        width: 1400,
        height: 933,
        alt: 'Gukesh and Sindarov at the board in game 6',
        credit: 'FIDE / Y.E. Nisenbaum',
      },
    },
    {
      heading: 'What Black got for the rook',
      /* After 14.Qxf3 d4: the pawn attacks the knight on c3 and the bishop on e3 (Black red). */
      diagram: {
        fen: 'r1bq2k1/pp2p1bp/1nn3p1/8/3p4/2N1BQ2/PPP2PPP/2KR1B1R w - - 0 15',
        atParagraph: 0,
        lastMove: ['d5', 'd4'],
        arrows: [
          ['d4', 'c3'],
          ['d4', 'e3'],
        ],
        caption: 'After 14...d4, the knight and the bishop are both attacked',
      },
      paragraphs: [
        'Gukesh thought for 22 minutes and took back with 14.Qxf3. Then 14...d4 gave Black the initiative. The pawn ' +
          'is pinned to the queen on d8 by the rook on d1, but it attacks both the knight on c3 and the bishop on e3, ' +
          'and White needed two moves, 15.Ne4 and 16.Bf4, to save them. Black used that time to bring his pieces ' +
          'towards the white king.',
        'All roads led to the white king. The light-squared bishop came to d5 and aimed at the queenside, and the ' +
          'dark-squared bishop on g7 stood behind the d4 pawn, aimed at b2. The half-open c-file was ready for the ' +
          'rook and the queen. The two knights on b6 and c6 were already on the queenside and needed just one move ' +
          'each to join the attack.',
        'And White’s king, castled on the queenside, had very little defence. The pawn on d4 took away the c3 ' +
          'square, so no white knight could come back to guard it.',
        'Put together, these factors meant that Black did not even need to play a perfect game to have good chances. ' +
          'Sindarov did not play perfectly, and still won easily a dozen moves later.',
      ],
    },
    {
      heading: 'Two clocks, two stories',
      paragraphs: [
        'On the board the game stayed level for a while. 15.Ne4 was a small slip, and Sindarov spent 22 minutes on ' +
          '16...Bd5, the engine’s first choice, which brought the position back to equal. For the next few moves ' +
          'the engine showed 0.00.',
        'On the clock it was another story, and Gukesh was already living on borrowed time. He had spent 72 ' +
          'minutes on moves 11 to 15, and after 15.Ne4 he had 43 minutes left for 25 moves, against Sindarov’s ' +
          'hour and 26 minutes.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-6/sindarov-thinking.webp',
        width: 1400,
        height: 933,
        alt: 'Sindarov at the board in game 6, his hand at his mouth',
        credit: 'FIDE / Y.E. Nisenbaum',
      },
    },
    {
      heading: 'The attack breaks through',
      /* After 23.Qg4: the queen leaves the king (White blue), 23.h4 was the best defence. */
      diagram: {
        fen: '2r3k1/pp2p1bp/1nq3p1/3b4/2npNBQ1/P2B4/1PP2PPP/2K1R2R b - - 12 23',
        atParagraph: 1,
        lastMove: ['e2', 'g4'],
        badge: { square: 'g4', text: '??' },
        caption: 'After 23.Qg4, the queen leaves the king',
      },
      paragraphs: [
        'The first real mistake came on move 21. Only 21.Rhe1 kept the balance, and after 21.Qe2 Black was clearly ' +
          'better. Sindarov answered with 21...Nac4, not the strongest move, but the knights were now close to the ' +
          'white king.',
        'Two moves later Gukesh spent ten minutes on 23.Qg4, leaving himself nine for the next 17 moves, and sent ' +
          'his queen to the kingside, away from his king. 23.h4 was the best defence. After 23.Qg4 the dam ' +
          'burst. 23...Na4 brought the second knight to the king, and 24...Naxb2 took the pawn in front of it.',
        'After 25.Bxc4 Qxc4 White’s king had no shelter left, and Gukesh resigned.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-6/library-hall.webp',
        width: 1400,
        height: 933,
        alt: 'The Bodmer library hall during game 6, spectators on the balconies above the players',
        credit: 'FIDE / Y.E. Nisenbaum',
      },
    },
    {
      heading: 'What game 6 told us',
      paragraphs: [
        'The old school answer to a loss was to steady the ship with a quiet game and wait. That approach seems to ' +
          'have little appeal to the young generation. Gukesh came out to win back the point at once, and the ' +
          'pressure showed both on the clock and on the board. He learned the hard way that more haste can mean ' +
          'less speed.',
        'Sindarov, meanwhile, keeps surprising. Three games with Black, three different defences, and this time an ' +
          'exchange sacrifice that won the game without a single forcing line.',
        'Sindarov leads 4-2. After a rest day, game 7 is on Wednesday, with Sindarov playing White.',
      ],
    },
  ],
  moments: [
    {
      ply: 26,
      badge: { square: 'f3', text: '!' },
      heading: 'The exchange sacrifice, 13...Rxf3',
      paragraphs: ['The engine’s first choice, and level. The knight on f3 guarded d4, e5 and g5.'],
    },
    {
      ply: 28,
      heading: 'The initiative, 14...d4',
      arrows: [
        ['d4', 'c3'],
        ['d4', 'e3'],
      ],
      paragraphs: ['The pawn attacks the knight and the bishop. White needs two moves to save them.'],
    },
    {
      ply: 41,
      heading: 'The first mistake, 21.Qe2',
      paragraphs: ['Only 21.Rhe1 kept the balance.'],
    },
    {
      ply: 45,
      badge: { square: 'g4', text: '??' },
      heading: 'The queen leaves the king, 23.Qg4',
      paragraphs: ['23.h4 was the best defence. Gukesh had nine minutes left after this move.'],
    },
  ],
  baked: baked as BakedMoments,
  pgn,
  gameLabel: 'Gukesh 0-1 Sindarov',
  sources: [
    'the game and its clock times from the ',
    { text: 'Lichess broadcast', href: 'https://lichess.org/broadcast/fide-world-chess-championship-2026/game-6/b0ACq4LF' },
    '. Photos: ',
    { text: 'FIDE', href: 'https://www.flickr.com/photos/fide/albums' },
    '.',
  ],
};
