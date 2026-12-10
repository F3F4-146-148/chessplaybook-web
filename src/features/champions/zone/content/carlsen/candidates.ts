import type { Chapter } from '../../story/types';

/*
  Chapter 3, the Candidates at sixteen (2005-2007) (#654, Carlsen plan B4). Every fact is in the fact log
  (docs/Features Development/champion-facts/carlsen-2005-2010.md, sections A to C; Nielsen in carlsen-the-person.md
  fact 61) with its sources. Websites are never named in the text (owner, 10 Dec). Left out: the size of the World Cup
  field and his seeding (one source), "the youngest ever in the Candidates" (one source), the Linares performance
  rating. Every score, round and result below is read from our own game records as well.
*/
export const CANDIDATES: Chapter = {
  slug: 'candidates-2005-2007',
  number: 3,
  title: 'The Candidates at sixteen',
  years: '2005-2007',
  art: '/assets/images/champions/carlsen-v1/ep3-linares-2007-1024.webp',
  artCredit: "Photo: Óscar Javier García Baudet, CC BY 3.0, Wikimedia Commons",
  summary: 'A World Cup at fourteen that opened the way to the Candidates, and a match with Aronian that went to the last blitz game.',
  reviewed: '10 December 2026',
  blocks: [
    { kind: 'h', text: 'Khanty-Mansiysk' },
    { kind: 'p', text: "At the end of November 2005 he flew to Khanty-Mansiysk, in Siberia, for the World Cup, a knockout of two-game matches that was also a qualifier for the next world championship cycle. He was fourteen when it began and rated 2570, far down the list of players. The Danish grandmaster Peter Heine Nielsen, who years later would become his second, was there to help him, and his father came with him." },
    { kind: 'p', text: "He knocked out Zurab Azmaiparashvili, Farrukh Amonatov and Ivan Cheparinov. He turned fifteen during the event. In the fourth round he met the Russian grandmaster Evgeny Bareev: both classical games were drawn, and Bareev won the rapid tiebreak 1.5 to 0.5." },
    { kind: 'p', text: "That was not the end. The players knocked out in that round played on for the places that mattered, and the places down to tenth carried a seat in the Candidates. He beat Joël Lautier, then Vladimir Malakhov in a long tiebreak, and lost the last match, for ninth place, to Gata Kamsky. Tenth was enough. Over the whole event he played 26 games, rapid and blitz included, won 11, drew 8 and lost 7." },
    { kind: 'h', text: 'Wijk aan Zee and Linares' },
    { kind: 'p', text: "In January 2006 he was back at Wijk aan Zee, now in the B group. He scored 9 points from 13 and shared first place with the Russian grandmaster Alexander Motylev, the only player who beat him there. Both were invited to the A group for 2007." },
    { kind: 'p', text: "The A group in January 2007 was the first time he met the world's best as a regular. It was hard going: no wins, nine draws and four losses, 4.5 from 13. Six weeks later, at Morelia and Linares he scored 7.5 from 14 with four wins, and finished level on points with Alexander Morozevich in second place, a point behind Viswanathan Anand." },
    { kind: 'h', text: 'Elista, against Aronian' },
    { kind: 'p', text: "The Candidates matches were played in Elista, in the south of Russia, at the end of May 2007: sixteen-year-old Carlsen against Levon Aronian of Armenia, who had knocked him out in Tripoli three years before. Six classical games, then rapid and blitz if needed." },
    { kind: 'p', text: "Aronian won the first game with Black. Carlsen won the third, Aronian the fourth. In the fifth game, with White, Carlsen ground his way through a long ending and won in 49 moves, and the match stood at 2.5 each. The sixth game was drawn." },
    { kind: 'board', marks: { fen: '5R2/5p1k/4bP1p/3pNP1p/2pP4/r7/6PK/8 b - - 0 39', lastMove: ['f4', 'f5'] }, caption: 'Carlsen - Aronian, Elista 2007, game 5, after 39.f5. Two moves later the white rook took on f7, next to the black king, and Carlsen went on to win.', game: { id: 54396, ply: 77, label: 'Carlsen - Aronian, Candidates, Elista 2007, game 5' } },
    { kind: 'p', text: "On 3 June came the tiebreak, four rapid games. Aronian won the first. Two draws followed, and Carlsen had to win the last one. He did, in 84 moves, and the match went to blitz. There Aronian won both games, and the match, 7 to 5." },
    { kind: 'p', text: "Carlsen was out in the first round, but he had taken one of the world's top players to the last game of a twelve-game match. He was sixteen." },
  ],
  games: [
    { id: 54148, label: 'Bareev - Carlsen, World Cup, Khanty-Mansiysk 2005, tiebreak' },
    { id: 54157, label: 'Carlsen - Kamsky, World Cup, Khanty-Mansiysk 2005, places 9-10' },
    { id: 54171, label: 'Motylev - Carlsen, Corus B, Wijk aan Zee 2006' },
    { id: 54394, label: 'Carlsen - Aronian, Candidates, Elista 2007, game 3' },
    { id: 54396, label: 'Carlsen - Aronian, Candidates, Elista 2007, game 5' },
    { id: 54401, label: 'Carlsen - Aronian, Candidates, Elista 2007, rapid game 4' },
    { id: 54403, label: 'Carlsen - Aronian, Candidates, Elista 2007, blitz game 2' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: his games of 2005 to 2007 (events, rounds, opponents, results, moves)' },
    { label: '"Bareev defeats Carlsen, Bacrot KO\'s Lautier", ChessBase, 9 December 2005', url: 'https://en.chessbase.com/post/bareev-defeats-carlsen-bacrot-ko-s-lautier' },
    { label: '"Khanty-Mansiysk: The prodigies are through", ChessBase, 15 December 2005', url: 'https://en.chessbase.com/post/khanty-mansiysk-the-prodigies-are-through' },
    { label: '"Players and performances in Khanty-Mansiysk", ChessBase, December 2005', url: 'https://en.chessbase.com/post/players-and-performances-in-khanty-mansiysk' },
    { label: 'FIDE World Cup 2005 crosstable, brasilbase.pro.br', url: 'https://brasilbase.pro.br/rot2005f.htm' },
    { label: '"Corus R13: Anand and Topalov win Wijk", ChessBase, 29 January 2006', url: 'https://en.chessbase.com/post/corus-r13-anand-and-topalov-win-wijk' },
    { label: '"Wijk aan Zee 2007, final impressions", ChessBase, 29 January 2007', url: 'https://en.chessbase.com/post/wijk-aan-zee-2007-final-impreions' },
    { label: '"Linares R14: Anand wins Morelia-Linares by a full point", ChessBase, 10 March 2007', url: 'https://en.chessbase.com/post/linares-r14-anand-wins-morelia-linares-by-a-full-point' },
    { label: 'The Week in Chess 656 (Candidates matches, Elista)', url: 'https://theweekinchess.com/html/twic656.html' },
    { label: '"Elista R05: Carlsen strikes back, Grischuk advances", ChessBase, 1 June 2007', url: 'https://en.chessbase.com/post/elista-r05-carlsen-strikes-back-grischuk-advances' },
    { label: '"Candidates Matches, Round 7", Chess.com, June 2007', url: 'https://www.chess.com/news/view/candidates-matches---round-7-' },
    { label: '"Nielsen switches from Anand to Carlsen", ChessBase, 31 January 2013', url: 'https://en.chessbase.com/post/nielsen-switches-from-anand-to-carlsen' },
  ],
};
