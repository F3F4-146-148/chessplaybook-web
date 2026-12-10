import type { ToldGame } from '../../story/types';

/*
  Carlsen-Topalov, Nanjing 2009, told move by move (#654, Carlsen plan B4). The notes are our own analysis: every judgment of a move
  was checked with SF 15.1 at depth 20 (MultiPV 3, every half-move) on 2026-12-10 (C:/tmp/carlsen-zone/told/topalov.json);
  no book's notes are reworded. The moves are the game's score from our collection (index 6723 in his list).
  Websites are never named in the text (owner, 10 Dec).
*/
export const CARLSEN_TOPALOV: ToldGame = {
  slug: 'nanjing-2009-topalov',
  title: 'The attack on the king\'s side',
  occasion: 'Nanjing 2009, round 2',
  white: 'Carlsen',
  black: 'Topalov',
  result: '1-0',
  orientation: 'white',
  chapter: 'number-one-2008-2010',
  game: { id: 54791, label: 'Carlsen - Topalov, Pearl Spring, Nanjing 2009' },
  reviewed: '10 December 2026',
  pgn: `[Event "Pearl Spring"]
[Site "Nanjing"]
[Date "2009.09.29"]
[Round "2"]
[White "Carlsen, Magnus"]
[Black "Topalov, Veselin"]
[Result "1-0"]

1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. h3 Na6 7. Be3 e5 8. d5 c6 9. g4 Nc5 10. Nd2 a5 11. a3 Nfd7 12. Rg1 a4 13. Qc2 Nb6 14. O-O-O Bd7 15. Kb1 cxd5 16. cxd5 Rc8 17. Bb5 Bxb5 18. Nxb5 Qd7 19. Nc3 Bf6 20. g5 Bd8 21. h4 Na8 22. Bxc5 Rxc5 23. Qxa4 Qc8 24. Rc1 Nb6 25. Qd1 Qh3 26. Qf3 Qd7 27. Qd3 Kg7 28. Rc2 f6 29. gxf6+ Rxf6 30. h5 Rxf2 31. hxg6 h6 32. Nd1 Rxc2 33. Nxf2 Rc8 34. Ng4 Bg5 35. Nf3 Nc4 36. Nxg5 hxg5 37. Ne3 Nxe3 38. Qxe3 Qa4 39. Qxg5 Qxe4+ 40. Ka1 Re8 41. Rc1 1-0`,
  blocks: [
    { kind: 'p', text: 'On 29 September 2009, in the second round of the Pearl Spring tournament in Nanjing, Carlsen had White against Veselin Topalov, rated 2813, one of the strongest attacking players of his time. It was a few weeks after the news that Kasparov was training him.' },
    { kind: 'p', text: 'Topalov chose the King\'s Indian, a defence in which Black lets White build a big centre and then attacks it. Carlsen did not wait. He pushed his g-pawn to g4, castled on the queen\'s side and turned the game into a race between the two kings. White\'s pawns arrived first. Carlsen won in 41 moves, and the result set up the tournament of his life: 8 points from 10 and a performance of 3002.' },
    { kind: 'p', text: 'Step through the game below. The Master stops at the moments that decided it.' },
  ],
  notes: {
    7: '4.e4. White builds a broad centre with pawns on c4, d4 and e4, the King\'s Indian\'s starting point.',
    17: '9.g4. The engine\'s first choice. White gains space on the king\'s side and prepares to attack there.',
    27: '14.O-O-O. White castles on the queen\'s side, away from the coming storm on the other wing.',
    30: '15...cxd5. The engine preferred 15...Nc8. After the exchange on d5 White\'s advantage grows.',
    33: '17.Bb5. The engine slightly prefers 17.h4, but White is clearly better either way.',
    43: '22.Bxc5. White gives up the bishop for the knight on c5. The point comes next move.',
    45: '23.Qxa4. The queen takes the pawn on a4. White is a pawn up, with the better position.',
    59: '30.h5. The h-pawn joins the attack on the black king.',
    60: '30...Rxf2. Topalov takes a pawn, but it costs him time. 30...Rc7 was more stubborn; now White\'s attack is close to decisive.',
    61: '31.hxg6. A white pawn now stands on g6, close to the black king.',
    77: '39.Qxg5. The white queen arrives next to the black king.',
    78: '39...Qxe4+. Topalov\'s last try, a check and a pawn. It does not change the result.',
    81: '41.Rc1. The rook joins the attack, and Topalov resigned.',
  },
  moments: [
    { ply: 17, name: 'The g-pawn advances' },
    { ply: 45, name: 'A pawn up' },
    { ply: 59, name: 'The h-pawn' },
    { ply: 81, name: 'Topalov resigns' },
  ],
  sources: [
    { label: 'Chess Playbook game collection (the moves; checked with SF 15.1, depth 20)' },
    { label: 'The Week in Chess, 2nd Nanjing Pearl Spring tournament', url: 'https://theweekinchess.com/chessnews/events/2nd-nanjing-pearl-spring-tournament' },
    { label: '"Nanjing: Carlsen wins Pearl Spring with 3002 performance", ChessBase, October 2009', url: 'https://en.chessbase.com/post/nanjing-carlsen-wins-pearl-spring-with-3002-performance' },
  ],
};
