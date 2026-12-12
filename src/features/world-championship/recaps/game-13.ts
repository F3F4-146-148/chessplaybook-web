/**
 * Game 13's recap: Sindarov ½-½ Gukesh, 69 moves, Sindarov wins the match 7½-5½ and is world champion. A preview
 * went out before the game on this URL (owner, 2026-12-10); this is the full recap that replaced it. From the owner's
 * notes during the game (C:\Projects\recap-notes\wch-2026-game-13.md), every claim checked:
 *   - Moves and clocks: the Lichess broadcast PGN (games/game-13.pgn), recap_game.py clocks 13. After 27...Qxc8
 *     Gukesh had 1:14:08, Sindarov 47:12. 28...g6 took 39:48 (the owner remembered about 50 minutes), leaving Gukesh
 *     34:20 against 43:53. 42...Qc3 took 12:34. 63.Qe1 took 7:16 (Sindarov left with 4:50). At the end Sindarov had
 *     4:34, Gukesh 2:20. Sindarov's longest thinks: 19.b3 17:46, 37.Nb5 11:35, 17.Be3 9:33.
 *   - Opening: Sindarov opened 1.Nf3 in games 5 and 11 and 1.e4 in games 1, 3, 7 and 9. Against 1.e4 Gukesh had
 *     played 1...e5 (games 1, 3), the French (7) and 1...g6 (9): today's 1...c5 is his first Sicilian of the match.
 *   - Evaluations, White's view. Stockfish 15.1 depth 20 after every move (recap_engine.py moves 13): about -0.6 for
 *     Black from 18.Qe2 to 35...Kg7; 36...g5 -0.55 to -0.16 (SF: 36...Bc5); 42.Qe2 -0.14 to -0.97 (SF: 42.Kg1), the
 *     largest of the game; 46.Nxf7, 48.Nd8, 50.Nxe6 each SF's first choice; level (-0.05 to 0.00) from 61...Bf6 on.
 *     The moments' bake (Stockfish 18 lite, depth 20) agrees in direction: 28...g6 -0.71 to -0.50, 36...g5 -0.35 to
 *     -0.20 (its choice 36...Be7), 42.Qe2 0.00 to -0.66, and it has 55.Nxg5+ as White's first choice (SF 15.1 at
 *     depth 20 preferred 55.Qxd1, so the text makes no claim about that move's quality). Sizes in words.
 *   - Material after 56.Qxd1 (python-chess): White a queen and five pawns (a4 b3 f2 g4 h3), Black a queen, a bishop
 *     and two pawns (a5 g5). 59.h4 attacked the pawn on g5.
 *   - Photos: FIDE / Michal Walusza, the album 14:44-15:38 Geneva (the first-move ceremony at 15:00:28, so the clocks
 *     start about 15:01): 03322 (15:12:12, during Sindarov's 6:38 on 12.Nc3: a section photo and the share image
 *     wch-2026-game-13-v2.jpg), 03346 (15:29:36, Gukesh's 7:52 on 13...d5), 03340 (15:24:35, Sindarov's 7:23 on
 *     13.Ne4: the header, so the News list shows him alone on phones, and the News card, a 3:4 crop). No photo of the end yet.
 *   - Match: 7½ wins (match.ts). Sindarov led 7-5 before the game, 7½-5½ after, so game 14 is not played. His
 *     record from games/game-1..13.pgn: won 5, 6, 12, lost 11, drew the other nine.
 *   - The players (our published, sourced pages): Sindarov born 8 December 2005 (WorldChampionship2026Announced),
 *     the 2025 World Cup's youngest ever winner and the 2026 Candidates with 10/14 unbeaten, the best score in the
 *     modern format (SindarovGukeshHeadToHead, CandidatesConclusion2026); Gukesh won the title in December 2024 at
 *     18, born in the same school year (SindarovGukeshHeadToHead); Sindarov in Uzbekistan's gold medal team at the
 *     44th Chess Olympiad, 2022 (WCH_2026_ANNOUNCEMENT_BRIEF, the announcement page), and on board two of
 *     Uzbekistan's open gold at the 46th Olympiad, Samarkand, 15-27 September 2026 (owner; Chess.com, World Chess,
 *     Wikipedia; FIDE "Uzbekistan's dream finish"; his own score differs between sources, so none is given). The Carlsen comparison is our opinion, said so.
 */

import type { BakedMoments, GameRecap } from './types';
import pgn from './games/game-13.pgn?raw';
import baked from './moments/game-13.json';

