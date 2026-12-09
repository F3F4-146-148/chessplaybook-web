import type { Chapter } from '../../story/types';

/*
  Chapter 3, The Candidates and the Russians (#654). Every fact is in the fact log (docs/Features Development/
  champion-facts/fischer-1959-1962.md) with its sources. Facts with one source are attributed in the text; the disputed
  ones (why game 12 of the Reshevsky match was moved, the exact dates of the 1959 Candidates and of Stockholm) are said
  as disputed or left out. Not told, because the log could not establish them: the clothing and the threats at the 1959
  Candidates, why his mother left home, a Geller admission of the Curacao draws, an order from Moscow, and the claim
  that the Soviet team analysed the adjourned Botvinnik game. Scores and results are read from our own game records,
  which agree with the sources for every event of these years.
*/
export const CANDIDATES: Chapter = {
  slug: 'candidates-1959-1962',
  number: 3,
  title: 'The Candidates and the Russians',
  years: '1959-1962',
  summary: 'Four losses to Tal, a match that ended in a forfeit, a runaway Interzonal and the accusation after Curaçao.',
  art: '/assets/images/champions/fischer-v1/v1962-1600.webp',
  reviewed: '8 December 2026',
  blocks: [
    { kind: 'h', text: 'Chess instead of school' },
    { kind: 'p', text: "In 1959 Fischer left school at sixteen and gave all his time to chess. A newspaper column of 1964 said he had felt that school was getting in the way of the game. Every winter he came back to New York for the US Championship and won it. He took the 1958-59 title with 8.5 points from 11, the 1959-60 title with 9 from 11 and the 1960-61 title with 9 from 11, without losing a game in any of them." },
    { kind: 'p', text: "In the spring of 1959 he played in South America. At Mar del Plata in Argentina he tied for third place with Borislav Ivkov, half a point behind Luděk Pachman and Miguel Najdorf. In Zurich that summer he tied for third with Paul Keres, a point behind Mikhail Tal." },
    { kind: 'h', text: 'Four games against Tal' },
    { kind: 'p', text: "In September 1959 the eight Candidates met in Yugoslavia, in Bled, Zagreb and Belgrade. Each played every other four times, twenty-eight games in all, and the winner would challenge the world champion Mikhail Botvinnik. Fischer was sixteen and the youngest player in the field. Bent Larsen, whom he had beaten at Portorož, came with him as his second." },
    { kind: 'p', text: "Tal won the tournament with 20 points. Fischer scored 12.5 and tied for fifth place with Svetozar Gligoric. He beat Pal Benko three times out of four and held Keres, Vasily Smyslov and Gligoric to even scores, but he lost all four of his games against Tal. During the tournament he complained that Tal's behaviour at the board disturbed him. Soviet accounts, by Alexander Kotov and by Tal's biographer Viktor Vasiliev, tell how Tal teased him over dinner and how Fischer took it badly." },
    { kind: 'h', text: 'The King\'s Gambit' },
    { kind: 'board', marks: { fen: 'rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR b KQkq - 0 2', lastMove: ['f2', 'f4'], arrows: [['f4', 'e5']] }, caption: 'Spassky - Fischer, Mar del Plata 1960, after 2.f4. White offers a pawn to open the f-file. This is the King\'s Gambit.', game: { index: 552, ply: 3, label: 'Spassky - Fischer, Mar del Plata 1960' } },
    { kind: 'p', text: "In April 1960 he returned to Mar del Plata and shared first place with the young Soviet grandmaster Boris Spassky, both on 13.5 points from 15. Fischer won thirteen games. His one loss was to Spassky, who opened with the King's Gambit, one of the oldest and most daring openings in chess, in which White gives up a pawn on the second move to open lines against the black king." },
    { kind: 'p', text: "The loss stayed with him. In the summer of 1961 he wrote an article for the first issue of the American Chess Quarterly with the title A Bust to the King's Gambit, in which he set out a defence that, he claimed, refuted the opening by force. Players still argue about that claim, and the King's Gambit is played to this day." },
    { kind: 'p', text: "Later that year, at Buenos Aires, he scored 8.5 points from 19 and finished thirteenth. André Schulz, writing for ChessBase, calls it one of the worst tournament results of his career. In the autumn he played first board for the United States at the Olympiad in Leipzig, in East Germany, a trip the State Department had at first been reluctant to allow. He scored 13 points from 18 games and drew with Tal, now world champion, and the American team came second behind the Soviet Union." },
    { kind: 'h', text: 'A match that was never finished' },
    { kind: 'p', text: "In July 1961 Fischer began a sixteen-game match against Samuel Reshevsky, who had finished second to him in the US Championship of 1957-58. It was organised by Jacqueline Piatigorsky with the American Chess Foundation. The first four games were played in New York and the rest were to be played in Los Angeles. After eleven games the score was level at 5.5 each." },
    { kind: 'p', text: "Then the match broke down over the starting time of the twelfth game. It had to be moved because Reshevsky did not play on the Sabbath, and when it was finally set for eleven in the morning on a Sunday, Fischer refused to play so early. The accounts of why the time was changed do not agree. Fischer said it had been moved to suit Mrs Piatigorsky. The game was forfeited, Fischer did not appear for the next one, and the organisers awarded the match and the prize to Reshevsky." },
    { kind: 'h', text: 'Bled, 1961' },
    { kind: 'p', text: "A few weeks later he was back in Yugoslavia, at a strong tournament in Bled with Tal, Petrosian, Keres, Gligoric and Geller in the field. Tal won it with 14.5 points from 19. Fischer was second with 13.5, the only player in the tournament who did not lose a game, ahead of Keres, Tigran Petrosian and Gligoric. In the second round he beat Tal for the first time. According to The New York Times it was the only game Tal lost in the whole tournament. That game is told move by move below." },
    { kind: 'h', text: 'Stockholm' },
    { kind: 'p', text: "From late January to early March 1962 twenty-three players met at the Interzonal in Stockholm, the qualifier for the next Candidates. Fischer won it with 17.5 points from 22, with thirteen wins, nine draws and no losses. Efim Geller and Petrosian, both on 15, were two and a half points behind." },
    { kind: 'h', text: 'Curaçao' },
    { kind: 'p', text: "The Candidates tournament of 1962 was played in Willemstad, on the Caribbean island of Curaçao, from May to the end of June. Eight players again met four times each. Five of them came from the Soviet Union. They were Petrosian, Keres, Geller, Viktor Korchnoi and Tal, who had lost his world title back to Botvinnik the year before." },
    { kind: 'p', text: "Fischer started badly, losing his first two games to Benko and Geller, and never caught up. Tal, ill with kidney trouble, withdrew during the tournament and went into hospital. Petrosian won with 17.5 points, Keres and Geller had 17, and Fischer finished fourth with 14 from 27. When Keres and Petrosian agreed a draw after fourteen moves near the end, the Guardian, reporting the Associated Press, quoted Fischer as calling it part of their arrangement." },
    { kind: 'h', text: 'The accusation' },
    { kind: 'p', text: "In August 1962 Sports Illustrated published an article by Fischer with the title The Russians Have Fixed World Chess. He wrote that Petrosian, Keres and Geller had drawn all twelve of their games against each other, mostly in a few moves and by arrangement, that the Soviet players had talked about positions during play, and that under such a system no player from outside the Soviet Union could win. He said he would not take part in FIDE's world championship events again." },
    { kind: 'p', text: "Not everyone agreed with him. The American master Isaac Kashdan answered in an open letter that Fischer had scored 6.5 points from 16 games against the four leading Soviet players and that this, more than any arrangement, explained his place. Years later Korchnoi said that Petrosian and Geller had indeed proposed the quick draws and drawn Keres in. What FIDE did is not in dispute. For the next cycle it replaced the Candidates tournament with matches between the qualifiers." },
    { kind: 'h', text: 'Varna' },
    { kind: 'p', text: "Fischer still played for his country. In the autumn of 1962 he was on first board for the United States at the Olympiad in Varna, Bulgaria, and scored 11 points from 17 games. There he played Botvinnik. The game was adjourned in a position Fischer believed he had won, and it was drawn when play resumed. Larry Evans, writing in Fischer's My 60 Memorable Games, said that Botvinnik had found the saving idea after a sleepless night of analysis. That winter Fischer won the US Championship again, his fifth title, with one loss, to Edmar Mednis. The next step, the title itself, was still ten years away." },
  ],
  games: [
    { index: 666, label: 'Tal - Fischer, Candidates 1959, round 6' },
    { index: 552, label: 'Spassky - Fischer, Mar del Plata 1960' },
    { index: 571, label: 'Fischer - Tal, Leipzig Olympiad 1960' },
    { index: 503, label: 'Fischer - Reshevsky, match game 2, 1961' },
    { index: 437, label: 'Fischer - Korchnoi, Stockholm Interzonal 1962' },
    { index: 482, label: 'Fischer - Tal, Curaçao 1962' },
    { index: 417, label: 'Botvinnik - Fischer, Varna Olympiad 1962' },
  ],
  famous: ['fischer-tal-1961'],
  sources: [
    { label: 'Chess Playbook game collection: his games of 1959 to 1962 (events, opponents, results)' },
    { label: 'ChessBase, "The Candidates Tournaments 1959 and 1962"', url: 'https://en.chessbase.com/post/the-candidates-tournaments-1959-and-1962' },
    { label: 'ChessBase, "60 years ago: Bobby Fischer celebrates second US championship", 2019', url: 'https://en.chessbase.com/post/bobby-fischer-second-us-champion-title-1959' },
    { label: 'ChessBase, "Spassky plays the King\'s Gambit"', url: 'https://en.chessbase.com/post/spassky-plays-the-king-s-gambit' },
    { label: 'André Schulz, "The backstory: Fischer\'s poor performance in Buenos Aires", ChessBase, 2023', url: 'https://en.chessbase.com/post/backstory-fischer-buenos-aires-1960' },
    { label: 'ChessBase, "Sixty years ago: The Chess Olympiad in Leipzig", 2020', url: 'https://en.chessbase.com/post/sixty-years-ago-chess-olympiad-in-leipzig' },
    { label: 'Karsten Mueller, "The old riddle of Botvinnik vs Fischer", ChessBase, 2020', url: 'https://en.chessbase.com/post/the-old-riddle-of-botvinnik-vs-fischer' },
    { label: 'ChessBase, "Viktor Korchnoi remembered: Never mention Curaçao"', url: 'https://en.chessbase.com/post/viktor-korchnoi-remembered-2026' },
    { label: '"Collusion in Curaçao", Standpoint, 2012', url: 'https://www.standpointmag.co.uk/?p=1878' },
    { label: 'Alexander Kotov, "Robert Fischer As He Is" (1966), reposted on Chess.com', url: 'https://www.chess.com/blog/Spektrowski/quotrobert-fischer-as-he-isquot-an-article-by-alexander-ko' },
    { label: '"When Tal met Fischer", Chess.com blog, 2022 (Delo, Tal and Vasiliev as quoted)', url: 'https://www.chess.com/blog/introuble2/when-tal-met-fischer-candidate-cycle-1958-1959-in-yugoslavia' },
    { label: 'OlimpBase: US Championships 1958-1962, Reykjavik 1960, the Leipzig and Varna Olympiads', url: 'https://www.olimpbase.org/' },
    { label: 'Scribner Encyclopedia of American Lives, "Fischer, Robert James (\'Bobby\')", via encyclopedia.com', url: 'https://encyclopedia.com/humanities/encyclopedias-almanacs-transcripts-and-maps/fischer-robert-james-bobby' },
    { label: 'Newspaper reports via the Gift of Chess archive: New York Times, Los Angeles Times (Isaac Kashdan), Guardian, Courier-Post, Courier-Journal, Deseret News, 1959-1962' },
  ],
};
