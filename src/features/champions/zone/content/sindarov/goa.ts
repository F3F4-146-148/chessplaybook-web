import type { Chapter } from '../../story/types';

/*
  Chapter 5, 2025: Vidonyak, Malmö, the World Cup (W4, Sindarov plan B4). Quotes are his own: the FIDE interview of 20
  April 2026 (an answer about training with Vidonyak) and his words after the final as printed by Chess.com, whose
  reporter was there. Facts from the research file (sections 5, 6, 9) and our game records (every opponent and result
  of the World Cup). Photos: FIDE's album of the final day (Michal Walusza); the header shows the hall's screen with the last moves,
  59.Qg2 Qg5+ 60.Kg3 Qe3+ 0-1, as in our record. Left out as one-source: the prize and the gifts from home, "lowest-seeded", his year-end rating.
*/
export const GOA: Chapter = {
  slug: 'goa-2025',
  number: 5,
  title: 'Goa',
  years: '2025',
  summary: 'A new coach, a first elite win in Malmö, and the youngest World Cup winner in history.',
  art: '/assets/images/champions/sindarov-v1/ep5-goa-2025-1600.webp',
  artCredit: 'Photo: FIDE / Michal Walusza',
  reviewed: '12 December 2026',
  blocks: [
    { kind: 'h', text: 'A new coach' },
    { kind: 'p', text: "In January 2025 he began working with Roman Vidonyak, an international master from Lviv who lives in Germany and had trained Vladimir Fedoseev. They started at a tournament in Weissenhaus, in Germany, where Fedoseev had recommended Vidonyak to him as a training partner. Their training camps ran for weeks at a time, eight hours a day. Sindarov later said what had been missing before." },
    { kind: 'quote', text: "Before, I worked hard, but sometimes it was boring. I would get distracted with video games and other things.", who: 'Javokhir Sindarov', source: 'interview with FIDE, 20 April 2026' },
    { kind: 'p', text: "With Vidonyak, he said, training was always interesting. In May he won the TePe Sigeman tournament in Malmö, Sweden, with 4.5 from 7 and no losses, ahead of Nils Grandelius and Yagiz Kaan Erdogmus." },
    { kind: 'h', text: 'The World Cup' },
    { kind: 'p', text: "The World Cup of 2025 was played in Goa, India, from 31 October to 27 November. It was a knockout of 206 players in two-game matches with tiebreaks, and the top three qualified for the next Candidates. Sindarov was seeded 16th." },
    { kind: 'board', marks: { fen: '6k1/6p1/4p2p/4P2P/3R2Pq/2pP2K1/2P1Q3/7r w - - 1 58', lastMove: ['e7', 'h4'] }, caption: 'Wei Yi - Sindarov, World Cup final, Goa 2025, second rapid game, after 57.Rxd4 Qh4+. White has three king moves, and each loses. Kg2 is met by mate, and after Kf4 or Kf3 Black is far ahead. Wei Yi played Kf4 and resigned three moves later.', game: { id: 67935, ply: 114, label: 'Wei Yi - Sindarov, World Cup final 2025, rapid game 2' } },
    { kind: 'p', text: "He knocked out Nikita Petrov, Nikolas Theodorou, Yu Yangyi, Frederik Svane and José Martínez. In the semifinal he met his Olympiad teammate Nodirbek Yakubboev, and won the tiebreak. His opponent in the final was Wei Yi of China." },
    { kind: 'p', text: "Both classical games of the final were drawn, and so was the first rapid game, where he missed a chance to win. The second rapid game, on 26 November, he had Black. On move 57 Wei Yi took a pawn with his rook, and Sindarov answered with a queen check. Every king move lost, and three moves later Wei Yi resigned. One slip, after a long and hard-fought final, and the World Cup was his." },
    { kind: 'photo', src: '/assets/images/champions/sindarov-v1/photo-goa-2025-1200.webp',
      srcSet: '/assets/images/champions/sindarov-v1/photo-goa-2025-800.webp 800w, /assets/images/champions/sindarov-v1/photo-goa-2025-1200.webp 1200w',
      width: 1200, height: 800, alt: "Sindarov outside the playing hall in Goa, a friend putting the flag of Uzbekistan around him",
      caption: "Outside the playing hall after the final, with the flag of Uzbekistan.",
      credit: 'Photo: FIDE / Michal Walusza' },
    { kind: 'p', text: "He was 19 years, 11 months and 18 days old, the youngest player ever to win the World Cup, and the first from Uzbekistan. The title also put him in the Candidates." },
    { kind: 'quote', text: "It's one of the best days of my life, but I hope my career will be better and better after this tournament!", who: 'Javokhir Sindarov', source: 'after the final, Goa, 26 November 2025' },
  ],
  famous: ['goa-2025-wei-yi'],
  games: [
    { id: 67932, label: 'Sindarov - Wei Yi, World Cup final, Goa 2025, game 1' },
    { id: 67935, label: 'Wei Yi - Sindarov, World Cup final, Goa 2025, rapid game 2' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: Sigeman 2025, World Cup 2025' },
    { label: 'Charlize van Zyl, "Javokhir Sindarov: I will try to win the World Championship match", FIDE, 20 April 2026', url: 'https://www.fide.com/javokhir-sindarov-i-will-try-to-win-the-world-championship-match/' },
    { label: 'Sagar Shah, interview with Roman Vidonyak, ChessBase, 23 April 2026', url: 'https://en.chessbase.com/post/roman-vidonyak-interview-sindarov' },
    { label: 'Wikipedia, "Javokhir Sindarov" and "FIDE World Cup 2025"', url: 'https://en.wikipedia.org/wiki/FIDE_World_Cup_2025' },
    { label: 'FIDE, "Javokhir Sindarov crowned 2025 FIDE World Cup champion"', url: 'https://www.fide.com/javokhir-sindarov-crowned-2025-fide-world-cup-champion/' },
    { label: 'Chess.com, the World Cup final tiebreaks, 26 November 2025', url: 'https://www.chess.com/news/view/2025-fide-world-cup-final-tiebreaks' },
    { label: 'ChessBase, his 2025 year in review, 13 January 2026', url: 'https://en.chessbase.com/post/2025-breakthrough-year-javokhir-sindarov' },
  ],
};
