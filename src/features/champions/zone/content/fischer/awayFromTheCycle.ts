import type { Chapter } from '../../story/types';

/*
  Chapter 4, Away from the cycle (#654). Every fact is in the fact log (docs/Features Development/champion-facts/
  fischer-1963-1967.md) with its sources. Facts with one source are attributed in the text (Donaldson's count of the
  1964 tour, Het Parool's report of his reason for missing Amsterdam, ChessBase on the length of the Havana games,
  Robert Wade's story of the press room). Disputed ones are left out or said as disputed: which church he followed
  (the text says only that it kept the Saturday Sabbath), the exact Saturday hours at Sousse, the device he played
  Havana 1965 with (most sources say teletype). Not told, because the log could not establish them: money from
  Havana 1965, his mother's medical studies, the reasons behind Petrosian's absence from Monte Carlo. Scores and
  results are read from our own game records, which agree with the sources for every event of these years.
*/
export const AWAY: Chapter = {
  slug: 'away-1963-1967',
  number: 4,
  title: 'Away from the cycle',
  years: '1963-1967',
  summary: 'Eleven wins out of eleven, a tournament in Havana played from New York, and a walk-out in Sousse.',
  art: '/assets/images/champions/fischer-v1/v1965-1600.webp',
  reviewed: '8 December 2026',
  blocks: [
    { kind: 'h', text: 'Eleven out of eleven' },
    { kind: 'p', text: "After Curaçao Fischer stayed at home, and at home he kept winning. In 1963 he won the Western Open in Bay City, Michigan, with 7.5 points from 8 and the New York State Open with 7 from 7. Then, in December, came the US Championship at the Henry Hudson Hotel in New York." },
    { kind: 'p', text: "The field of twelve included Samuel Reshevsky, Larry Evans, Pal Benko and the brothers Robert and Donald Byrne. Fischer won all eleven games. The tournament ended on 3 January 1964, when he won an adjourned game against Anthony Saidy, and Evans, in second place, was three and a half points behind. It was his sixth US title, and nobody had ever made a perfect score in the championship before. ChessBase's count of his tournament games in 1963 comes to 25.5 points from 26." },
    { kind: 'board', marks: { fen: 'r2qr1k1/p4pbp/bp3np1/3p4/8/BPN1P1P1/P1Q1NnBP/R2R2K1 w - - 0 16', lastMove: ['d3', 'f2'], arrows: [['f2', 'd1']] }, caption: 'R. Byrne - Fischer, US Championship 1963-64, after 15...Nxf2. The knight takes the pawn next to the white king, and the attack begins.', game: { index: 398, ply: 30, label: 'R. Byrne - Fischer, New York 1963' } },
    { kind: 'p', text: "In the third round he beat Robert Byrne in twenty-one moves, with a knight sacrifice next to the white king. Byrne resigned at a moment when, according to a story Robert Wade passed on, the two grandmasters explaining the game to the audience in another room still thought White was winning. The game is told move by move below." },
    { kind: 'h', text: 'No Interzonal' },
    { kind: 'p', text: "The next Interzonal was played in Amsterdam in May and June 1964, and Fischer did not go. He had said after Curaçao that he would stay away from FIDE's events, and the Dutch newspaper Het Parool reported him saying that his right to a place in the Candidates did not need an Interzonal to prove it. Without Amsterdam there was no way into the next cycle, and the world championship of 1966 went on without him." },
    { kind: 'h', text: 'On the road' },
    { kind: 'p', text: "Instead he went on tour. From February to the end of May 1964 he travelled across the United States and Canada giving simultaneous exhibitions. John Donaldson, who later reconstructed the tour, gives his fee as 250 dollars for fifty boards and a lecture on one of his games, and counts more than forty cities and about two thousand games, of which Fischer won 94 percent. A record attempt against four hundred opponents in New York had been planned for the previous November and was put off after the assassination of President Kennedy." },
    { kind: 'h', text: 'Havana from New York' },
    { kind: 'p', text: "In 1965 he was invited to the Capablanca Memorial in Havana, but the State Department would not let an American travel to Cuba. So he played the whole tournament from the Marshall Chess Club in New York, sending his moves by teletype, and they were played on the board in Havana. Before it began, Fidel Castro called his taking part a victory for Cuba. Fischer answered that he would withdraw if the tournament was used for propaganda, Castro cabled that it would not be, and the games went ahead." },
    { kind: 'p', text: "Fischer scored 15 points from 21 and shared second place with Efim Geller and Borislav Ivkov, half a point behind Vasily Smyslov, whom he had beaten in the second round. ChessBase notes that, played this way, his games lasted more than nine hours on average. That December he won his seventh US title, although Robert Byrne and Reshevsky both beat him." },
    { kind: 'h', text: 'Santa Monica and Havana again' },
    { kind: 'p', text: "In the summer of 1966 he played the Piatigorsky Cup in Santa Monica, where ten of the world's best players met twice each. Fischer began badly. He lost three games in a row, to Bent Larsen, Miguel Najdorf and Boris Spassky, and after nine rounds he had 3.5 points and was ninth of ten. Then he scored 6.5 from his next 7 games and caught Spassky. They drew in the next-to-last round, Spassky won his last game, and Fischer finished second, half a point behind." },
    { kind: 'p', text: "That autumn he went to Cuba in person, on first board for the United States at the Olympiad in Havana. By then he followed a church that kept the Saturday Sabbath, and he would not play from Friday evening to Saturday evening. When the match against the Soviet Union fell on a Saturday and could not be moved, the Americans did not appear, and the match was recorded as lost. After arbitration it was replayed on 14 November. The Soviet team won it 2.5 to 1.5, and Fischer drew with Spassky. He scored 15 points from 17 games and took the silver medal on first board, behind Tigran Petrosian. In December he won his eighth US title without losing a game." },
    { kind: 'h', text: 'Sousse' },
    { kind: 'p', text: "In 1967 he played in Europe again. He won at Monte Carlo in the spring, ahead of Smyslov, Geller and Larsen, and at Skopje in August, where he forfeited a game in a dispute with the organisers and played it four days later. In October he went to Sousse, in Tunisia, for the Interzonal, the road back to the world championship." },
    { kind: 'p', text: "He started with seven wins and three draws, including a win over Leonid Stein, and led the tournament. Then he quarrelled with the organisers over the schedule. He and Reshevsky had been allowed to rest on their religious days, and Fischer asked for a change the committee would not give. He did not turn up against Aivars Gipslis and lost the game by forfeit, then forfeited again against Vlastimil Hort. The American embassy tried to talk him round. When he failed to appear against Larsen, he lost a third game, and since he had not played half his games, all his results were struck out." },
    { kind: 'p', text: "Larsen won the Interzonal. Fischer, who had led it, was out of the world championship for a second cycle in a row. He was twenty-four." },
  ],
  games: [
    { index: 399, label: 'Fischer - Evans, US Championship 1963-64' },
    { index: 345, label: 'Fischer - Smyslov, Havana 1965, played from New York' },
    { index: 273, label: 'Portisch - Fischer, Santa Monica 1966' },
    { index: 311, label: 'Fischer - Spassky, Havana Olympiad 1966' },
    { index: 252, label: 'Larsen - Fischer, Monte Carlo 1967' },
    { index: 224, label: 'Fischer - Stein, Sousse Interzonal 1967' },
  ],
  famous: ['byrne-fischer-1963'],
  sources: [
    { label: 'Chess Playbook game collection: his games of 1963 to 1967 (events, opponents, results)' },
    { label: 'John Donaldson, A Legend on the Road: Bobby Fischer\'s 1964 Simultaneous Exhibition Tour (excerpt)' },
    { label: 'Johannes Fischer, "Bobby Fischer\'s Winning Streaks: 1963 to 1965", ChessBase, 2014', url: 'https://en.chessbase.com/post/bobby-fischer-s-winning-streaks-1963-to-1965' },
    { label: 'Romelio Milian Gonzalez, "The memorable 4th edition of the Capablanca Memorial in 1965", ChessBase, 2020', url: 'https://en.chessbase.com/post/4th-capablanca-memorial-1965' },
    { label: 'Dennis Monokroussos, "Bobby Fischer at the Second Piatigorsky", ChessBase, 2008', url: 'https://en.chessbase.com/post/bobby-fischer-at-the-second-piatigorsky' },
    { label: 'OlimpBase: US Championships 1963-1966, the Capablanca Memorial, the Havana Olympiad 1966, Monte Carlo and Skopje 1967', url: 'https://www.olimpbase.org/' },
    { label: '"Havana \'66", Chess.com (Larry Evans\'s report in Chess Life)', url: 'https://www.chess.com/article/view/havana-66' },
    { label: 'Raymond Keene, "Was Bobby Fischer robbed in Havana?", TheArticle', url: 'https://www.thearticle.com/was-bobby-fischer-robbed-in-havana' },
    { label: 'Chesspedia, "The Sousse Dispute" (citing Trifunovic in Chess Review, Gufeld and Vasiukov)', url: 'https://thechesspedia.net/?p=21254' },
    { label: 'Tartajubow blog, "Historic and shocking Fischer game" (citing Robert Wade and Robert Byrne)', url: 'https://tartajubow.blogspot.com/2026/04/historic-and-shocking-fischer-game.html' },
    { label: 'Tartajubow blog, "Chess in 1967" (citing Sports Illustrated, 20 November 1967)', url: 'https://tartajubow.blogspot.com/2017/09/chess-in-1967.html' },
    { label: 'Newspaper headlines of 1963-1967 via the Gift of Chess archive (New York Times, Los Angeles Times and others)' },
  ],
};
