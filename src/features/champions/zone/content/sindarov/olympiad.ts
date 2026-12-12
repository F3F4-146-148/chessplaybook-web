import type { Chapter } from '../../story/types';

/*
  Chapter 3, 2020-2022: the quarantine, Sochi, Chennai (W4, Sindarov plan B4). Quotes are his own, from his FIDE
  interview of 20 April 2026 (the original). Facts from the research file (sections 2-4) and our game records (the World
  Cup 2021 match, the Sharjah game, his Olympiad games). Left out as one-source: the Olympiad team's coach, the
  name of the video game.
*/
export const OLYMPIAD: Chapter = {
  slug: 'olympiad-2020-2022',
  number: 3,
  title: 'A hard turn, and Olympiad gold',
  years: '2020-2022',
  summary: 'The lockdown that changed him, Firouzja beaten at fifteen, and gold for Uzbekistan in Chennai.',
  art: '/assets/images/champions/sindarov-v1/ep3-chennai-2022-1600.webp',
  artCredit: 'Photo: Optima D, CC BY-SA 4.0, Wikimedia Commons',
  reviewed: '12 December 2026',
  blocks: [
    { kind: 'h', text: 'The quarantine' },
    { kind: 'p', text: "He was a grandmaster at twelve, but for a while chess was not the only thing in his life. When the pandemic stopped tournaments in 2020, that changed. Asked years later what had turned him around, he answered in two sentences." },
    { kind: 'quote', text: "The quarantine changed my life. After that, I started working much harder.", who: 'Javokhir Sindarov', source: 'interview with FIDE, 20 April 2026' },
    { kind: 'h', text: 'Giant-killing at fifteen' },
    { kind: 'board', marks: { fen: '8/p2r1k2/R2p1bp1/BrpP4/1p2pPP1/8/5RK1/8 w - - 0 50', lastMove: ['e5', 'e4'] }, caption: 'Firouzja - Sindarov, World Cup, Sochi 2021, round 2, tiebreak game 3, the final position after 49...e4. Firouzja resigned.', game: { id: 66532, ply: 98, label: 'Firouzja - Sindarov, World Cup 2021, round 2, tiebreak' } },
    { kind: 'p', text: "In July 2021 he played his first World Cup, in Sochi, a knockout. He was fifteen and seeded 121st. In the second round he met Alireza Firouzja, the eighth seed. Both classical games were drawn, and so were the first two games of the tiebreak. In the third, with Black, Sindarov won, and a draw in the fourth put him through. He has said that this match was when he understood he could compete at the highest level." },
    { kind: 'p', text: "He beat Jorge Cori in the third round and went out in the fourth, to Kacper Piorun. By December his rating had passed 2600." },
    { kind: 'h', text: 'Chennai' },
    { kind: 'p', text: "In May 2022, at the Sharjah Masters, he beat a fifteen-year-old Indian rated 2659, Gukesh Dommaraju, with White. Four years later the two would play for the world title." },
    { kind: 'p', text: "That summer Uzbekistan sent a young team to the Chess Olympiad in Chennai, India, with Nodirbek Abdusattorov, Nodirbek Yakubboev, Sindarov, Jahongir Vakhidov and Shamsiddin Vokhidov. They went through all eleven rounds without losing a match, beat the Netherlands 2.5-1.5 in the last round, and took the gold medal ahead of Armenia on tiebreak. It was the country's first Olympiad medal of any colour, and the surprise of the Olympiad." },
    { kind: 'p', text: "Sindarov, sixteen, played board three and scored 6.5 from 10. He lost to Wesley So and to Praggnanandhaa, and beat Samvel Ter-Sahakyan of Armenia in the ninth round, when Uzbekistan played the team it would beat to the gold on tiebreak." },
  ],
  games: [
    { id: 66532, label: 'Firouzja - Sindarov, World Cup 2021, round 2, tiebreak game 3' },
    { id: 65043, label: 'Sindarov - Gukesh, Sharjah Masters 2022' },
    { id: 66673, label: 'Sindarov - Ter-Sahakyan, Chess Olympiad, Chennai 2022' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: World Cup 2021, Sharjah Masters 2022, Chess Olympiad 2022' },
    { label: 'Charlize van Zyl, "Javokhir Sindarov: I will try to win the World Championship match", FIDE, 20 April 2026', url: 'https://www.fide.com/javokhir-sindarov-i-will-try-to-win-the-world-championship-match/' },
    { label: 'Wikipedia, "Javokhir Sindarov"', url: 'https://en.wikipedia.org/wiki/Javokhir_Sindarov' },
    { label: 'Chess.com, nine conclusions from the 2025 World Cup', url: 'https://www.chess.com/news/view/sindarov-wins-9-conclusions-2025-fide-world-cup' },
    { label: 'ChessBase, his 2025 year in review, 13 January 2026', url: 'https://en.chessbase.com/post/2025-breakthrough-year-javokhir-sindarov' },
    { label: 'FIDE, "Uzbekistan youngsters surprise winners of 44th Chess Olympiad", 9 August 2022', url: 'https://www.fide.com/uzbekistan-youngsters-surprise-winners-of-44th-chess-olympiad/' },
    { label: 'OlimpBase, Uzbekistan at the 2022 Olympiad', url: 'http://www.olimpbase.org/2022/2022uzb.html' },
  ],
};
