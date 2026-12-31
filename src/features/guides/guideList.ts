/** THE GUIDES (#1307), in the order a reader meets the questions in a review: the /guides page and "More guides". */
export const GUIDES = [
  {
    path: '/guides/what-is-a-good-accuracy-in-chess',
    title: 'What is a good accuracy in chess?',
    text: 'At 1200 to 1399 on Lichess, about 81 is normal and 87 or more is good. The table shows ratings from 600 to 2399, for wins and for losses.',
  },
  {
    path: '/guides/blunder-mistake-inaccuracy',
    title: 'Blunder, mistake, inaccuracy: what is the difference?',
    text: 'All three make your chances worse. A blunder costs the most. See the exact limits on Chess.com, Lichess and Chess Playbook, with four real examples.',
  },
  {
    path: '/guides/review-chess-com-games-free',
    title: 'How to review more than one Chess.com game a day for free',
    text: 'A free Chess.com account gets one full Game Review a day. Here are two free ways to review the rest.',
  },
] as const;

export type GuidePath = (typeof GUIDES)[number]['path'];
