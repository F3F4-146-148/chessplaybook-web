import type { Chapter } from '../../story/types';

/*
  Chapter 6, 2026: the Candidates in Cyprus (W4, Sindarov plan B4). Title by the owner (12 Dec): our round 3 recap was
  "A Star Is Born", and the chapter opens on that day's game and links it. Quotes are his own: the FIDE interview of 20
  April 2026 and his press conference after round 10 as printed by Chess.com, whose reporter was there. Results from our
  game records and the research file (section 7). Left out as one-source: his performance rating, the opening of the
  round 5 game (the sources disagree), the length of Nakamura's think in round 5.
*/
export const STAR: Chapter = {
  slug: 'star-2026',
  number: 6,
  title: 'A star is born',
  years: '2026',
  summary: 'Five wins in his first six games in Cyprus, and a record 10 from 14 in the Candidates without a loss.',
  art: '/assets/images/champions/sindarov-v1/ep6-cyprus-2026-1600.webp',
  artCredit: 'Photo: FIDE / Yoav Nis',
  reviewed: '12 December 2026',
  blocks: [
    { kind: 'h', text: 'Wijk aan Zee' },
    { kind: 'p', text: "He started 2026 in the Masters at Wijk aan Zee, three years after his Challengers group there, and played thirteen games without a loss, scoring 8.5. Among his draws was one with the world champion, Gukesh." },
    { kind: 'h', text: 'Cyprus' },
    { kind: 'board', marks: { fen: 'r1b1r1k1/pp3ppp/4p3/2b2q2/1nPpN3/P3PN2/2Q2PPP/R3KB1R w KQ - 0 14', lastMove: ['c6', 'b4'] }, caption: 'Praggnanandhaa - Sindarov, Candidates, Cyprus 2026, round 3, after 13...Nxb4. After 14.axb4 Bxb4+ the knight has gone for two pawns, and the white king has to step to d1.', game: { id: 68075, ply: 26, label: 'Praggnanandhaa - Sindarov, Candidates 2026, round 3' } },
    { kind: 'p', text: "The Candidates tournament was played from 28 March to 16 April 2026 at a hotel in Pegeia, in Cyprus. Eight players met twice each, fourteen rounds, and the winner would play Gukesh for the title. The field was Anish Giri, Fabiano Caruana, Wei Yi, Andrey Esipenko, Rameshbabu Praggnanandhaa, Hikaru Nakamura, Matthias Blübaum and Sindarov, who was there as the winner of the World Cup." },
    { kind: 'p', text: "He beat Esipenko with White in the first round and drew with Blübaum in the second. In the third, with Black against Praggnanandhaa, he gave up a knight on move 13 for two pawns and an attack on the white king, which had to leave its castling squares behind." },
    { kind: 'p', text: "We called our report of that day \"A Star Is Born\"." },
    { kind: 'link', text: 'Read our report of round 3', to: '/news/candidates-2026-round-3' },
    { kind: 'h', text: 'Five wins in six games' },
    { kind: 'p', text: "In the fourth round he beat Caruana with White in the Queen's Gambit Accepted, in a line he had prepared. In the fifth and sixth he won with Black against Nakamura and Wei Yi. That made five wins from his first six games." },
    { kind: 'p', text: "Then he kept a firm grip on the tournament, drawing game after game, and in the tenth round he won again, against Praggnanandhaa with White, giving a piece for two pawns. At the press conference afterwards he talked about the move." },
    { kind: 'quote', text: "My team will really hate me after this move, but okay, it works very well, so it's fine!", who: 'Javokhir Sindarov', source: 'press conference, Candidates round 10, 9 April 2026' },
    { kind: 'p', text: "He made sure of first place with a round to spare, in round 13, and drew his last game with Wei Yi. He finished with 10 points from 14, six wins and eight draws, no losses, a point and a half ahead of Giri. No one had scored more in a Candidates tournament of this format. The record before was Ian Nepomniachtchi's 9.5, in 2022." },
    { kind: 'h', text: 'Home' },
    { kind: 'p', text: "Back in Uzbekistan the President, Shavkat Mirziyoyev, telephoned to congratulate him, and in April presented him with a state order. He had a plan for what came next." },
    { kind: 'quote', text: "My next step is to try and win the World Championship but I have to work hard and in a few years my goal is to become the best player in the world.", who: 'Javokhir Sindarov', source: 'interview with FIDE, 20 April 2026' },
  ],
  famous: ['candidates-2026-praggnanandhaa', 'candidates-2026-caruana'],
  games: [
    { id: 68073, label: 'Sindarov - Esipenko, Candidates 2026, round 1' },
    { id: 68075, label: 'Praggnanandhaa - Sindarov, Candidates 2026, round 3' },
    { id: 68076, label: 'Sindarov - Caruana, Candidates 2026, round 4' },
    { id: 68077, label: 'Nakamura - Sindarov, Candidates 2026, round 5' },
    { id: 68078, label: 'Wei Yi - Sindarov, Candidates 2026, round 6' },
    { id: 68082, label: 'Sindarov - Praggnanandhaa, Candidates 2026, round 10' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: Tata Steel Masters 2026, Candidates 2026' },
    { label: 'Chess Playbook, "A Star Is Born: Sindarov and Caruana Surge Clear", Candidates round 3 recap', url: '/news/candidates-2026-round-3' },
    { label: 'Wikipedia, "Candidates Tournament 2026"', url: 'https://en.wikipedia.org/wiki/Candidates_Tournament_2026' },
    { label: 'Chess.com, Candidates round 10 report, 9 April 2026', url: 'https://www.chess.com/news/view/2026-fide-candidates-tournament-round-10' },
    { label: 'FIDE, "Javokhir Sindarov is writing a new page in chess history", 13 November 2026', url: 'https://fide.com/javokhir-sindarov-is-writing-a-new-page-in-chess-history' },
    { label: 'Charlize van Zyl, "Javokhir Sindarov: I will try to win the World Championship match", FIDE, 20 April 2026', url: 'https://www.fide.com/javokhir-sindarov-i-will-try-to-win-the-world-championship-match/' },
    { label: 'kun.uz, the President honours Sindarov with a state award, 18 April 2026', url: 'https://kun.uz/en/news/2026/04/18/president-mirziyoyev-honors-gm-javokhir-sindarov-with-state-award' },
  ],
};
