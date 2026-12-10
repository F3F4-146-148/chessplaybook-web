import type { Chapter } from '../../story/types';

/*
  Chapter 6, champion, and all three titles (2013-2014) (#654, Carlsen plan B4). Every fact is in the fact logs
  (docs/Features Development/champion-facts/carlsen-2011-2016.md, sections D and E; the company in carlsen-the-person.md
  facts 45-46) with its sources. Websites are never named in the text (owner, 10 Dec). Rewritten as prose (owner, 10 Dec: the title first, his media
  and business side told as part of who he is, not as a list). Game 6 in Sochi is told softly,
  as a game with mistakes on both sides (D4). Left out: "the first ever to hold all three titles" (one source; a women's
  champion may have done it before), the attendance in Chennai, the quotes after the matches that rest on one report.
  Scores, dates and moves are read from our own game records as well.
*/
export const CHAMPION: Chapter = {
  slug: 'champion-2013-2014',
  number: 6,
  title: 'Champion, and all three titles',
  years: '2013-2014',
  art: '/assets/images/champions/carlsen-v1/ep6-wijk-aan-zee-2013-1600.webp',
  artCredit: "Photo: Frans Peeters, CC BY-SA 2.0, Wikimedia Commons",
  summary: 'The title from Anand in Chennai, the highest rating ever, the rapid and blitz titles in one week, and the rematch in Sochi.',
  reviewed: '10 December 2026',
  blocks: [
    { kind: 'h', text: 'Chennai' },
    { kind: 'p', text: "In November 2013 the match for the world title came to Chennai, the home city of the champion, Viswanathan Anand. Across the board from him sat a twenty-two-year-old who had been the world's highest-rated player for more than two years but had never played a match for the title. Twelve games, the first to 6.5 points. Carlsen was rated 2870, Anand 2775." },
    { kind: 'p', text: "For four games nothing happened, four draws, and the question was whether the young man could break the champion at all. In the fifth game he did, squeezing a small edge for 58 moves until Anand gave way. The next day, with Black, he won again, in a rook ending most players would have expected to draw. He led 4 to 2, and the match had turned." },
    { kind: 'p', text: "Anand had to win. In the ninth game, on 21 November, he went all in: a sharp Nimzo-Indian, his pawns thrown at the black king, 10.g4. Carlsen did not defend the king; he ran his own pawns down the other side of the board, and it became a race. On move 27 his pawn reached b1 and became a queen, with check. Anand put his knight on f1 to block it." },
    { kind: 'board', marks: { fen: '2bqnrk1/5p1p/5PpQ/3pP1P1/2pP1R2/2P5/6BP/1q3NK1 b - - 1 28', lastMove: ['g3', 'f1'], arrows: [['b1', 'e1']] }, caption: 'Anand - Carlsen, Chennai 2013, game 9, after 28.Nf1. The black queen goes to e1 and pins the knight to the king, and after 28...Qe1 Anand resigned.', game: { id: 55286, ply: 55, label: 'Anand - Carlsen, World Championship, Chennai 2013, game 9' } },
    { kind: 'p', text: "It was the losing move. After 28...Qe1 the knight was pinned to the white king, and Anand resigned. One draw was now enough, and Carlsen made it the next day, holding a long game of 65 moves. On 22 November 2013 he won the match 6.5 to 3.5, without losing a game, and became world champion, eight days before his twenty-third birthday. The boy who had started late, at eight, had reached the top of the game." },
    { kind: 'h', text: 'A new kind of champion' },
    { kind: 'p', text: "He was not only a chess player, and he never pretended to be. Before he won the title he had already been the face of a fashion campaign beside a Hollywood actress, and the American programme 60 Minutes had shown him playing ten opponents at once without seeing the boards. He was young, he was famous far outside chess, and he was curious about what a world champion could be away from the board." },
    { kind: 'p', text: "The same year he won the title he founded a company, Play Magnus, with his manager Espen Agdestein and Anders Brandt. Its first product, in February 2014, turned his own story into a game: an app in which anyone could play against Magnus at five, as a teenager or as he was then, each version built from his own games. It was the start of a business that would grow far bigger, and the start of something new for a world champion: the title as a beginning, not only as a crown." },
    { kind: 'h', text: 'The best ever, on paper' },
    { kind: 'p', text: "As champion he kept winning. In April 2014 he took the first Gashimov Memorial in Azerbaijan, beating Fabiano Caruana in the last round, and on the list of 1 May 2014 his rating reached 2882. No player has ever been rated higher." },
    { kind: 'p', text: "Two months later, in Dubai, he won the world rapid championship and then the world blitz. Now he held all three world titles at once: classical, rapid and blitz." },
    { kind: 'h', text: 'Sochi' },
    { kind: 'p', text: "In November 2014 Anand came back for a rematch, this time in Sochi, on the Black Sea. It was a harder fight than Chennai. Carlsen won the second game; Anand won the third, his first win against Carlsen in a title match. The sixth game was full of mistakes on both sides, and Carlsen came out of it a point ahead." },
    { kind: 'p', text: "In the eleventh game, on 23 November, Anand chose the Berlin, a defence built to be hard to beat, and he fought. He gave up the exchange to stir up play, and Carlsen, calm, took the material and won in 45 moves. He kept his title 6.5 to 4.5, with a game to spare." },
  ],
  famous: ['chennai-2013-game-9', 'sochi-2014-game-11'],
  games: [
    { id: 55282, label: 'Carlsen - Anand, World Championship, Chennai 2013, game 5' },
    { id: 55283, label: 'Anand - Carlsen, World Championship, Chennai 2013, game 6' },
    { id: 55286, label: 'Anand - Carlsen, World Championship, Chennai 2013, game 9' },
    { id: 55287, label: 'Carlsen - Anand, World Championship, Chennai 2013, game 10' },
    { id: 55330, label: 'Carlsen - Caruana, Gashimov Memorial, Shamkir 2014' },
    { id: 55405, label: 'Carlsen - Anand, World Championship, Sochi 2014, game 2' },
    { id: 55409, label: 'Carlsen - Anand, World Championship, Sochi 2014, game 6' },
    { id: 55414, label: 'Carlsen - Anand, World Championship, Sochi 2014, game 11' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: his games of 2013 and 2014 (events, rounds, dates, results, moves)' },
    { label: 'Peter Doggers, "It\'s on! Carlsen-Anand, Game 1 Drawn", Chess.com, November 2013', url: 'https://www.chess.com/news/view/its-on-carlsen-anand-game-1-4263' },
    { label: 'Chess app launch, Reuters, February 2014 (via the Daily FT)', url: 'https://www.ft.lk/Sports/chess-world-champ-carlsen-launches-app-and-criticises-own-game/23-260060' },
    { label: 'Peter Doggers, "Carlsen Close to World Title After Anand Blunders in Game 9", Chess.com, 21 November 2013', url: 'https://www.chess.com/news/view/carlsen-close-to-world-title-after-anand-blunders-in-game-9-9664' },
    { label: 'Albert Silver, "Chennai G9: Magnus .44 beats battling Anand", ChessBase, 21 November 2013', url: 'https://en.chessbase.com/post/chennai-g9-magnus-44-beats-battling-anand' },
    { label: 'Sagar Shah, "Reliving the World Championship 2013, part two", ChessBase', url: 'https://en.chessbase.com/post/reliving-the-world-championship-2013-part-two' },
    { label: 'The Week in Chess, "Magnus Carlsen is the new World Chess Champion", 22 November 2013', url: 'https://theweekinchess.com/chessnews/events/fide-world-chess-championship-anand-carlsen-2013/magnus-carlsen-is-the-new-world-chess-champion' },
    { label: 'Bob Simon, profile of Magnus Carlsen, 60 Minutes, CBS, 19 February 2012', url: 'https://www.cbsnews.com/news/worlds-1-chess-master-relishes-his-enemys-suffering' },
    { label: '"Magnus Carlsen\'s new career: fashion model", ChessBase, 7 July 2010', url: 'https://en.chessbase.com/post/magnus-carlsen-s-new-career-fashion-model-' },
    { label: 'Euronext, "Play Magnus admitted to trading on Merkur Market", 8 October 2020 (the company\'s founding)', url: 'https://www.euronext.com/en/about/media/euronext-press-releases/play-magnus-admitted-trading' },
    { label: 'Peter Doggers, "Carlsen Beats Caruana in Final Round, Wins Shamkir Chess 2014", Chess.com, May 2014', url: 'https://www.chess.com/news/view/carlsen-beats-caruana-in-final-round-wins-shamkir-chess-2014-6681' },
    { label: 'Guinness World Records, "Highest chess rating, men"', url: 'https://www.guinnessworldrecords.com/world-records/68289-highest-chess-rating-men' },
    { label: 'Alejandro Ramirez, "World Blitz: Triple Crown Achieved!", ChessBase, 20 June 2014', url: 'https://en.chessbase.com/post/world-blitz-triple-crown-achieved' },
    { label: 'FIDE, "Magnus won the World Blitz Championship 2014", 20 June 2014', url: 'https://old.fide.com/component/content/article/1-fide-news/8086-magnus-won-the-world-blitz-championship-2014.html' },
    { label: 'Mike Klein, Sochi game 11 report, Chess.com, 23 November 2014', url: 'https://www.chess.com/news/carlsen-wins-defends-title-in-11th-game-5159' },
    { label: '"Sochi G11: In dramatic finale, Carlsen retains title", ChessBase, 23 November 2014', url: 'https://en.chessbase.com/post/sochi-g11-in-dramatic-finale-carlsen-retains-title' },
    { label: 'Peter Doggers, "Magnus Carlsen Wins Dramatic Game 6 In Sochi World Championship", Chess.com, November 2014', url: 'https://www.chess.com/news/magnus-carlsen-wins-dramatic-game-6-in-sochi-world-championship-5001' },
  ],
};
