/**
 * Game 7's recap, from the owner's notes written during the game (C:\Projects\recap-notes\wch-2026-game-7.md) and his
 * message after it (2026-12-02: Gukesh won the bishop for two pawns but Sindarov was never in danger; a very intense
 * game with a fair result; Gukesh very solid, in control all the time; Sindarov happy to play solid and never let the
 * game go wild), every chess and clock claim checked:
 *   - Clocks: the [%clk] comments of the Lichess broadcast PGN (games/game-7.pgn), recap_game.py clocks 7. 6...Ng6
 *     12:25, 7.a3 20:15 (Sindarov 1:34:26 left against Gukesh 1:46:19 after 7...Bf5), 10...O-O-O 13:21, 16...Nf8 12:38,
 *     after 18...f5 Gukesh 59:22, Sindarov 47:51. After 27...Rd5 Sindarov 33:25, Gukesh 32:24; 28.e6 19:25 (14:00 left).
 *     26...c5 offered a pawn: Black a pawn down from 27.dxc5 to 32...Nxe6, level again after 33.Rxg6 Rxh3.
 *     After 36...f4 Sindarov 2:25, Gukesh 6:28; after 39...Nxf8 Sindarov 1:44, Gukesh 2:05. 41...f2 16:55. At the end
 *     Sindarov 23:04, Gukesh 10:32. Gukesh after move 18 in game 1: 23:30, in game 5: 34:00.
 *   - Evaluations: Stockfish 15.1, White's view. Depth 20 after every move: White never more than +0.41 (after 16.Nh2
 *     and 35.Rg8+ the other way, -0.41), final +0.22. Depth 24, MultiPV 5: before 15... 15...Rh5 +0.10 first,
 *     15...Bf6 +0.35. Before 18... 18...f5 -0.15, every other move +0.65 or worse. Before 28. 28.Nf4 0.00, 28.e6 -0.19.
 *     Before 38... 38...Re4 -0.24, 38...Rf5 +0.06. Before 41... 41...f2 0.00 (first, with 41...c3).
 *   - The f-pawn: 18...f5, 36...f4, 40...f3, 41...f2 (one pawn). Before 42, the bishop on g1 attacked by f2 and Rh1;
 *     after 42.Bxf2 the rook on f5 recaptures down the f-file. Max |eval| over the game at depth 20: 0.41.
 *   - Material at the end: Black two rooks, a knight and the a-pawn, White two rooks and three pawns. The bishop was
 *     won by 41...f2 42.Bxf2 Rxf2, and White took a second pawn with 43.Rxc4.
 *   - Openings: Lichess masters explorer, 4...Nc6 985 games, 5.Nc3 74, 5...Nge7 5, 6.h3 2 (both 6...Bf5), 6...Ng6 none.
 *     Gukesh's earlier Black games: Berlins in games 1 and 3, a different defence in game 5.
 *   - Photos: FIDE's "Round 7" album (the owner's zip), checked by looking: 01925 Gukesh at the board, Sindarov in the
 *     foreground with his hand to his head (hero, the owner's pick), 01917 Gukesh with a slight smile early in the game,
 *     01843 Sindarov with his head in his hands early in the game, Nisenbaum DSC03549 the commentary hall.
 */

import type { BakedMoments, GameRecap } from './types';
import pgn from './games/game-7.pgn?raw';
import baked from './moments/game-7.json';

