import type { Chapter } from '../../story/types';

/*
  Chapter 2, 2004: Wijk aan Zee, Reykjavik and the grandmaster title (#654, Carlsen plan B4). Every fact is in the fact
  log (docs/Features Development/champion-facts/carlsen-1990-2004.md, sections D to G) with its sources. Websites are never
  named in the text (owner, 10 Dec: public information needs no "according to ChessBase"); the one-source facts used
  (the brilliancy prize, the Aeroflot norm, "youngest in Tripoli", his verdict on the Kasparov game) are in the list. Left out as disputed or unread: his exact placing in the Reykjavik blitz, the
  exact day of the title, the Dubai performance rating, the 2004 interview boasts. Moves and results are read from our
  own game records, which also settle the Tripoli opponent (Aronian) and the Hoogeveen score (2/6, a win over Short).
*/
export const MOZART: Chapter = {
  slug: 'mozart-2004',
  number: 2,
  title: 'The Mozart of chess',
  years: '2004',
  art: '/assets/images/champions/carlsen-v1/ep2-ernst-2004-1600.webp',
  artCredit: "Photo: Fotoburo De Boer, CC0, Wikimedia Commons",
  summary: 'Thirteen years old: a win at Wijk aan Zee, a game with Kasparov, and the grandmaster title in four months.',
  reviewed: '10 December 2026',
  blocks: [
    { kind: 'h', text: 'Wijk aan Zee' },
    { kind: 'p', text: "In January 2004 he went to Wijk aan Zee, on the Dutch coast, for the Corus tournament, where the world's best play in the top group and the rising players in the groups below. He was thirteen, rated 2484, and entered in the C group. He won it with 10.5 points from 13, half a point ahead of the Dutch international master Sipke Ernst, with a performance of 2702. On the way he beat the Georgian grandmaster Merab Gagunashvili with Black, and his only loss came in the ninth round, against the Slovenian grandmaster Duško Pavasović. The result was his first norm for the grandmaster title, and the win put him in the B group for the next year." },
    { kind: 'board', marks: { fen: '3r1rk1/pp2bpp1/4pnNp/q1p4P/3P1B2/8/PPP1QPP1/1K1R3R b - - 1 18', lastMove: ['e5', 'g6'] }, caption: 'Carlsen - Ernst, Wijk aan Zee 2004, after 18.Ng6. The knight is offered on g6, and taking it opens the black king.', game: { id: 53918, ply: 35, label: 'Carlsen - Ernst, Wijk aan Zee 2004' } },
    { kind: 'p', text: "The game the tournament remembered came in the twelfth round, on 24 January, against Ernst himself, the player closest to him. It was a Caro-Kann. On his eighteenth move Carlsen put a knight on g6, where a pawn could take it. Ernst took, and the white queen, rooks and bishop came at his king. Eleven moves later it was mate, and the spectators gave it their prize for the most brilliant game." },
    { kind: 'board', marks: { fen: '5r2/pp1Q1k2/5r2/q1p5/3P4/6R1/PPP2PP1/1K6 b - - 3 29', lastMove: ['f5', 'd7'] }, caption: 'Carlsen - Ernst, Wijk aan Zee 2004, the final position after 29.Qd7, checkmate.', game: { id: 53918, ply: 57, label: 'Carlsen - Ernst, Wijk aan Zee 2004' } },
    { kind: 'p', text: "The American grandmaster and columnist Lubomir Kavalek called him the Mozart of chess. Chess had given the name to young players before, but this time it stayed." },
    { kind: 'h', text: 'Karpov and Kasparov' },
    { kind: 'p', text: "In February he played the Aeroflot Open in Moscow and scored 5.5 from 9, and made his second grandmaster norm." },
    { kind: 'p', text: "In March he was in Reykjavik for two events with some of the best players in the world. The first was a blitz tournament on 17 March, five minutes a game. There he beat the former world champion Anatoly Karpov, and the Norwegian papers carried the news the next morning. He lost his game with Garry Kasparov, the world's number one, and finished near the bottom of the table. The blitz decided the pairings for the rapid knockout that followed, and his low place gave him the second seed in the first round: Kasparov again." },
    { kind: 'board', marks: { fen: '8/8/2R2pk1/P5p1/8/5PK1/r4BP1/5b2 b - - 5 52', lastMove: ['b6', 'f2'] }, caption: 'Carlsen - Kasparov, Reykjavik Rapid 2004, game 1, the final position after 52.Bf2. White is a pawn up, with a passed pawn on a5, but the bishops run on squares of different colours, and the game was drawn.', game: { id: 53943, ply: 103, label: 'Carlsen - Kasparov, Reykjavik Rapid 2004, game 1' } },
    { kind: 'p', text: "On 18 March, with White, he drew the first game, a Queen's Gambit Declined, after 52 moves. Kasparov had been lucky to escape, and Carlsen said afterwards that he should have won it. In the second game, with Black in a King's Indian, Kasparov won in 32 moves and went through. He went on to win the whole event, beating Nigel Short in the final." },
    { kind: 'h', text: 'Grandmaster' },
    { kind: 'p', text: "In April he went to the Dubai Open, a nine-round Swiss with dozens of grandmasters. He finished on 6.5 from 9 without losing a game, half a point behind the winner, Shakhriyar Mamedyarov, and he completed his third and last norm with a round to spare. He was thirteen, and he had made the three norms in four months. Only one player had become a grandmaster younger: Sergey Karjakin, at twelve." },
    { kind: 'h', text: 'Learning to lose' },
    { kind: 'p', text: "In June he played the world championship in Tripoli, a knockout, as its youngest player. In the first round he met Levon Aronian of Armenia. He drew both classical games, drew the first rapid game of the tiebreak and lost the second, so Aronian went through 2.5 to 1.5." },
    { kind: 'p', text: "In July, at the Norwegian Championship in Molde, he and Berge Østenstad both finished on 7 points from 9. They played a two-game playoff in Oslo in September; both games were drawn, and Østenstad took the title on tiebreak." },
    { kind: 'p', text: "In October he played a double round robin in Hoogeveen, in the Netherlands, against the grandmasters Ivan Sokolov, Nigel Short and Daniël Stellwagen. He scored 2 from 6. His one win was against Short, with White, in the third round." },
  ],
  famous: ['wijk-aan-zee-2004-ernst'],
  games: [
    { id: 53913, label: 'Gagunashvili - Carlsen, Corus C, Wijk aan Zee 2004' },
    { id: 53918, label: 'Carlsen - Ernst, Corus C, Wijk aan Zee 2004' },
    { id: 53939, label: 'Kasparov - Carlsen, Reykjavik Blitz 2004' },
    { id: 53943, label: 'Carlsen - Kasparov, Reykjavik Rapid 2004, game 1' },
    { id: 53942, label: 'Kasparov - Carlsen, Reykjavik Rapid 2004, game 2' },
    { id: 53953, label: 'Carlsen - Ganguly, Dubai Open 2004' },
    { id: 53967, label: 'Carlsen - Aronian, world championship, Tripoli 2004, game 1' },
    { id: 54014, label: 'Carlsen - Short, Essent Crown, Hoogeveen 2004' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: his games of 2004 (events, opponents, results, moves)' },
    { label: '"The Mozart of Chess", ChessBase, 27 January 2004', url: 'https://en.chessbase.com/post/the-mozart-of-che-' },
    { label: 'The Week in Chess 481 (Corus C final standings)', url: 'https://theweekinchess.com/html/twic481.html' },
    { label: 'Sam Copeland, "Magnus Carlsen\'s Game Of The Century", Chess.com', url: 'https://www.chess.com/blog/SamCopeland/magnus-carlsens-game-of-the-century-top-10-of-the-2000s-carlsen-vs-ernst-2004' },
    { label: 'Store norske leksikon, "Magnus Carlsen"', url: 'https://snl.no/Magnus_Carlsen' },
    { label: 'The Week in Chess 486 (Aeroflot Open 2004)', url: 'https://theweekinchess.com/html/twic486.html' },
    { label: '"Magnificent Magnus, the world\'s youngest grandmaster", interview by Hans Olav Lahlum, ChessBase, 30 April 2004', url: 'https://en.chessbase.com/post/magnificent-magnus-the-world-s-youngest-grandmaster/25' },
    { label: '"Teen prodigy defeats former chess champion", UPI, 18 March 2004', url: 'https://www.upi.com/Entertainment_News/2004/03/18/Teen-prodigy-defeats-former-chess-champion/37761079644351/' },
    { label: '"Boy meets Beast in Reykjavik", ChessBase, 19 March 2004', url: 'https://en.chessbase.com/post/boy-meets-beast-in-reykjavik' },
    { label: 'Malcolm Pein, "13 year old Magnus Carlsen close to beating Kasparov", The Week in Chess, 18 March 2004', url: 'https://theweekinchess.com/malcolmpein/13-year-old-magnus-carlsen-close-to-beating-kasparov' },
    { label: 'Reykjavik Rapid 2004, The Week in Chess', url: 'https://theweekinchess.com/chessnews/events/reykjavik-rapid-2004' },
    { label: '"Mamedyarov wins Dubai, Carlsen his GM title", ChessBase, 29 April 2004', url: 'https://en.chessbase.com/post/mamedyarov-wins-dubai-carlsen-his-gm-title' },
    { label: 'The Week in Chess 495 (Dubai Open 2004)', url: 'https://theweekinchess.com/html/twic495.html' },
    { label: '"FIDE WCC R1: Youngest and oldest falter", ChessBase, 20 June 2004', url: 'https://en.chessbase.com/post/fide-wcc-r1-youngest-and-oldest-falter' },
    { label: 'The Week in Chess 505 and 513 (Norwegian Championship 2004 and its playoff)', url: 'https://theweekinchess.com/html/twic513.html' },
    { label: '"Magnus comes to town", ChessBase, 19 November 2004', url: 'https://en.chessbase.com/post/magnus-comes-to-town' },
  ],
};
