import type { Chapter } from '../../story/types';

/*
  Chapter 7, 2026: Samarkand and the world title (W4, Sindarov plan B4). The match is told as our recaps told it (every
  claim there checked against the broadcast PGN and the engine); results from our game records. Quotes are his own,
  from the press conference after game 13 as printed by Chess.com, whose reporter was there. Facts from the research file
  (sections 4 and 8). Left out: the prize money, the seconds' names (not given in full), Carlsen's and Kasparov's words
  on game 6 (relayed, not original).
*/
export const GENEVA: Chapter = {
  slug: 'geneva-2026',
  number: 7,
  title: 'Geneva',
  years: '2026',
  summary: 'Olympiad gold at home in Samarkand, then Gukesh beaten 7½-5½: the 19th world champion, at 21.',
  art: '/assets/images/champions/sindarov-v1/ep7-geneva-2026-1600.webp',
  artCredit: 'Photo: FIDE / Michal Walusza',
  reviewed: '12 December 2026',
  blocks: [
    { kind: 'h', text: 'Samarkand' },
    { kind: 'p', text: "In September the Olympiad came to Uzbekistan, to Samarkand. Sindarov played board two behind Abdusattorov, scored 7 from 10, and won the bronze medal for his board. Uzbekistan won the gold again, its second Olympiad title, this time at home." },
    { kind: 'p', text: "On the December rating list he was 2782, number four in the world. Gukesh, the champion, was 2710." },
    { kind: 'h', text: 'The match' },
    { kind: 'p', text: "The match for the world title was played at the Fondation Martin Bodmer in Cologny, on the edge of Geneva, from 24 November. It was set at fourteen games, the first to 7.5 points winning. The first four were drawn." },
    { kind: 'board', marks: { fen: 'r1bq2k1/pp2p1bp/1nn3p1/3p4/8/2N1BrQ1/PPP2PPP/2KR1B1R w - - 0 14', lastMove: ['f6', 'f3'] }, caption: 'Gukesh - Sindarov, World Championship 2026, game 6, after 13...Rxf3. The rook is given for the knight, and the white king, castled long, comes under fire.', game: { id: 68450, ply: 26, label: 'Gukesh - Sindarov, World Championship 2026, game 6' } },
    { kind: 'p', text: "In game 5 Sindarov opened with 1.Nf3 and a King's Indian Attack. The game seemed to be heading for a draw when Gukesh, short of time, offered a queen trade. Sindarov took the rook ending, and Gukesh resigned on move 47. The next day, with Black, he played the Hyperaccelerated Dragon and gave up the exchange on move 13. Gukesh spent most of his time looking for a way through, and the attack swept him off the board in 25 moves. Sindarov led 4-2." },
    { kind: 'link', text: 'Read our recap of game 6', to: '/news/world-championship-2026/game-6' },
    { kind: 'p', text: "Four more draws followed. At 6-4, in game 11, he chose a sharp game he did not need, went wrong in the rook ending and lost after 68 moves. The lead was one point, with three games left." },
    { kind: 'h', text: 'His birthday' },
    { kind: 'board', marks: { fen: '1k2r3/1p1brpR1/p2p4/2p4p/2P2b1P/1PPB1P2/P1K1qBQ1/7R w - - 2 34', lastMove: ['e6', 'e2'] }, caption: 'Gukesh - Sindarov, World Championship 2026, game 12, after 33...Qe2+, the queen sacrifice.', game: { id: 68456, ply: 66, label: 'Gukesh - Sindarov, World Championship 2026, game 12' } },
    { kind: 'p', text: "Game 12 was played on 8 December, his 21st birthday. He had Black. Gukesh came to test his nerves, and Sindarov answered with the best game of the match, thirty-three moves without a mistake, ending with a queen sacrifice, 33...Qe2+. Taking the queen loses, because after 34.Bxe2 Rxe2+ 35.Kd1 Rd2+ 36.Kc1 Ree2 both black rooks reach the second rank. Gukesh resigned. Sindarov led 7-5 and needed one draw." },
    { kind: 'link', text: 'Read our recap of game 12', to: '/news/world-championship-2026/game-12' },
    { kind: 'p', text: "He got it on 10 December, in game 13, but he had to dig deep for it. Gukesh built an advantage, kept it for forty moves and pushed a passed pawn through to a new queen. Sindarov defended and drew in 69 moves. He won the match 7½-5½." },
    { kind: 'h', text: 'Champion' },
    { kind: 'p', text: "He became the 19th world chess champion, the first from Uzbekistan, and at 21 the second youngest after Gukesh himself. At the press conference he spoke about the match and about his year." },
    { kind: 'quote', text: "I didn't lose any stupid games. This makes me proud.", who: 'Javokhir Sindarov', source: 'press conference after game 13, Geneva, 10 December 2026' },
    { kind: 'quote', text: "I am very proud of the 2026 year. I think this is really my best year in chess.", who: 'Javokhir Sindarov', source: 'press conference after game 13, Geneva, 10 December 2026' },
    { kind: 'link', text: 'Read our recap of game 13', to: '/news/world-championship-2026/game-13' },
  ],
  famous: ['geneva-2026-game-5', 'geneva-2026-game-6', 'geneva-2026-game-12'],
  games: [
    { id: 68449, label: 'Sindarov - Gukesh, World Championship 2026, game 5' },
    { id: 68450, label: 'Gukesh - Sindarov, World Championship 2026, game 6' },
    { id: 68455, label: 'Sindarov - Gukesh, World Championship 2026, game 11' },
    { id: 68456, label: 'Gukesh - Sindarov, World Championship 2026, game 12' },
    { id: 68457, label: 'Sindarov - Gukesh, World Championship 2026, game 13' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: 46th Olympiad 2026, World Championship 2026' },
    { label: 'Chess Playbook, our recaps of the World Championship 2026, games 1-13', url: '/world-championship-2026' },
    { label: 'FIDE, "Javokhir Sindarov is writing a new page in chess history", 13 November 2026', url: 'https://fide.com/javokhir-sindarov-is-writing-a-new-page-in-chess-history' },
    { label: 'FIDE, the match schedule, format and prize fund, 14 September 2026', url: 'https://www.fide.com/salesforce-fide-world-championship-match-2026-schedule-format-and-prize-fund-confirmed/' },
    { label: 'Wikipedia, "World Chess Championship 2026"', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_2026' },
    { label: 'Chess.com, December 2026 FIDE rating list', url: 'https://www.chess.com/news/view/december-2026-fide-rating-list' },
    { label: 'Chess.com, World Championship game 13 report, 10 December 2026', url: 'https://chess.com/news/view/2026-fide-world-chess-championship-game-13' },
    { label: 'kun.uz, "Javokhir Sindarov makes history as Uzbekistan\'s first world chess champion", 11 December 2026', url: 'https://kun.uz/en/news/2026/12/11/javokhir-sindarov-makes-history-as-uzbekistans-first-world-chess-champion-64285' },
  ],
};
