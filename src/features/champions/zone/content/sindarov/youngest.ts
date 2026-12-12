import type { Chapter } from '../../story/types';

/*
  Chapter 2, 2017-2019: the grandmaster title at twelve (W4, Sindarov plan B4). Facts from the research file (section 2,
  two sources each) and our own game records (the October 2018 First Saturday score, the 2019 Uzbek championship). Left
  out as one-source: his World Junior placing, the exact month of the IM title, the date FIDE confirmed the GM title.
*/
export const YOUNGEST: Chapter = {
  slug: 'youngest-2017-2019',
  number: 2,
  title: 'The youngest of the young',
  years: '2017-2019',
  summary: 'An international master at eleven, a grandmaster at twelve, the second youngest in history at the time.',
  reviewed: '12 December 2026',
  blocks: [
    { kind: 'h', text: 'Three norms in one year' },
    { kind: 'p', text: "He became an international master in 2017, at eleven. The next year he went after the grandmaster title, which needs three norms, results at grandmaster level against strong enough fields. He made the first in June 2018 in Voronezh, in Russia, and the second in September at the World Junior Championship in Turkey, an under-20 event." },
    { kind: 'board', marks: { fen: '1n1qk2r/r2pbppp/p3pn2/5N2/N7/5QP1/PB3P1P/2R1R1K1 b k - 6 16', lastMove: ['d4', 'f5'] }, caption: 'Sindarov - Tran Minh Thang, Budapest 2018, the last round, after 16.Nf5. The knight is offered, and after 16...exf5 17.Rxe7+ the black king is caught in the centre.', game: { id: 66308, ply: 31, label: 'Sindarov - Tran Minh Thang, First Saturday, Budapest 2018' } },
    { kind: 'p', text: "The third came in Budapest in October, at a First Saturday tournament, nine rounds against grandmasters and masters. He lost the first round and then did not lose again, scoring 7 from 9 and sharing first place. The tournament ended on 16 October 2018." },
    { kind: 'p', text: "He was 12 years, 10 months and 8 days old, and in rarefied company. Only one player in history had become a grandmaster younger, Sergey Karjakin, and Sindarov had beaten the mark Rameshbabu Praggnanandhaa set four months earlier by five days. Younger players have passed him since, and today he is among the five youngest grandmasters ever." },
    { kind: 'h', text: 'Champion of Uzbekistan' },
    { kind: 'p', text: "In July 2019 he won the Uzbekistan Championship with 10 points from 12, without losing a game. He was thirteen." },
  ],
  games: [
    { id: 66308, label: 'Sindarov - Tran Minh Thang, First Saturday, Budapest 2018' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: First Saturday, Budapest, October 2018; Uzbekistan Championship 2019' },
    { label: 'Macauley Peterson, "Javokhir Sindarov, second youngest GM ever", ChessBase, 18 October 2018', url: 'https://en.chessbase.com/post/javokhir-sindarov-second-youngest-gm-ever' },
    { label: 'Wikipedia, "Javokhir Sindarov"', url: 'https://en.wikipedia.org/wiki/Javokhir_Sindarov' },
    { label: 'FIDE, "Javokhir Sindarov is writing a new page in chess history", 13 November 2026', url: 'https://fide.com/javokhir-sindarov-is-writing-a-new-page-in-chess-history' },
    { label: 'ChessBase, his 2025 year in review, 13 January 2026', url: 'https://en.chessbase.com/post/2025-breakthrough-year-javokhir-sindarov' },
    { label: 'Chess.com, nine conclusions from the 2025 World Cup', url: 'https://www.chess.com/news/view/sindarov-wins-9-conclusions-2025-fide-world-cup' },
  ],
};
