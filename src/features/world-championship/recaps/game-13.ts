/**
 * Game 13's PREVIEW (owner, 2026-12-10: the page live and indexed before the game, as the title may be decided today).
 * It becomes the quick report during the game and the full recap after it, on the same URL. Every claim checked:
 *   - Match: Sindarov 7 - 5 Gukesh after game 12 (game-12.ts); 7½ wins and 7-7 goes to a tiebreak (match.ts).
 *   - Colours: Gukesh had White in game 12, so Sindarov has White today and Gukesh in game 14 (colours alternate).
 *   - Start: 15:00 Geneva, the Lichess round's startsAt (14:00 UTC).
 *   - Photo: game 12's (FIDE / Michal Walusza 03133), as no game 13 photo exists yet; the caption says so. The share
 *     image wch-2026-game-13.jpg is cut from it. The full recap uses today's photo and a NEW share name (-v2).
 * No PGN yet: the page shows no board until the game's moves are in (`pgn: ''`).
 */

import type { BakedMoments, GameRecap } from './types';
import baked from './moments/game-13.json';

export const GAME_13_RECAP: GameRecap = {
  slug: 'game-13',
  game: 13,
  kicker: 'World Championship 2026 · Game 13',
  title: 'Game 13: a draw today makes Sindarov world champion',
  subtitle: 'Sindarov vs Gukesh, Geneva',
  lead:
    'Sindarov leads 7-5 with two games left, and he has White in game 13. A draw today makes him world champion. ' +
      'Gukesh has to win this game and game 14 to take the match to a tiebreak. This is our preview, and our report ' +
      'follows during and after the game.',
  dateLabel: '10 December 2026',
  resultLine: 'Today',
  scoreLine: 'Score before the game: Sindarov 7 - 5 Gukesh',
  photo: {
    src: '/assets/news/wch-2026-game-12/sindarov-hands.webp',
    width: 1400,
    height: 933,
    alt: 'Sindarov at the board during game 12, the game he won to lead 7-5',
    credit: 'FIDE / Michal Walusza',
  },
  cardImage: '/assets/news/wch-2026-game-12/card-sindarov.webp',
  sections: [
    {
      heading: 'What each player needs',
      paragraphs: [
        'The match is played over 14 games, and 7½ points win it. Sindarov’s win in game 12 took him to 7, so a draw ' +
          'in either of the last two games is enough for the title.',
        'Gukesh has no room left. A win today would make it 7-6 and send the match to game 14, where he has White. ' +
          'If he wins both games, the match ends 7-7 and a tiebreak decides the champion.',
        'Game 13 started at 15:00 Geneva time, and FIDE is broadcasting it live.',
      ],
    },
  ],
  moments: [],
  baked: baked as BakedMoments,
  pgn: '',
  gameLabel: 'Sindarov - Gukesh, today',
  sources: [
    'the match score from the ',
    { text: 'Lichess broadcast', href: 'https://lichess.org/broadcast/fide-world-chess-championship-2026/game-13/S4C6oJ1k' },
    '. Photos: ',
    { text: 'FIDE', href: 'https://www.flickr.com/photos/fide/albums' },
    '.',
  ],
};
