import type { Chapter } from '../../story/types';

/*
  Chapter 4, 2023-2024: Baku, the Isle of Man, 2700 (W4, Sindarov plan B4). Facts from the research file (sections 3
  and 5) and our game records (every score here is counted from them). Left out as one-source: the 2024 Aeroflot result,
  his UzChess Cup 2024 place, his club's Bundesliga title, his rating at the start of 2025.
*/
export const ALMOST: Chapter = {
  slug: 'almost-2023-2024',
  number: 4,
  title: 'Almost, then 2700',
  years: '2023-2024',
  summary: 'Vachier-Lagrave knocked out in Baku, eighth in the Grand Swiss, and a rating of 2700 at eighteen.',
  art: '/assets/images/champions/sindarov-v1/ep4-wijk-aan-zee-2023-1600.webp',
  artCredit: 'Photo: Frans Peeters, CC BY-SA 2.0, Wikimedia Commons',
  reviewed: '12 December 2026',
  blocks: [
    { kind: 'h', text: 'Wijk aan Zee and Baku' },
    { kind: 'board', marks: { fen: '8/1q3p2/4r2Q/3k4/2r5/5NP1/1P3PKP/8 w - - 1 35', lastMove: ['e8', 'e6'] }, caption: 'Vachier-Lagrave - Sindarov, World Cup, Baku 2023, round 3, game 2, the final position after 34...Re6. The black king has walked to d5, and White resigned.', game: { id: 66829, ply: 68, label: 'Vachier-Lagrave - Sindarov, World Cup 2023, round 3' } },
    { kind: 'p', text: "In January 2023 he played the Challengers group at Wijk aan Zee, in the Netherlands, the tournament below the Masters, and scored 8.5 from 13." },
    { kind: 'p', text: "That summer he played his second World Cup, in Baku, seeded 55th. In the third round he met Maxime Vachier-Lagrave of France, the tenth seed. He drew the first game with White and won the second with Black." },
    { kind: 'p', text: "In the fourth round he lost to Arjun Erigaisi of India, after a draw with White and a loss with Black." },
    { kind: 'h', text: 'The Isle of Man' },
    { kind: 'p', text: "The Grand Swiss in October and November 2023, on the Isle of Man, was an eleven-round open with many of the world's top players. He started as the 43rd seed. He beat Levon Aronian, Vladislav Artemiev and Sam Sevian, lost only to Vidit Gujrathi of India, and finished eighth with 7 from 11." },
    { kind: 'p', text: "In December 2023 his rating reached 2700, the threshold of the world's elite. He was eighteen." },
    { kind: 'h', text: '2024' },
    { kind: 'p', text: "In September 2024 he played the Olympiad in Budapest for Uzbekistan and scored 5 from 10. In the German Bundesliga that season he played fourteen games and lost none, scoring 12 points." },
  ],
  games: [
    { id: 66829, label: 'Vachier-Lagrave - Sindarov, World Cup, Baku 2023, round 3, game 2' },
    { id: 66869, label: 'Sindarov - Aronian, Grand Swiss, Isle of Man 2023' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: Tata Steel Challengers 2023, World Cup 2023, Grand Swiss 2023, Olympiad 2024, Bundesliga 2024-25' },
    { label: 'Wikipedia, "Javokhir Sindarov"', url: 'https://en.wikipedia.org/wiki/Javokhir_Sindarov' },
    { label: 'ChessBase, his 2025 year in review, 13 January 2026', url: 'https://en.chessbase.com/post/2025-breakthrough-year-javokhir-sindarov' },
    { label: 'Chess.com, nine conclusions from the 2025 World Cup', url: 'https://www.chess.com/news/view/sindarov-wins-9-conclusions-2025-fide-world-cup' },
    { label: 'FIDE, "Javokhir Sindarov is writing a new page in chess history", 13 November 2026', url: 'https://fide.com/javokhir-sindarov-is-writing-a-new-page-in-chess-history' },
  ],
};