export const GAME_13_RECAP: GameRecap = {
  slug: 'game-13',
  game: 13,
  kicker: 'World Championship 2026 · Game 13',
  title: 'Game 13: defence wins championships, and Sindarov is world champion',
  /* A gold cup after "world champion" (owner: bigger than the gift, a world title cup). */
  titleIcon: 'cup',
  subtitle: 'Sindarov ½-½ Gukesh, Geneva',
  lead:
    'Defence wins championships, and it did again today. Gukesh did all the right things in game 13. He built an ' +
      'edge, kept it for forty moves and pushed a passed pawn all the way to a new queen. Sindarov’s defence was out of ' +
      'this world. He drew in 69 moves, won the match 7½-5½ and is the new world champion.',
  dateLabel: '10 December 2026',
  resultLine: 'Draw in 69 moves',
  scoreLine: 'Final score: Sindarov 7½ - 5½ Gukesh',
  /* Sindarov alone (owner, 2026-12-10: the News list shows him alone; phones show this photo, wider screens the card). */
  photo: {
    src: '/assets/news/wch-2026-game-13/sindarov-ne4.webp',
    width: 1400,
    height: 933,
    alt: 'Sindarov during his seven-minute think on 13.Ne4',
    credit: 'FIDE / Michal Walusza',
  },
  /* The News card: Sindarov, the new champion, centred (owner rule, 600x800), a 3:4 crop of 03340. */
  cardImage: '/assets/news/wch-2026-game-13/card-sindarov.webp',
  sections: [
    {
      heading: '1.e4, and Gukesh’s first Sicilian',
      paragraphs: [
        'Sindarov needed only a draw, and he chose the well established 1.e4 instead of the riskier 1.Nf3 he had ' +
          'played in games 5 and 11. Gukesh had to win, and he answered with the Sicilian, his first of the match and a ' +
          'very natural choice for a must-win game.',
        'After 2.c3 Nf6 3.e5 Nd5 the game went into a quiet line, and 9.Bxc6+ bxc6 gave Black doubled c-pawns and ' +
          'the bishop pair. Gukesh played confidently and fast. From 18.Qe2 the engine gave Black about two-thirds of a ' +
          'pawn, and after 27...Qxc8 he had 1:14 on his clock against Sindarov’s 47 minutes. He was ahead on the board ' +
          'and on the clock.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-13/gukesh-d5.webp',
        width: 1400,
        height: 933,
        alt: 'Gukesh during his eight-minute think on 13...d5',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'Forty minutes on one move',
      diagram: {
        fen: '8/2q2pk1/4p2p/p2pP1p1/1b1N2P1/1P5P/P3QPK1/8 w - - 0 37',
        atParagraph: 2,
        lastMove: ['g6', 'g5'],
        caption: 'The position after 36...g5, with Black’s kingside pawns fixed and the pawn on g5 a target',
      },
      paragraphs: [
        'Then, out of the blue, the strong spell broke. Gukesh spent almost forty minutes on 28...g6 and threw his clock ' +
          'advantage out of the window. He came out of the think with 34 minutes against Sindarov’s 44. The position ' +
          'was still slightly better for Black, but an edge like that is very hard to keep going into an endgame ' +
          'with the clock running down.',
        'In our view the second half of the game brought back the undecided Gukesh we saw earlier in the match. After ' +
          'the long think he chose a controlled path, safe moves that spoiled nothing, kept the small advantage and ' +
          'left the pressure on Sindarov for the end of the game.',
        'We think 36...g5 was a mistake. It fixed the pawns on the kingside, weakened the cover around Black’s king and ' +
          'gave White something to aim at, the pawn on g5, to be attacked with h4 or f4. The engine’s edge for Black ' +
          'shrank to about a fifth of a pawn. Much later, 59.h4 did exactly that.',
      ],
    },
    {
      heading: 'A roller coaster after the time control',
      diagram: {
        fen: '8/3Q2bk/4N2p/p3q1p1/P5P1/1P5P/5PK1/3q4 w - - 0 55',
        atParagraph: 2,
        lastMove: ['d2', 'd1'],
        caption: 'The position after 54...d1=Q. Black has a new queen, and 55.Nxg5+ wins it back',
      },
      paragraphs: [
        'Sindarov’s one slip came right after the time control. 42.Qe2 let Gukesh in, and after a 12-minute think he ' +
          'played 42...Qc3 and took the e5 pawn with 43...Qxe5. Black was close to a pawn better, the largest edge of ' +
          'the game, and after 45...d4 his passed d-pawn started to run.',
        'What followed was one of the most complicated phases of the match. Instead of chasing the pawn, Sindarov went ' +
          'for Black’s king. 46.Nxf7, 48.Nd8 and 50.Nxe6 took the pawns around it while the d-pawn walked to d3 and ' +
          'd2, and each of the three was the engine’s first choice. Gukesh checked from e4 and e5 and then queened with ' +
          '54...d1=Q.',
        'The new queen lasted one move. 55.Nxg5+ hxg5 56.Qxd1 gave the knight back for it, and White was left with a ' +
          'queen and five pawns against a queen, a bishop and two pawns.',
      ],
    },
    {
      heading: 'Grace under pressure',
      diagram: {
        fen: '8/6k1/8/4b3/P3QPPp/1P5q/5K2/8 b - - 6 69',
        atParagraph: 1,
        lastMove: ['f1', 'f2'],
        caption: 'The final position after 69.Kf2, where the players agreed a draw',
      },
      paragraphs: [
        'With Gukesh on ten minutes and Sindarov on less than twenty, the rest of the game was played on the edge. ' +
          '59.h4 broke up Black’s kingside, 62.Qxa5 took the a-pawn, and from move 62 the engine gave a level game.',
        'Gukesh kept checking, but Sindarov’s king found shelter on f1 and f2. After 66...Qh3+ 67.Kf2 Qg3+ 68.Kf1 ' +
          'Qh3+ 69.Kf2 the players agreed a draw. Sindarov had 4 minutes 34 seconds left, Gukesh 2 minutes 20.',
      ],
      photo: {
        src: '/assets/news/wch-2026-game-13/at-the-board.webp',
        width: 1400,
        height: 933,
        alt: 'Sindarov and Gukesh at the board about ten minutes into game 13, while Sindarov thought over 12.Nc3',
        credit: 'FIDE / Michal Walusza',
      },
    },
    {
      heading: 'Sindarov is world champion',
      paragraphs: [
        'The draw gives Sindarov 7½ points, the score that wins the match, so game 14 will not be played. He beats ' +
          'Gukesh 7½-5½, with three wins, one loss and nine draws, and is the new world champion.',
        'Both players played an extremely good game today, of very high quality, and in our view one of the best ' +
          'games of the match. Gukesh did all the right things and put Sindarov under a lot of pressure. Sindarov’s ' +
          'defence, with the title on the line and minutes on his clock, was out of this world.',
        'Gukesh can hold his head high. He won the title at 18 and gives it up at 20, to a player born in the same ' +
          'school year, and in his last game as champion he fought to the very end. In our view the match turned less ' +
          'on his chess than on his clock and his doubts, the long thinks that came at the wrong moments, as it did ' +
          'again today.',
        'The lion’s share of the praise goes to Sindarov. He first made his name with Uzbekistan’s gold at the 2022 ' +
          'Olympiad. Then, in little more than a year, he won the World Cup as its ' +
          'youngest ever winner, the Candidates with a record ten points from fourteen, unbeaten, a second Olympiad ' +
          'gold with Uzbekistan, on board two at home in Samarkand in September, and now the world title, two days after his 21st ' +
          'birthday. In this match he lost game 11, answered with a ' +
          'masterpiece in game 12, and today defended with a poise beyond his years.',
        'In our view the torch has passed. Sindarov has the look of a superstar, a player who can take over from ' +
          'Carlsen as the face of the game, and perhaps go even beyond.',
      ],
    },
  ],
  moments: [
    {
      ply: 56,
      heading: '28...g6, almost forty minutes',
      paragraphs: ['The longest think of the game. Black stayed about half a pawn better, but Gukesh now had less time than Sindarov.'],
    },
    {
      ply: 72,
      heading: '36...g5, the pawns fixed',
      paragraphs: ['The engines preferred a bishop move (36...Bc5 or 36...Be7). After 36...g5 Black’s edge fell to about a fifth of a pawn.'],
    },
    {
      ply: 83,
      heading: '42.Qe2, Sindarov’s one slip',
      paragraphs: ['42.Kg1 kept the balance. After 42...Qc3 and 43...Qxe5 Black won the e5 pawn and was close to a pawn better.'],
    },
    {
      ply: 91,
      heading: '46.Nxf7, the counterattack',
      paragraphs: ['The engine’s first choice. White’s knight takes the pawns around Black’s king while the d-pawn runs.'],
    },
    {
      ply: 108,
      heading: '54...d1=Q, a new queen',
      paragraphs: ['The passed pawn reaches d1, but White’s queen on d7 already looks down the d-file.'],
    },
    {
      ply: 109,
      heading: '55.Nxg5+, the knight for the queen',
      paragraphs: ['After 55...hxg5 56.Qxd1 White had a queen and five pawns against a queen, a bishop and two pawns.'],
    },
  ],
  baked: baked as BakedMoments,
  pgn,
  gameLabel: 'Sindarov ½-½ Gukesh',
  sources: [
    'the game and its clock times from the ',
    { text: 'Lichess broadcast', href: 'https://lichess.org/broadcast/fide-world-chess-championship-2026/game-13/S4C6oJ1k' },
    '. Photos: ',
    { text: 'FIDE', href: 'https://www.flickr.com/photos/fide/albums' },
    '.',
  ],
};
