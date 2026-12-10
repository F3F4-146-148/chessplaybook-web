import type { Chapter } from '../../story/types';

/*
  Chapter 1, a late start and a year on the road (#654, Carlsen plan B4). Every fact is in the fact log
  (docs/Features Development/champion-facts/carlsen-1990-2004.md) with its sources: websites are never named in the
  text (owner, 10 Dec); people are, when a fact is their own account; the disputed ones (how old he was when he first saw chess, which sisters, the
  parents' work, the year the Microsoft sponsorship began) are left out or said in the safe wording the log gives.
  Scores, results and opponents are read from our own game records. A living person: nothing about his family beyond
  what he and they made public.
*/
export const LATE_START: Chapter = {
  slug: 'late-start-1990-2003',
  number: 1,
  title: 'A late start',
  years: '1990-2003',
  art: '/assets/images/champions/carlsen-v1/ep1-wijk-aan-zee-2004-1600.webp',
  artCredit: "Photo: Fotopersbureau De Boer, CC0, Wikimedia Commons",
  summary: 'A boy who preferred football and skiing, a chess club at eight, and a year when the family took to the road.',
  reviewed: '10 December 2026',
  blocks: [
    { kind: 'h', text: 'Lommedalen' },
    { kind: 'p', text: "Sven Magnus Øen Carlsen was born on 30 November 1990 in Tønsberg, in the south of Norway. He grew up in Lommedalen, in Bærum, just west of Oslo, with his parents and his sisters, among them his older sister Ellen. As a small boy he cared more for football and skiing than for chess." },
    { kind: 'p', text: "The family spent about a year in Belgium, where Henrik worked, and came home earlier than planned, when Magnus was seven. Years later he told the Oxford Union that had they stayed longer, he would probably never have taken up chess." },
    { kind: 'h', text: 'Not yet, then all at once' },
    { kind: 'p', text: "His father first showed him the game when he was around five, and it did not catch on. When Henrik tried again three years later, it did. Eight, Carlsen has said, was the right age for him. He played at home with his father and with Ellen, and at about eight he joined a chess club and began playing in tournaments, a late start by the standards of the game's prodigies." },
    { kind: 'p', text: "Henrik Carlsen remembered that it took a year or a year and a half before he saw real ambition in his son. Once it came, it did not leave. His first coach was the international master Torbjørn Ringdal Hansen. Then Simen Agdestein, then Norway's strongest player, took over his training and brought him into the chess classes of the Norwegian College of Elite Sport." },
    { kind: 'h', text: 'Crete, 2002' },
    { kind: 'p', text: "In November 2002, aged eleven, he played the world under-12 championship in Heraklion, on Crete. He finished second on tiebreak behind a Russian boy his age, Ian Nepomniachtchi. Their game in the eighth round was drawn. Nineteen years later the two would meet again, in a match for the world title." },
    { kind: 'h', text: 'The first norm' },
    { kind: 'board', marks: { fen: '8/8/8/6p1/2r5/1k4P1/p3K3/2R5 w - - 4 64', lastMove: ['c3', 'b3'], arrows: [['a2', 'a1']] }, caption: 'Bluvshtein - Carlsen, Gausdal 2003, the final position. The pawn on a2 is about to queen, and White resigned.', game: { id: 53813, ply: 126, label: 'Bluvshtein - Carlsen, Gausdal 2003' } },
    { kind: 'p', text: "In January 2003 he went to the Troll Masters at Gausdal, in the Norwegian mountains. Twelve years old and rated 2279, he needed to win his last two games to make a norm for the international master title. In the final round, with Black, he beat the international master Mark Bluvshtein in 63 moves. He finished with 7 points from 10, the best result a twelve-year-old Norwegian had ever made." },
    { kind: 'p', text: "Six months later, at the Politiken Cup in Copenhagen, he scored 8 points from 11 and made his last international master norm. In the final round he beat Koneru Humpy of India." },
    { kind: 'h', text: 'A year on the road' },
    { kind: 'p', text: "In 2003 his parents made an unusual decision. They rented out their home and set off across Europe with the children for a year, travelling from one tournament to the next. Microsoft became his sponsor and helped to pay for the travel. The plan had been to teach the children on the road, and his father admitted later that not much schooling got done. The chess did. In his father's words, the boy who had started late came back from that year playing like a grandmaster." },
  ],
  games: [
    { id: 53796, label: 'Carlsen - Nepomniachtchi, world under-12 championship, Heraklion 2002' },
    { id: 53813, label: 'Bluvshtein - Carlsen, Troll Masters, Gausdal 2003' },
    { id: 53858, label: 'Carlsen - Koneru, Politiken Cup, Copenhagen 2003' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: his games of 2002 and 2003 (events, opponents, results)' },
    { label: 'Store norske leksikon, "Magnus Carlsen"', url: 'https://snl.no/Magnus_Carlsen' },
    { label: 'Sagar Shah, "Let the kid own the process and the result", interview with Henrik Carlsen, ChessBase, 2019', url: 'https://en.chessbase.com/post/let-the-kid-own-the-process-and-the-result-henrik-carlsen' },
    { label: 'Nina Berglund, "Norway nurtured Carlsen\'s triumph", News in English, 13 December 2021', url: 'https://www.newsinenglish.no/?p=154859' },
    { label: '"The Mozart of Chess", ChessBase, 27 January 2004', url: 'https://en.chessbase.com/post/the-mozart-of-che-' },
    { label: '"Magnificent Magnus, the world\'s youngest grandmaster", interview by Hans Olav Lahlum, ChessBase, 30 April 2004', url: 'https://en.chessbase.com/post/magnificent-magnus-the-world-s-youngest-grandmaster/25' },
    { label: '"Magnus Carlsen - now we are eighteen", ChessBase, 30 November 2008', url: 'https://en.chessbase.com/post/magnus-carlsen-now-we-are-eighteen' },
    { label: '"Magnus in the New Yorker", ChessBase, 14 March 2011 (on D. T. Max, "The Prince\'s Gambit")', url: 'https://en.chessbase.com/post/magnus-in-the-new-yorker' },
    { label: 'Suzanne Choney, "It\'s his move", Microsoft News Center, 17 November 2016', url: 'https://news.microsoft.com/features/its-his-move-world-chess-champion-magnus-carlsen-uses-microsoft-technology-to-collaborate-with-his-team-and-keep-strategies-secure/' },
    { label: 'Gausdal Troll Masters 2003, round 9 bulletin and results', url: 'https://www.bergensjakk.no/gausdal/troll2003/t03bull9.htm' },
    { label: 'James Pasley, "How Magnus Carlsen became the world\'s best chess player", Business Insider, 2023', url: 'https://www.yahoo.com/news/magnus-carlsen-went-worlds-best-110000944.html' },
  ],
};
