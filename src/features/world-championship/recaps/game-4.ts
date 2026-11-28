/**
 * Game 4's recap, from the owner's account of the game (messages of 2026-11-28: "nothing much happened, Gukesh was
 * again in control", 9.Qb1 "the silliest looking move", the trap 9...O-O 10.Nxd5; title by the owner), every chess
 * and clock claim checked:
 *   - Clocks: the [%clk] comments of the Lichess broadcast PGN (games/game-4.pgn), recap_game.py clocks 4. 9.Qb1 took
 *     Gukesh 7 s. Sindarov: 5...Nc6 17:58, 7...Be6 11:07, 9...Nxc3 7:44, 13...f6 13:45. Gukesh: 11.a4 25:19, 21.Rxe8
 *     14:38, 24.Bxd5+ 14:35. At the end Gukesh 6:31, Sindarov 18:17.
 *   - Evaluations: Stockfish 15.1 depth 26, White's view. Before 9.Qb1: 9.h3 +0.18, 9.Qb1 +0.14. After 9.Qb1:
 *     9...Nxc3 +0.09 (played), 9...O-O? 10.Nxd5! +1.08 (10...Bxd5 11.c4 hits the bishop, and the queen on b1 the
 *     knight on e4 it defends), also 9...Rb8 10.Nxd5 +0.64 and 9...Qd7 10.Nxd5 +0.81.
 *     Swings (bake-recap-moments.ts --swings, depth 16): White between +0.14 and +0.37 until 21...Rxe8, 0.00 after
 *     22.Re1, never more than 0.23 from there. Draw by repetition after 34.Qc8+ (30.Qc8+, 32.Qc8+, 34.Qc8+).
 *   - Games 1 and 3 opened 1.e4 e5 with the Berlin, game 2 was Gukesh's London (1.d4); game 4 is a Petroff.
 *   - Photos: FIDE's "Round 4" album (72177720336957086), checked by looking: 01286 both players at the board, 01192
 *     the handshake before the game (arbiter Marco Biagioli behind), 01199 Gukesh, 01221 Sindarov.
 */

import type { BakedMoments, GameRecap } from './types';
import pgn from './games/game-4.pgn?raw';
import baked from './moments/game-4.json';

