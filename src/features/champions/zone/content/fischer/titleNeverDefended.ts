import type { Chapter } from '../../story/types';

/*
  Chapter 11, The title he never defended (#654). Every fact is in the fact log (docs/Features Development/
  champion-facts/fischer-1972-1992.md) with its sources. Facts with one source are attributed in the text (Karpov on the
  name of the title, Silman's judgement, AP's Spassky quote, Telex on the letter). Disputed ones are said as disputed or
  left out: the day in April 1975 (1 or 3 April), whether Fischer resigned the title or let the deadline pass, whether
  Nice accepted unlimited games, the sum he gave the church, why he was arrested in 1981 (not told), the winner's share in 1992.
  His 1992 statements beyond the fixed-matches claim are only called controversial (owner, 9 Dec: no further detail). No painting: the plan keeps
  AI paintings out of the chapters on the difficult years. Zita Rajcsanyi is not called his girlfriend (fact 47), and
  nothing after 1992 about her is told (fact 49).
*/
export const NEVER_DEFENDED: Chapter = {
  slug: 'never-defended-1972-1992',
  number: 11,
  title: 'The title he never defended',
  years: '1972-1992',
  summary: 'Twenty years without a serious game, the title lost to FIDE in 1975 without a move, and the return of 1992.',
  reviewed: '9 December 2026',
  blocks: [
    { kind: 'h', text: 'After Reykjavik' },
    { kind: 'p', text: "Fischer became world champion on 1 September 1972, when Boris Spassky resigned the twenty-first game. He was twenty-nine. A few weeks later the Olympiad opened at Skopje, and he did not play in it. In fact he did not play a single tournament or match game for the next twenty years." },
    { kind: 'p', text: "He was not invisible at first. In 1973 he visited Manila. In 1977 he played three games against the Greenblatt program, a chess computer from MIT. Our collection holds two of them, and he won both." },
    { kind: 'h', text: 'Ten wins' },
    { kind: 'p', text: "His challenger for 1975 was Anatoly Karpov. Fischer sent FIDE his conditions for the match. It should be played until one player won ten games, with draws not counting and no limit on the number of games, and at nine wins each the champion should keep his title. In a letter quoted by Mark Weeks, he argued that Steinitz, Lasker and the other early champions had played under a ten-win system." },
    { kind: 'p', text: "The FIDE congress at Nice in 1974 rejected the clause that let the champion keep his title at nine wins each, which meant a challenger would have needed to win by two games. Sources disagree on whether Nice accepted the unlimited number of games. Fischer did not accept FIDE's terms. FIDE set him a deadline of 1 April 1975, and when it passed, in early April, it declared Karpov world champion. Accounts differ on whether Fischer formally gave up the title or simply let the deadline go by. No game was played." },
    { kind: 'p', text: "Money was not the obstacle. The Philippines had offered a prize fund of five million dollars for the match. Fischer and Karpov met in Tokyo in 1976 to discuss a match. Karpov has said that the talks broke down over what the match would be called." },
    { kind: 'h', text: 'Pasadena' },
    { kind: 'p', text: "Fischer lived in the Los Angeles area. He gave the Worldwide Church of God, which he had followed since the 1960s, tens of thousands of dollars. The sources do not agree on the sum. Around 1977 he broke with the church, after its predictions had not come true." },
    { kind: 'p', text: "In May 1981 the police in Pasadena arrested him. Afterwards he published a pamphlet in which he said he had been badly treated in custody. That account is his own." },
    { kind: 'p', text: "Some of his time went into chess all the same. In 1988 he filed a patent for a digital chess clock that adds a fixed amount of time after every move, and it was granted in 1989. It was first used in a game in 1992." },
    { kind: 'h', text: 'Sveti Stefan, 1992' },
    { kind: 'p', text: "The return came through a Yugoslav banker, Jezdimir Vasiljevic, who organised and paid for a match between Fischer and Spassky with a purse of five million dollars. According to a report in the Hungarian site Telex, a nineteen-year-old Hungarian player, Zita Rajcsányi, had written to Fischer and helped bring him back to the board. She was with his party during the match. Spassky was fifty-five and, according to Mark Weeks, ranked about a hundredth in the world. Fischer was forty-nine." },
    { kind: 'board', marks: { fen: '8/3kb3/3Nn1p1/4Q3/1Pp1N1P1/2P5/5PK1/4q3 b - - 2 50', lastMove: ['f4', 'e5'] }, caption: 'Game 1, after 50.Qe5. Spassky resigned. It was Fischer\'s first game in twenty years.', game: { id: 25765, ply: 99, label: 'Fischer - Spassky, 1992, game 1' } },
    { kind: 'p', text: "The rules were Fischer's. The first to win ten games would win the match, draws did not count, and the games were played on his new clock. FIDE did not recognise it, but Fischer called it the world championship, because in his view he had never lost the title. It ran from 2 September to 5 November 1992, first at the resort of Sveti Stefan in Montenegro and then in Belgrade." },
    { kind: 'p', text: "Fischer won the first game. Spassky won the fourth and the fifth, and then Fischer won games 7, 8, 9 and 11 and led by five wins to two. He won the match by ten wins to five, with fifteen draws. Spassky called it \"very surrealistic\" in an AP report, and also said the match had been tremendous for chess. Jeremy Silman judged the play as a whole weaker than in the Kasparov matches, which he thought was to be expected after twenty years away, and called the first game brilliant." },
    { kind: 'h', text: 'The sanctions' },
    { kind: 'p', text: "In June 1992, following United Nations sanctions, the United States had put sanctions on Serbia and Montenegro. On 21 August the Treasury Department wrote to Fischer that playing the match would break them, with penalties of up to ten years in prison and a fine of 250,000 dollars. At a press conference on 1 September, the day before the first game, he spat on the letter." },
    { kind: 'p', text: "At the same press conference he said Kasparov and Karpov had fixed their matches. He also made other controversial remarks, there and after the match." },
    { kind: 'p', text: "On 15 December 1992 a federal grand jury in Washington indicted him on one count of breaking the sanctions, and a warrant for his arrest followed. He was in Belgrade by then, where officials said he was unlikely to be arrested. He stayed abroad, and he never played another competitive game." },
  ],
  games: [
    { id: 25764, label: 'Fischer - Greenblatt program, 1977' },
    { id: 25765, label: 'Fischer - Spassky, Sveti Stefan 1992, game 1' },
    { id: 25768, label: 'Spassky - Fischer, 1992, game 4, his first loss of the match' },
    { id: 25775, label: 'Fischer - Spassky, 1992, game 11' },
    { id: 25794, label: 'Spassky - Fischer, Belgrade 1992, game 30, the last game' },
  ],
  famous: ['fischer-spassky-1992'],
  sources: [
    { label: 'Fact log: docs/Features Development/champion-facts/fischer-1972-1992.md (every fact, its sources and the disputed points)' },
    { label: 'Mark Weeks, "1975 Karpov - Fischer: 1973-75 cycle"', url: 'https://www.mark-weeks.com/chess/7375$wix.htm' },
    { label: 'Mark Weeks, "The Philippine Connection", 2012', url: 'https://worldchesschampionship.blogspot.com/2012/09/the-philippine-connection.html' },
    { label: 'Colin Stapczynski, "What If Fischer Had Played Karpov in 1975?", Chess.com', url: 'https://www.chess.com/article/view/what-if-fischer-had-played-karpov-in-1975' },
    { label: '"Fischer vs. FIDE" (his 1974 letter), Chess.com', url: 'https://www.chess.com/article/view/fischer-vs-fide' },
    { label: 'Irwin W. Fisk, "Karpov on Fischer (3/3)", ChessBase', url: 'https://en.chessbase.com/post/karpov-on-fischer-3-3' },
    { label: 'Time, 19 June 1978, "Religion: Strong-Arming Garner Ted"', url: 'https://content.time.com/time/subscriber/article/0,33009,919763-2,00.html' },
    { label: 'Rene Chun, "Bobby Fischer\'s strangest endgame", Salon, 2004', url: 'https://www.salon.com/2004/07/24/hunting_4' },
    { label: 'Chess Programming wiki, "Mac Hack"', url: 'https://www.chessprogramming.org/Mac_Hack' },
    { label: 'US patent 4,884,255, "Digital chess clock", Robert J. Fischer', url: 'https://patents.google.com/patent/US4884255A/en' },
    { label: 'Mark Weeks, "1992 Fischer - Spassky"', url: 'https://www.mark-weeks.com/chess/92fs$$.htm' },
    { label: 'OlimpBase, "Friendly match: Sveti Stefan, Belgrade 1992"', url: 'https://www.olimpbase.org/ind-matches/m-fiscspas92.html' },
    { label: 'John Daniszewski, AP, 1 September 1992 (Seattle Times archive)', url: 'https://archive.seattletimes.com/archive/19920901/1510483/fischer-spits-at-us-letter-warning-of-un' },
    { label: 'William Nack, Sports Illustrated, 14 September 1992 (reposted on Chess.com)', url: 'https://www.chess.com/article/view/the-fischer-king' },
    { label: 'Nora Underwood, Maclean\'s, 14 September 1992 (reposted on Chess.com)', url: 'https://www.chess.com/article/view/all-the-right-moves' },
    { label: 'AP, "Fischer pockets $3.35 million for 9 weeks of play", Deseret News, 6 November 1992', url: 'https://www.deseret.com/1992/11/6/19014733/fischer-pockets-3-35-million-for-9-weeks-of-play' },
    { label: 'AP, "Chess whiz indicted in violation of sanctions against Yugoslavia", Deseret News, 16 December 1992', url: 'https://www.deseret.com/1992/12/16/19021749/chess-whiz-indicted-in-violation-of-sanctions-against-yugoslavia' },
    { label: 'ChessBase, "Will Fischer be extradited?", 2004 (the Treasury letter and the indictment in facsimile)', url: 'https://en.chessbase.com/post/will-fischer-be-extradited-' },
    { label: 'Attila Ághassi, Telex, 17 January 2021 (in Hungarian)', url: 'https://telex.hu/sport/2021/01/17/bobby-fischer-magyar-szarmazas-budapest-visszateres' },
    { label: 'Jeremy Silman, "Fischer - Spassky 1992", Chess.com', url: 'https://www.chess.com/article/view/fischer---spassky-1992' },
  ],
};
