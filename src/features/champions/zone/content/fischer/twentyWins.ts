import type { Chapter } from '../../story/types';

/*
  Chapter 5, Twenty wins in a row (#654). Every fact is in the fact log (docs/Features Development/champion-facts/
  fischer-1968-1971.md) with its sources. Facts with one source are attributed in the text (Benko's 2,000 dollars, from
  an Edmondson letter; TIME's "first time in chess history"; Herceg Novi's time use). Disputed ones are left out or said
  as disputed: why he stopped playing in 1968, the details of the board-one quarrel in Belgrade, the round of his loss to
  Larsen at Palma, which game turned the Petrosian match, when he reached 2785. Not told, because the log could not
  establish them: the Solzhenitsyn customs story, Larsen blaming the heat, Pasadena and the church in these years,
  Lombardy as his second, a "highest rating ever" claim. The streak of twenty is told as it was reported at the time.
*/
export const TWENTY: Chapter = {
  slug: 'twenty-1968-1971',
  number: 5,
  title: 'Twenty wins in a row',
  years: '1968-1971',
  summary: 'Eighteen months away, a runaway Interzonal at Palma, two matches won 6-0 and Petrosian beaten in Buenos Aires.',
  art: '/assets/images/champions/fischer-v1/v1971ba-1600.webp',
  reviewed: '8 December 2026',
  blocks: [
    { kind: 'h', text: 'A year and a half away' },
    { kind: 'p', text: "In 1968 Fischer won two tournaments, at Netanya in Israel and at Vinkovci in Yugoslavia. Then he stopped. He left the American team for the Olympiad at Lugano that autumn after the organisers turned down his demands about the playing conditions, and for a year and a half he played almost no serious chess at all, a single game in a New York league apart. In 1969 his book My 60 Memorable Games came out." },
    { kind: 'p', text: "He also stayed out of the 1969 US Championship, which was the zonal tournament, the first step towards the next world championship. In his letters to the US Chess Federation he said the tournament was too short and asked for twenty-two rounds, which the federation said it could not give. So when the next Interzonal came round, he had not qualified for it." },
    { kind: 'h', text: 'Belgrade, 1970' },
    { kind: 'p', text: "He came back in March 1970, in Belgrade, at a team match between the Soviet Union and the Rest of the World. After an argument over who should have the first board, Bent Larsen played there for the World team and Fischer on the second. Fischer played Tigran Petrosian, the former world champion, won the first two games, drew the last two and finished on 3 points from 4, the best score of his team. The Soviet Union won the match by a single point." },
    { kind: 'p', text: "From then on he played everywhere. At a blitz tournament in Herceg Novi he scored 19 points from 22, four and a half ahead of Mikhail Tal, and won both his games against Tal, Petrosian and Vasily Smyslov. ChessBase cites reports that he never used more than two and a half minutes of his five in any game. He won the tournament at Rovinj and Zagreb with 13 points from 17, and in Buenos Aires he scored 15 from 17. At the Olympiad in Siegen he played first board again and scored 10 from 13, but lost to the world champion, Boris Spassky." },
    { kind: 'h', text: 'Palma' },
    { kind: 'p', text: "To get him into the Interzonal, the US federation asked FIDE for permission to give him a place if one of the three Americans who had qualified gave up his own. Pal Benko stood down. A letter from the federation's director, Ed Edmondson, says it was paying Benko 2,000 dollars to make room." },
    { kind: 'p', text: "The Interzonal opened at Palma de Mallorca on 9 November 1970, twenty-four players and twenty-three rounds. Fischer lost only once, to Larsen, and won the last seven games in a row. He finished with 18.5 points from 23, fifteen wins and seven draws, three and a half points ahead of Larsen, Efim Geller and Robert Hübner." },
    { kind: 'h', text: 'Six-nil, twice' },
    { kind: 'p', text: "The Candidates were now matches, and the first to 5.5 points went through. In May 1971, in Vancouver, Fischer played the Soviet grandmaster Mark Taimanov and won all six games. TIME magazine wrote that it was the first time in chess history one grandmaster had shut out another without a single draw. At home, Taimanov paid for it. The Soviet authorities stopped him travelling abroad, criticised him in the press and took away his salary, and the sanctions were lifted only within about two years." },
    { kind: 'p', text: "In July, in Denver, Fischer played the semi-final against Larsen, who had beaten him at Palma and had insisted on the first board in Belgrade. Fischer won all six games again. TIME reported that in the last of them, when a draw was all he needed, he kept attacking until Larsen resigned." },
    { kind: 'h', text: 'Buenos Aires' },
    { kind: 'p', text: "The final, against Petrosian, was played at the Teatro General San Martín in Buenos Aires in September and October 1971, over twelve games. By then FIDE's first official rating list had come out, with Fischer at the top on 2760. Fischer won the first game, and it was reported as his twentieth win in a row, counting the last seven games at Palma, six against Taimanov, six against Larsen and this one. In the second game Petrosian beat him, and the run was over." },
    { kind: 'board', marks: { fen: 'r4k2/r2N1ppp/p4n2/3pR3/1P6/3B1P2/P5PP/R5K1 b - - 0 22', lastMove: ['c5', 'd7'] }, caption: 'Game 7, after 22.Nxd7+. Fischer gives up his good knight for the bishop, and his bishop and rooks win the ending.', game: { id: 25712, ply: 43, label: 'Fischer - Petrosian, game 7' } },
    { kind: 'p', text: "The next three games were drawn. In the sixth, two stench bombs went off in the hall during play. The arbiter, Lothar Schmid, asked the players whether they wanted to stop, and they played on. Fischer won that game, and the next three as well. In the seventh, told move by move below, he gave up his good knight for Petrosian's bishop and won the ending. After nine games the score was 6.5 to 2.5 and the match was over." },
    { kind: 'p', text: "Since the tournament at Curaçao, Fischer had accused the Soviet players of keeping the title among themselves. Now only one of them was left, the world champion, Boris Spassky." },
  ],
  games: [
    { id: 25605, label: 'Fischer - Petrosian, Belgrade 1970, game 1' },
    { id: 25656, label: 'Fischer - Larsen, Palma Interzonal 1970, his only loss there' },
    { id: 25666, label: 'Fischer - Taimanov, Palma Interzonal 1970' },
    { id: 25738, label: 'Fischer - Taimanov, Vancouver 1971, game 4' },
    { id: 25715, label: 'Fischer - Larsen, Denver 1971, game 1' },
    { id: 25711, label: 'Petrosian - Fischer, Buenos Aires 1971, game 6' },
  ],
  famous: ['fischer-petrosian-1971'],
  sources: [
    { label: 'Chess Playbook game collection: his games of 1968 to 1971 (events, opponents, results)' },
    { label: 'Mark Weeks, "When Fischer Snubbed a Zonal", 2020', url: 'https://worldchesschampionship.blogspot.com/2020/05/when-fischer-snubbed-zonal.html' },
    { label: 'Peter Doggers, "50 Years Ago Today, USSR-Rest Of The World Started", Chess.com', url: 'https://www.chess.com/news/view/ussr-rest-of-the-world-chess-1970' },
    { label: 'Diana Mihajlova, "The Match of the Century: USSR vs the World", ChessBase, 2021', url: 'https://en.chessbase.com/post/the-match-of-the-century-ussr-vs-the-world' },
    { label: 'André Schulz, on the Herceg Novi blitz tournament 1970, ChessBase, 2020', url: 'https://en.chessbase.com/newsroom/post/the-blitz-tournament-herceg-novi-1970-and-the-fischer-papers' },
    { label: 'Vlastimil Hort, "Memories of Rovinj/Zagreb", ChessBase, 2020', url: 'https://en.chessbase.com/post/vlastimil-hort-memories-of-rovinj-zagreb' },
    { label: 'ChessBase, "50th anniversary of the Interzonal in Palma de Mallorca"', url: 'https://en.chessbase.com/post/50-anniversary-interzonal-palma-de-mallorca' },
    { label: 'Chesspedia, "Fischer-Spassky (1972)" (the Edmondson letter of 29 October 1970)', url: 'https://thechesspedia.net/?p=21257' },
    { label: 'TIME, 2 August 1971', url: 'https://time.com/archive/6816142/sport-computerized-steamroller/' },
    { label: 'Larry Evans, Sports Illustrated, 21 June 1971 (reposted on Chess.com)', url: 'https://www.chess.com/article/view/six-moves-toward-a-world-championship' },
    { label: 'Robert Cantwell, "Bobby clears the board for the title", Sports Illustrated, 8 November 1971 (reposted on Chess.com)', url: 'https://www.chess.com/article/view/bobby-clears-the-board-for-the-title' },
    { label: 'Frederic Friedel, "Could Petrosian have held against Fischer?", ChessBase, 2020', url: 'https://en.chessbase.com/post/could-petrosian-have-held-against-fischer' },
    { label: 'Peter Doggers, "Mark Taimanov 1926-2016", Chess.com', url: 'https://www.chess.com/news/mark-taimanov-1926-2016-4976' },
    { label: 'Irish Times, obituary of Mark Taimanov, 2016', url: 'https://www.irishtimes.com/life-and-style/people/obituary-mark-taimanov-1.2889056' },
    { label: 'André Schulz, "1 July 1971: FIDE introduces Elo ratings", ChessBase', url: 'https://en.chessbase.com/newsroom/post/1-july-1971-fide-introduces-elo-ratings' },
    { label: 'OlimpBase: Lugano 1968, Belgrade 1970, Siegen 1970, the 1971 Candidates matches', url: 'https://www.olimpbase.org/' },
  ],
};
