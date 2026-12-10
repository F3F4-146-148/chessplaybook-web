import type { Chapter } from '../../story/types';

/*
  Chapter 5, past Kasparov's record (2011-2013) (#654, Carlsen plan B4). Every fact is in the fact logs
  (docs/Features Development/champion-facts/carlsen-2011-2016.md, sections A to C; Nielsen in carlsen-the-person.md
  fact 61) with its sources. Websites are never named in the text (owner, 10 Dec). Left out: "the youngest challenger
  since Kasparov in 1984" (one source), the rating changes of the Candidates, Svidler's comment, the manager's words on
  why Nielsen did not prepare the Anand match. Scores, rounds and results are read from our own game records as well.
*/
export const RECORD: Chapter = {
  slug: 'record-2011-2013',
  number: 5,
  title: "Past Kasparov's record",
  years: '2011-2013',
  art: '/assets/images/champions/carlsen-v1/ep5-wijk-aan-zee-2013-1600.webp',
  artCredit: "Photo: Stefan64, CC BY-SA 3.0, Wikimedia Commons",
  summary: 'Number one for good, the highest rating in history, and a Candidates tournament decided in its last hour.',
  reviewed: '10 December 2026',
  blocks: [
    { kind: 'h', text: 'Number one, for good' },
    { kind: 'p', text: "On the FIDE list of July 2011 he was back at the top, at 2821, four points ahead of Viswanathan Anand. He has been number one on every list since." },
    { kind: 'h', text: '2861' },
    { kind: 'p', text: "In December 2012 he won the London Chess Classic without losing a game: five wins and three draws. The 13 points it brought him took his rating to 2861 on the January 2013 list, ten points past the record of 2851 that Garry Kasparov had set in 1999. The highest rating in history now belonged to him, and no longer to the man who had trained him." },
    { kind: 'p', text: "He went straight on to Wijk aan Zee and won there for the third time, unbeaten, with seven wins and 10 points from 13. On the next list he was at 2872." },
    { kind: 'p', text: "On 1 February 2013 the Danish grandmaster Peter Heine Nielsen joined his team, after about ten years as Anand's second. He had helped Carlsen before, in Khanty-Mansiysk in 2005 and in 2007. He has worked with him ever since." },
    { kind: 'h', text: 'London, March 2013' },
    { kind: 'p', text: "He was back in the title cycle. In March 2013 eight players met in London for the Candidates tournament, two games against each, the winner to play Anand for the title." },
    { kind: 'p', text: "He beat Boris Gelfand, Alexander Grischuk and Peter Svidler in the first half. In the twelfth round he lost to Vassily Ivanchuk. In the thirteenth, with Black, he ground down Teimour Radjabov in 89 moves." },
    { kind: 'board', marks: { fen: '8/8/3k1N2/5p1p/3Kp1bP/3nP1P1/5P2/8 w - - 7 90', lastMove: ['h3', 'g4'] }, caption: 'Radjabov - Carlsen, London Candidates 2013, round 13, the final position after 89...Bg4. Black has a piece more, and Radjabov resigned.', game: { id: 55230, ply: 178, label: 'Radjabov - Carlsen, Candidates, London 2013' } },
    { kind: 'p', text: "Before the last round, on 1 April, he and Vladimir Kramnik were both on 8.5 points. Their two games against each other had been drawn, so the first tiebreak was the number of wins, and there Carlsen was ahead. Kramnik, with Black against Ivanchuk, had to play for a win, \"to burn bridges\", as he put it." },
    { kind: 'p', text: "Both of them lost. Svidler beat Carlsen, and Ivanchuk beat Kramnik. They finished level on 8.5, and Carlsen, with five wins to Kramnik's four, won the tournament. At twenty-two he would play Anand for the world title." },
  ],
  games: [
    { id: 55198, label: 'Carlsen - Aronian, London Chess Classic 2012' },
    { id: 55212, label: 'Carlsen - Karjakin, Tata Steel, Wijk aan Zee 2013' },
    { id: 55220, label: 'Gelfand - Carlsen, Candidates, London 2013' },
    { id: 55223, label: 'Svidler - Carlsen, Candidates, London 2013' },
    { id: 55230, label: 'Radjabov - Carlsen, Candidates, London 2013' },
    { id: 55231, label: 'Carlsen - Svidler, Candidates, London 2013, the last round' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: his games of 2011 to 2013 (events, rounds, opponents, results, moves)' },
    { label: 'The Week in Chess, Magnus Carlsen returns to top spot in July FIDE rating list, 10 July 2011', url: 'https://theweekinchess.com/chessnews/fide-rating-lists/magnus-carlsen-returns-to-top-spot-in-july-fide-rating-list' },
    { label: 'Colin McGourty, "Magnus Carlsen Reaches 15 Years Unbroken As World No. 1", Chess.com, 2026', url: 'https://www.chess.com/news/view/magnus-carlsen-15-years-unbroken-world-number-one' },
    { label: 'The Week in Chess, Carlsen record rating confirmed in January 2013 rating list, 4 January 2013', url: 'https://theweekinchess.com/chessnews/fide-rating-lists/carlsen-record-rating-confirmed-in-january-2013-rating-list' },
    { label: '"FIDE January 2013 ratings: Carlsen with record breaking lead", ChessBase', url: 'https://en.chessbase.com/newsroom/post/fide-january-2013-ratings--carlsen-with-record-breaking-lead-280213' },
    { label: '"FIDE February 2013 ratings: Carlsen reaches record 2872 rating", ChessBase', url: 'https://en.chessbase.com/post/fide-february-2013-ratings-carlsen-reaches-record-2872-rating' },
    { label: 'Michael von Keitz, "Carlsen\'s Conquests: at 22 he has broken all records", ChessBase, 13 February 2013', url: 'https://en.chessbase.com/post/carlsen-s-conquests-at-22-he-has-broken-all-records' },
    { label: '"Nielsen switches from Anand to Carlsen", ChessBase, 31 January 2013', url: 'https://en.chessbase.com/post/nielsen-switches-from-anand-to-carlsen' },
    { label: 'The Week in Chess, Carlsen qualifies for World Championship match as Ivanchuk has final say, 1 April 2013', url: 'https://theweekinchess.com/chessnews/events/fide-world-chess-championship-candidates-london-2013/carlsen-qualifies-for-world-championship-match-as-ivanchuk-has-final-say' },
    { label: 'Peter Doggers, "Candidates recap: press conferences, postmortems", ChessBase, 2 April 2013', url: 'https://en.chessbase.com/post/candidates-recap-pre-conferences-postmortem' },
    { label: '"Magnus Carlsen wins FIDE Candidates\' Tournament", FIDE, April 2013', url: 'https://old.fide.com/component/content/article/1-fide-news/6902-magnus-carlsen-wins-fide-candidates-tournament' },
    { label: '"Throwback Thursday: Carlsen wins the Candidates 2013", ChessBase', url: 'https://en.chessbase.com/newsroom/post/throwback-thursday-carlsen-wins-candidates-2013' },
  ],
};