export const GAME_7_RECAP: GameRecap = {
  slug: 'game-7',
  game: 7,
  kicker: 'World Championship 2026 · Game 7',
  title: 'Game 7: Gukesh’s French resistance, and Sindarov holds',
  subtitle: 'Sindarov ½-½ Gukesh, Geneva',
  lead:
    'After two losses in a row, Gukesh turned over a new leaf. He came to game 7 with a new defence and a new way ' +
      'of using his clock. He answered 1.e4 with the French for the first time in the match, kept time in hand for ' +
      'most of the game and won a bishop for two pawns in the ending. Sindarov was happy to play solid, never let the ' +
      'game run wild, and was never in danger. After 48 moves the players shook hands on a draw, a result that did ' +
      'justice to a very intense game.',
  dateLabel: '2 December 2026',
  resultLine: 'Draw in 48 moves',
  scoreLine: 'Score: Sindarov 4½ - 2½ Gukesh',
  photo: {
    src: '/assets/news/wch-2026-game-7/gukesh-at-the-board.webp',
    width: 1400,
    height: 933,
    alt: 'Gukesh looks at the board in game 7, Sindarov in the foreground with his hand to his head',
    credit: 'FIDE / Michal Walusza',
  },
  /* The hero photo cut to the card's shape: Gukesh at the board. */
  cardImage: '/assets/news/wch-2026-game-7/card-portrait.webp',
  sections: [
    {
      heading: 'A French, and a game with pieces on the board',
      /* After 7.a3: Sindarov's 20-minute think, the game already out of the master games. */
      diagram: {
        fen: 'r1bqkb1r/ppp2ppp/2n3n1/3p4/3P4/P1N2N1P/1PP2PP1/R1BQKB1R b KQkq - 0 7',
        atParagraph: 1,
        lastMove: ['a2', 'a3'],
        caption: 'After 7.a3, Sindarov thought for 20 minutes',
      },
      paragraphs: [
        'Gukesh played the Berlin in games 1 and 3 and another defence in game 5. This time he answered 1.e4 with ' +
          '1...e6, the first French of the match. Sindarov went for the Exchange Variation, a line known for early ' +
          'trades, and Gukesh kept the pieces on with 4...Nc6 and 5...Nge7. He wanted a game, not a quick draw.',
        'Both players were out of the master games by move 6. Gukesh spent 12 minutes on 6...Ng6, a move with no game in ' +
          'the master database, and Sindarov answered with a long think of his own, 20 minutes on 7.a3. His ' +
          'moves h3 and a3 told us how he wanted to play. Two points ahead, he was in no mood to rock ' +
          'the boat.',
        'From there Gukesh played quickly. After 7...Bf5 he had almost 12 minutes more than Sindarov, the right direction ' +
          'after the time trouble of the earlier games. Both kings went to the queenside, and after 12.Bxf5 Qxf5 ' +
          'the light-squared bishops were gone. That suited Black. White’s remaining bishop moves on the dark ' +
          'squares, the same colour as his pawn on d4.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-7/gukesh-smiles.webp',
        width: 1400,
        height: 933,
        alt: 'Gukesh at the board early in game 7, with a slight smile',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'The bishop to f6, and back',
      /* After 20.fxe5: the protected passed pawn on e5, the bishop on e3 behind its own pawns (White blue). */
      diagram: {
        fen: '2kr1n1r/pppqb1p1/8/3pPp2/3P3p/P1NQB2P/1PP3P1/1K2R2R b - - 0 20',
        atParagraph: 1,
        lastMove: ['f4', 'e5'],
        caption: 'After 20.fxe5, a protected passed pawn on e5',
      },
      paragraphs: [
        '15...Bf6 was not Gukesh’s best moment. The bishop had to go back to e7 two moves later, and in between ' +
          'Sindarov brought his knight round with 16.Nh2 and 17.Ng4 and played 18.f4. Gukesh had to find 18...f5, ' +
          'the only move that kept the balance. Every other move left White clearly better.',
        'After 19.Ne5 Nxe5 20.fxe5 the pawn structure changed in White’s favour. A protected passed pawn on e5 is ' +
          'a long-term asset, and before it White had none. The evaluation did not change, because it weighs the ' +
          'other factors too, and the main one was the bishop on e3. With White’s pawns on d4 and e5, it was the ' +
          'wrong bishop, hemmed in by its own pawns.',
      ],
    },
    {
      heading: 'Into the ending, with time in hand',
      /* After 28.e6: the pawn goes forward before Black can take it (White blue). */
      diagram: {
        fen: '2k2n2/pp2b3/4P1p1/2Pr1p2/2p4r/P3B1RP/1PP1N3/1K3R2 b - - 0 28',
        atParagraph: 1,
        lastMove: ['e5', 'e6'],
        caption: 'After 28.e6, Sindarov had 14 minutes left',
      },
      paragraphs: [
        'The queens came off on move 23. Gukesh then offered a pawn with 26...c5, and after 27.dxc5 the e5 pawn ' +
          'had lost its support. Even a pawn down, Black was slightly better in the ending, though it would be very ' +
          'hard to win.',
        'Sindarov spent 19 minutes on 28.e6, pushing the pawn forward before Black could take it. The engine ' +
          'preferred 28.Nf4 by a fifth of a pawn, but the real cost was on the clock. He had 14 minutes left for 12 ' +
          'moves, against Gukesh’s 31. Gukesh won the pawn back with 32...Nxe6, and after 33.Rxg6 ' +
          'Rxh3 material was level again.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-7/sindarov-head-in-hands.webp',
        width: 1400,
        height: 931,
        alt: 'Sindarov at the board in game 7, his head in his hands',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'A passed pawn near the time control',
      /* After 36...f4: the passed f-pawn moves on (Black red), Sindarov short of time. */
      diagram: {
        fen: '4kb2/1p6/p3n3/2PNr3/2p2p2/P7/KPP3R1/3R2Br w - - 0 37',
        atParagraph: 0,
        lastMove: ['f5', 'f4'],
        caption: 'After 36...f4, Sindarov had two and a half minutes for four moves',
      },
      paragraphs: [
        'This time it was Sindarov who was short of time. After 36...f4 he had two and a half ' +
          'minutes for four moves, against Gukesh’s six and a half, and Black had a passed pawn on the f-file. The ' +
          'engine still called it level, but for a human the position was tricky, and one slip by White could have ' +
          'cost the game.',
        'Sindarov held his nerve. By move 39 both players were down to about two minutes, and both made the time ' +
          'control.',
      ],
    },
    {
      heading: 'The f-pawn wins a bishop',
      /* After 41...f2: the pawn and the rook on h1 both hit the bishop on g1, the rook on f5 behind the pawn (Black red). */
      diagram: {
        fen: '5n2/1p3k2/p7/2P2r2/2pR2R1/P7/KPP2p2/6Br w - - 0 42',
        atParagraph: 1,
        lastMove: ['f3', 'f2'],
        arrows: [
          ['f2', 'g1'],
          ['h1', 'g1'],
        ],
        badge: { square: 'f2', text: '!' },
        caption: 'After 41...f2, the pawn hits the bishop on g1',
      },
      paragraphs: [
        'The pawn that saved Black in the middlegame had one more job to do. It was the same pawn Gukesh had put on ' +
          'f5 with 18...f5, the only move, and in the ending it walked on, 36...f4, 40...f3.',
        'After the time control Gukesh thought for 17 minutes and played 41...f2. The pawn attacked the bishop on ' +
          'g1, which the rook on h1 was already hitting, and it threatened to take it and make a new queen. White ' +
          'had to take with 42.Bxf2, and the rook on f5 took back down the open file. Sindarov won a second pawn ' +
          'with 43.Rxc4, so Gukesh had won the bishop for two pawns.',
        'It was not enough to play for a win. Black’s king on f7 had no pawns left around it, and White’s two rooks ' +
          'could check it whenever they wanted. After 48 moves the players agreed a draw.',
      ],
    },
    {
      heading: 'What game 7 told us',
      paragraphs: [
        'Gukesh played a very solid game, and you could even say he was in control all the time. ' +
          'His time management was much better. After 18 moves he had an hour left, against 23 minutes in game 1 and ' +
          '34 in game 5, and near the end it was his opponent who was under pressure.',
        'It was also a game of very high quality from both players. The engine never gave either side more ' +
          'than four tenths of a pawn, from the first move to the last.',
        'Sindarov, two points to the good, did exactly what a leader needs to do. He played solid, never let the ' +
          'game go wild, and was never in danger.',
        'Sindarov leads 4½-2½. Game 8 is tomorrow, Thursday, with Gukesh playing White.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-7/commentary-hall.webp',
        width: 1400,
        height: 933,
        alt: 'The commentary hall in the fan zone during game 7, full of spectators',
        credit: 'FIDE / Y.E. Nisenbaum',
      },
    },
  ],
  moments: [
    {
      ply: 30,
      heading: 'The bishop to f6, 15...Bf6',
      paragraphs: ['15...Rh5 was the engine’s first choice. Two moves later the bishop went back to e7.'],
    },
    {
      ply: 36,
      heading: 'The only move, 18...f5',
      paragraphs: ['Every other move left White clearly better.'],
    },
    {
      ply: 55,
      heading: 'Nineteen minutes, 28.e6',
      paragraphs: ['Sindarov had 14 minutes left for 12 moves after this move.'],
    },
    {
      ply: 82,
      heading: 'The bishop for two pawns, 41...f2',
      badge: { square: 'f2', text: '!' },
      arrows: [
        ['f2', 'g1'],
        ['h1', 'g1'],
      ],
      paragraphs: ['After 42.Bxf2 Rxf2 43.Rxc4, a knight against two pawns.'],
    },
  ],
  baked: baked as BakedMoments,
  pgn,
  gameLabel: 'Sindarov ½-½ Gukesh',
  sources: [
    'the game and its clock times from the ',
    { text: 'Lichess broadcast', href: 'https://lichess.org/broadcast/fide-world-chess-championship-2026/game-7/OZYNuhhF' },
    '. Photos: ',
    { text: 'FIDE', href: 'https://www.flickr.com/photos/fide/albums' },
    '.',
  ],
};
