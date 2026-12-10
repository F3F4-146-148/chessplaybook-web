import type { Chapter } from '../../story/types';

/*
  Chapter 4, Kasparov's pupil, number one at nineteen (2008-2010) (#654, Carlsen plan B4). Every fact is in the fact
  log (docs/Features Development/champion-facts/carlsen-2005-2010.md, sections D to J) with its sources. Websites are
  never named in the text (owner, 10 Dec). Left out as disputed: the month he first topped the live list, "the fifth
  player over 2800", the Nanjing time control, who held the youngest-number-one record before him. How the Kasparov
  work ended is told in the press release's words only (D4: soft on disputes). Scores and results are read from our
  own game records as well.
*/
export const NUMBER_ONE: Chapter = {
  slug: 'number-one-2008-2010',
  number: 4,
  title: "Kasparov's pupil, number one at nineteen",
  years: '2008-2010',
  art: '/assets/images/champions/carlsen-v1/ep4-london-2009-1600.webp',
  artCredit: "Photo: Carcharoth, CC BY-SA 3.0, Wikimedia Commons",
  summary: 'A secret year of training with Kasparov, a performance of 3002 in Nanjing, the top of the world list, and a step away from the title cycle.',
  reviewed: '10 December 2026',
  blocks: [
    { kind: 'h', text: 'Among the best' },
    { kind: 'p', text: "In January 2008, at seventeen, he shared first place in the A group at Wijk aan Zee with Levon Aronian, on 8 points from 13. Later that year he reached the top of the unofficial live rating list for the first time, a list worked out after every game." },
    { kind: 'h', text: 'Kasparov' },
    { kind: 'p', text: "In September 2009 the news came out of something the two had kept to themselves for six months: Garry Kasparov, the former world champion, was training him. Carlsen was eighteen and fourth in the world, rated 2772. The goal, he said, was to become number one. They had met for short sessions in the spring, spent two weeks at Kasparov's summer home in Croatia in August, and Carlsen had been to Moscow twice." },
    { kind: 'p', text: "Kasparov said that in six months of working with him he had seen many of the qualities of the great champions. Carlsen said of his teacher that he had an extreme capacity for work, an extreme will to win and an extreme perfectionism. He said later that it was through Kasparov that he understood how much opening preparation mattered." },
    { kind: 'h', text: 'Nanjing, 2009' },
    { kind: 'p', text: "Three weeks later he went to the Pearl Spring tournament in Nanjing, China: six of the world's best, two games against each. He beat Peter Leko in the first round and Veselin Topalov in the second. He won six games, drew four and lost none, and finished on 8 points from 10, two and a half ahead of Topalov. His performance rating was 3002, and the result took his rating past 2800 for the first time." },
    { kind: 'board', marks: { fen: '4r3/1p4k1/3p2P1/3Pp1Q1/4q3/P7/1P6/K1R5 b - - 3 41', lastMove: ['g1', 'c1'] }, caption: 'Carlsen - Topalov, Nanjing 2009, the final position after 41.Rc1. White\'s g- and h-pawns had marched against the black king, and Topalov resigned.', game: { id: 54791, ply: 81, label: 'Carlsen - Topalov, Pearl Spring, Nanjing 2009' } },
    { kind: 'p', text: "In November, at the Tal Memorial in Moscow, he went through nine games without a loss. Then came the World Blitz Championship, played in the GUM shopping arcade on Red Square: 42 games in three days, three minutes a game plus two seconds a move. He won 28 of them and finished on 31 points, three ahead of Viswanathan Anand, the world champion." },
    { kind: 'h', text: 'Number one' },
    { kind: 'p', text: "On the FIDE rating list of 1 January 2010 his name was at the top, at 2810. He was nineteen years, one month and two days old, the youngest world number one since the list began. A week later he and Kasparov were training in Marrakech, and they gave a simultaneous display together for the local players: Carlsen won 19 games and drew one." },
    { kind: 'p', text: "Later that month he won the A group at Wijk aan Zee alone, with 8.5 points from 13, half a point ahead of Vladimir Kramnik and Alexei Shirov." },
    { kind: 'p', text: "In March 2010 the two announced that the goals of the work had been met sooner than expected, and that their cooperation would take a different direction. Carlsen would make his own decisions on his career, with no training camps planned. He said their work had contributed a great deal to his rise to the top of the list." },
    { kind: 'h', text: 'A different kind of player' },
    { kind: 'p', text: "He kept winning. In June he won the Kings tournament in Medias, Romania, with 7.5 from 10, unbeaten, two points clear. In July the Dutch clothing company G-Star named him the face of its autumn campaign, beside the actress Liv Tyler, photographed by Anton Corbijn. In October he won in Nanjing again, a point ahead of Anand." },
    { kind: 'p', text: "Then, on 5 November 2010, it became public that he was stepping out of the race for the title. In a letter to FIDE he said he would not play the Candidates matches of the next spring. The cycle, he wrote, did not offer a system sufficiently modern and fair to give him the motivation he needed. He named the privileges of the reigning champion, a cycle five years long and the rules changed while it ran, and proposed a fair fight between the best players on equal terms. It was not aimed at Anand, he added, whom he called a worthy world champion. He would keep playing the best tournaments and keep the number one spot. FIDE regretted the decision and named Alexander Grischuk in his place." },
    { kind: 'p', text: "Five weeks later he won the London Chess Classic, beating Nigel Short in the last round." },
  ],
  famous: ['nanjing-2009-topalov'],
  games: [
    { id: 54533, label: 'Carlsen - Radjabov, Corus A, Wijk aan Zee 2008' },
    { id: 54790, label: 'Carlsen - Leko, Pearl Spring, Nanjing 2009' },
    { id: 54791, label: 'Carlsen - Topalov, Pearl Spring, Nanjing 2009' },
    { id: 54799, label: 'Carlsen - Jakovenko, Pearl Spring, Nanjing 2009' },
    { id: 54885, label: 'Carlsen - Caruana, Corus A, Wijk aan Zee 2010' },
    { id: 54946, label: 'Carlsen - Topalov, Pearl Spring, Nanjing 2010' },
    { id: 54998, label: 'Carlsen - Short, London Chess Classic 2010' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: his games of 2008 to 2010 (events, rounds, opponents, results, moves)' },
    { label: '"Wijk R13: Aronian, Carlsen win Wijk aan Zee 2008", ChessBase, 27 January 2008', url: 'https://en.chessbase.com/post/wijk-r13-aronian-carlsen-win-wijk-aan-zee-2008' },
    { label: '"Breaking news: Carlsen and Kasparov join forces", ChessBase, 7 September 2009 (the VG report)', url: 'https://en.chessbase.com/post/breaking-news-carlsen-and-kasparov-join-forces' },
    { label: 'The Week in Chess 779 (Pearl Spring 2009, and the press release of 26 September 2009)', url: 'https://theweekinchess.com/html/twic779.html' },
    { label: '"Carlsen: I am constantly in touch with Kasparov", ChessBase, 19 November 2009', url: 'https://en.chessbase.com/post/carlsen-i-am-constantly-in-touch-with-kasparov' },
    { label: '"Nanjing: Carlsen wins Pearl Spring with 3002 performance", ChessBase, October 2009', url: 'https://en.chessbase.com/post/nanjing-carlsen-wins-pearl-spring-with-3002-performance' },
    { label: 'The Week in Chess, 2nd Nanjing Pearl Spring tournament', url: 'https://theweekinchess.com/chessnews/events/2nd-nanjing-pearl-spring-tournament' },
    { label: '"Carlsen beats Jakovenko, breaks 2800 barrier", Chess.com, 9 October 2009', url: 'https://www.chess.com/news/view/carlsen-beats-jakovenko-breaks-2800-barrier' },
    { label: '"World Blitz Championship: Carlsen wins by three-point margin", ChessBase, November 2009', url: 'https://en.chessbase.com/post/world-blitz-championship-carlsen-wins-by-three-point-margin' },
    { label: '"Carlsen wins World Blitz Championship", Chess.com, November 2009', url: 'https://www.chess.com/news/view/carlsen-wins-world-blitz-championship' },
    { label: 'FIDE, January 2010 rating list', url: 'https://old.fide.com/component/content/article/1-fide-news/4258-fide-january-2010-rating-list.html' },
    { label: '"Norway teen tops world chess rankings", CBS News, 4 January 2010', url: 'https://www.cbsnews.com/news/norway-teen-tops-world-chess-rankings' },
    { label: '"The youngest and the greatest", ChessBase', url: 'https://en.chessbase.com/post/the-youngest-and-the-greatest' },
    { label: '"Training in style: Kasparov and Carlsen in Marrakech", ChessBase, 13 January 2010', url: 'https://en.chessbase.com/post/training-in-style-kasparov-and-carlsen-in-marrakech' },
    { label: 'The Week in Chess, Carlsen wins the Corus Chess Tournament alone, 31 January 2010', url: 'https://theweekinchess.com/chessnews/events/72nd-corus-wijk-aan-zee-2010/carlsen-wins-the-corus-chess-tournament-alone' },
    { label: '"Goals met: Kasparov and Carlsen\'s new strategy", ChessBase, March 2010', url: 'https://en.chessbase.com/post/goals-met-kasparov-and-carlsen-s-new-strategy' },
    { label: '"Carlsen wins Bazna Kings 2010", Chess.com, 25 June 2010', url: 'https://www.chess.com/news/view/carlsen-wins-bazna-kings-2010-3503' },
    { label: '"Magnus Carlsen\'s new career: fashion model", ChessBase, 7 July 2010', url: 'https://en.chessbase.com/post/magnus-carlsen-s-new-career-fashion-model-' },
    { label: '"Nanjing R10: Magnus wins with 2900+ performance", ChessBase, 30 October 2010', url: 'https://en.chessbase.com/post/nanjing-r10-magnus-wins-with-2900-performance' },
    { label: 'The Week in Chess, Carlsen withdraws from the world championship cycle, 5 November 2010', url: 'https://theweekinchess.com/chessnews/events/fide-candidates-2011/carlsen-withdraws-from-the-world-championsh' },
    { label: '"Magnus Carlsen drops out of World Championship cycle", ChessBase, 5 November 2010', url: 'https://en.chessbase.com/post/magnus-carlsen-drops-out-of-world-championship-cycle' },
    { label: 'FIDE announcement for the Candidates Matches 2011, 10 November 2010', url: 'https://old.fide.com/component/content/article/1-fide-news/4860-fide-announcement-for-' },
    { label: '"Magnus Carlsen wins London Classic 2010", Chess.com, December 2010', url: 'https://www.chess.com/news/view/magnus-carlsen-wins-london-masters-5521' },
  ],
};