export const GAME_4_RECAP: GameRecap = {
  slug: 'game-4',
  game: 4,
  kicker: 'World Championship 2026 · Game 4',
  title: 'Game 4: The silliest-looking move ever hid a wicked trap',
  subtitle: 'Gukesh ½-½ Sindarov, Geneva',
  lead:
    'Gukesh was in control again. With White he played 1.e4 for the first time in the match, and against ' +
    'Sindarov’s Petroff he produced 9.Qb1, the silliest-looking move of the match. Behind it lay a wicked trap. ' +
    'Sindarov sidestepped it, the balance held, and the game ended in a draw by repetition after 34 moves.',
  dateLabel: '28 November 2026',
  resultLine: 'Draw in 34 moves',
  scoreLine: 'Score: Sindarov 2 - 2 Gukesh',
  photo: {
    src: '/assets/news/wch-2026-game-4/players-at-the-board.webp',
    width: 1400,
    height: 933,
    alt: 'Gukesh leans over the board while Sindarov sits back with his hand on his chin in game 4',
    credit: 'FIDE / Michal Walusza',
  },
  /* Two strips of players-at-the-board.webp: Gukesh over the board, Sindarov looking up (CREDITS.md). */
  cardImage: '/assets/news/wch-2026-game-4/card-split.webp',
  sections: [
    {
      heading: 'The Petroff',
      /* The position after the moves the paragraph names, 1.e4 e5 2.Nf3 Nf6 3.d4 Nxe4 4.dxe5 d5 5.Be2 Nc6. */
      diagram: {
        fen: 'r1bqkb1r/ppp2ppp/2n5/3pP3/4n3/5N2/PPP1BPPP/RNBQK2R w KQkq - 2 6',
        atParagraph: 0,
        lastMove: ['b8', 'c6'],
        caption: 'After 5...Nc6',
      },
      paragraphs: [
        'In game 2 Gukesh opened with 1.d4 and the London. This time he played 1.e4, and Sindarov answered with the ' +
          'Petroff, 2...Nf6, a defence known as one of the most solid in chess. Gukesh went for 3.d4, and after 3...Nxe4 ' +
          '4.dxe5 d5 5.Be2 Nc6 both sides had their pieces out quickly.',
        'Gukesh played his first six moves in under three minutes, a sure sign that he was still deep in his preparation, ' +
          'while Sindarov stopped for eighteen minutes over 5...Nc6.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-4/handshake.webp',
        width: 1400,
        height: 933,
        alt: 'Gukesh and Sindarov shake hands across the board before game 4, the arbiter standing behind them',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'The queen goes to b1',
      /* The trap, a line not played: 9...O-O 10.Nxd5!! (+1.08). FEN from the game after 9.Qb1 and 9...O-O. */
      diagram: {
        fen: 'r2q1rk1/1pp1bppp/p1n1b3/3pP3/4n3/2N1BN2/PPP1BPPP/RQ3RK1 w - - 6 10',
        atParagraph: 1,
        lastMove: ['e8', 'g8'],
        arrows: [['c3', 'd5']],
        badge: { square: 'd5', text: '!!' },
        caption: 'If 9...O-O, then 10.Nxd5!! wins a pawn',
      },
      paragraphs: [
        'On move 9 Gukesh put his queen on b1, in a matter of seconds. At first sight it looked like the silliest move of ' +
          'the match, the queen tucked into the corner behind its own pieces, a move nobody would have guessed.',
        'Appearances were deceptive. It was a wicked trap. From b1 the queen eyes Black’s knight on e4 along the ' +
          'diagonal. Had Sindarov castled, the devilish 10.Nxd5!! would have won a pawn. After 10...Bxd5 11.c4 the bishop on d5 is attacked, ' +
          'and that bishop is the knight’s only guard. The engine gave White more than a pawn after the ' +
          'castling.',
        'There was method in the madness, too. The engine rated 9.Qb1 as highly as the natural 9.h3.',
        'Sindarov thought for almost eight minutes and refused the bait. He traded knights with 9...Nxc3, and the ' +
          'balance was restored.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-4/gukesh-thinking.webp',
        width: 1400,
        height: 933,
        alt: 'Gukesh at the board in game 4, his hands at his neck as he thinks',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'Gukesh keeps the pressure',
      paragraphs: [
        'Gukesh nursed a small edge for a long time. He pushed his a-pawn to a5 and brought his queen to b4, and ' +
          'Sindarov had to answer carefully. After 22.Re1 all the rooks came off the board, and with them went ' +
          'White’s last chances. Five moves later the bishops were traded too, leaving a queen ending.',
        'With only queens and pawns left, Gukesh gave check after check from c8 and b7, the black king shuttled ' +
          'between f7 and f8, and after 34.Qc8+ the same position appeared for the third time. The game was drawn.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-4/sindarov-at-the-board.webp',
        width: 1400,
        height: 933,
        alt: 'Sindarov looks down at the board in game 4 as Gukesh reaches for a piece',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'What game 4 told us',
      paragraphs: [
        'Not much happened on the board, but the first move spoke volumes. In his first game with White ' +
          'Gukesh played 1.d4, and in his second he switched to 1.e4. It is a strong message to Sindarov and his ' +
          'team. They cannot know what is coming, and preparing for Gukesh’s openings will not be easy.',
        'Expect more surprises like this one, and rare variations. Gukesh looked in control again, as in game 3, and ' +
          '9.Qb1 showed how deep his preparation goes.',
        'Sindarov passed the test. He saw through the trap, gave nothing away and finished with more time on his clock.',
        'The score is 2-2. Game 5 is on Sunday, with Sindarov playing White.',
      ],
    },
  ],
  moments: [
    {
      ply: 17,
      heading: 'The wicked trap, 9.Qb1',
      paragraphs: [
        'The queen eyes the knight on e4. Castling now would lose a pawn to 10.Nxd5. Sindarov wisely traded ' +
          'knights with 9...Nxc3 instead.',
      ],
    },
    {
      ply: 43,
      heading: 'The rooks come off, 22.Re1',
      paragraphs: ['After this the engine gives exactly 0.00, and White’s small edge is gone.'],
    },
    {
      ply: 59,
      heading: 'The checks begin, 30.Qc8+',
      paragraphs: ['The queen checks from c8 and b7 until the position comes back for the third time.'],
    },
  ],
  baked: baked as BakedMoments,
  pgn,
  gameLabel: 'Gukesh ½-½ Sindarov',
  videoId: 'FTA2RC71GgA',
  sources: [
    'the game and its clock times from the ',
    { text: 'Lichess broadcast', href: 'https://lichess.org/broadcast/fide-world-chess-championship-2026/game-4/wIwJtPqz' },
    '. Photos: ',
    { text: 'FIDE', href: 'https://www.flickr.com/photos/fide/albums' },
    '.',
  ],
};
