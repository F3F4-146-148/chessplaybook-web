import type { Chapter } from '../../story/types';

/*
  Chapter 1, Brooklyn (#654). Every fact is in the fact log (docs/Features Development/champion-facts/
  fischer-childhood.md) with its sources; facts with one source are attributed by name in the text, and the disputed
  ones (the year the family reached Brooklyn, where the first set came from, how much Jack Collins taught him) are
  said as disputed or left out. Scores, results and opponents are read from our own game records.
*/
export const BROOKLYN: Chapter = {
  slug: 'brooklyn-1943-1956',
  number: 1,
  title: 'Brooklyn',
  years: '1943-1956',
  summary: 'A small chess set, a lost game in fifteen minutes, and at thirteen the Game of the Century.',
  art: '/assets/images/champions/fischer-v1/v1956-1600.webp',
  reviewed: '8 December 2026',
  blocks: [
    { kind: 'h', text: 'A family on the move' },
    { kind: 'p', text: "Robert James Fischer was born on 9 March 1943 at Michael Reese Hospital in Chicago. His mother, Regina Fischer, was a registered nurse, and she brought up Bobby and his sister Joan, about five years older, on her own. The marriage had ended by the time Bobby was two. His birth certificate names her husband, Hans-Gerhardt Fischer, a biophysicist who never lived with the family in America. Decades later The Philadelphia Inquirer, working from Regina's FBI file, reported that Bobby's real father was the Hungarian-born physicist Paul Nemenyi, who helped to support the boy." },
    { kind: 'p', text: "Regina moved with the children from city to city in search of work. The accounts we read give different years for the move to Brooklyn, from 1945 to 1950, but they agree that by the end of the 1940s the family lived there, and that Brooklyn was where Bobby grew up." },
    { kind: 'h', text: 'A small chess set' },
    { kind: 'p', text: "In 1949, when he was six, Bobby and Joan sat down with a small chess set. The accounts we read agree that it came through Joan, though they tell differently how she got it. The popular version, that she bought it at the candy store on the ground floor of their building, is not in any of them. According to the Chess.com biography by Julio Becerra, the two children learned the moves from the instructions that came with the set." },
    { kind: 'h', text: 'Fifteen minutes with Max Pavey' },
    { kind: 'p', text: "Before long Bobby needed opponents. As Johannes Fischer tells it for ChessBase, drawing on Frank Brady's biography, in November 1950 Regina sent a postcard to the Brooklyn Eagle asking how her son could find people to play. The card reached Hermann Helms, who wrote the paper's chess column and was known as the dean of American chess. He answered in January 1951 and pointed to a simultaneous display that the master Max Pavey was to give at the Brooklyn Public Library." },
    { kind: 'p', text: "On 17 January 1951 Bobby, still two months short of his eighth birthday, sat down at one of Pavey's boards. In about fifteen minutes Pavey took his queen and the game was over. Brady writes that the boy said Pavey had crushed him and burst into tears. It was his first game in public." },
    { kind: 'h', text: 'The Brooklyn Chess Club' },
    { kind: 'p', text: "Within weeks Bobby had joined the Brooklyn Chess Club, whose president, Carmine Nigro, had invited him. In Johannes Fischer's account Nigro asked no dues of him. For the first time Bobby had grown men to play against." },
    { kind: 'p', text: "Later he spent long hours at the home of the chess teacher Jack Collins. The World Chess Hall of Fame says Collins taught many leading American players, Fischer among them. How much Collins actually taught him is disputed. In June 1955, according to Becerra, he also joined the Manhattan Chess Club." },
    { kind: 'h', text: 'Two summers' },
    { kind: 'p', text: "In July 1955 Fischer, twelve years old, played in the US Junior Championship and scored five points from ten games. Our collection holds five of his games from that event, his earliest. Early in 1956 he travelled to Cuba with a chess club from New Jersey, as Becerra tells it, and gave a simultaneous display in Havana. One game from that display is in our collection, a draw." },
    { kind: 'p', text: "The next summer showed how fast he was growing. In July 1956 he went back to the US Junior Championship, held that year in Philadelphia, and won it with 8.5 points from ten games. At thirteen he was the youngest winner the event had had." },
    { kind: 'h', text: 'The Rosenwald tournament' },
    { kind: 'p', text: "In October 1956 Fischer was invited to the Rosenwald Memorial tournament in New York, a round robin for twelve of the best players in the United States. For most of the tournament he struggled. In our collection his eleven games add up to 4.5 points, with losses to Samuel Reshevsky, Arthur Bisguier, Abe Turner and Eliot Hearst, which left him near the bottom of the table. One of his draws was against Max Pavey, the master who had beaten him in fifteen minutes five years earlier." },
    { kind: 'h', text: 'The Game of the Century' },
    { kind: 'board', marks: { fen: 'r3r1k1/pp3pbp/1qp1b1p1/2B5/2BP4/Q1n2N2/P4PPP/3R1K1R w - - 4 18', lastMove: ['g4', 'e6'], arrows: [['c5', 'b6'], ['e6', 'c4']] }, caption: 'Byrne - Fischer, after 17...Be6. Fischer leaves his queen to be taken on b6.', game: { index: 806, ply: 34, label: 'Byrne - Fischer, New York 1956' } },
    { kind: 'p', text: "One of his two wins was played on 17 October 1956, against Donald Byrne, who, as Frederic Friedel notes for ChessBase, had won the US Open in 1953. Fischer had Black, and he was thirteen." },
    { kind: 'p', text: "Byrne's eleventh move, 11.Bg5, was a mistake that our engine rates at more than two pawns. Fischer answered with 11...Na4, and two moves later he had won Byrne's e-pawn. On move 17 he left his queen to be taken. Byrne took it, and Fischer's pieces, a rook, two bishops and a knight, went after the white king. The game ended in mate on move 41." },
    { kind: 'p', text: "Hans Kmoch, writing in Chess Review, called it the Game of the Century, and the name has stayed. A year later Fischer won the US Championship, according to Chess.com the youngest player ever to do so. The boy from Brooklyn had arrived." },
  ],
  games: [
    { index: 824, label: 'Thomason - Fischer, US Junior Championship 1955' },
    { index: 819, label: 'Fischer - Casado, simultaneous display, Havana 1956' },
    { index: 794, label: 'Grossguth - Fischer, US Junior Championship 1956' },
    { index: 797, label: 'Fischer - Pavey, Rosenwald 1956' },
  ],
  famous: ['game-of-the-century-1956'],
  sources: [
    { label: 'Chess Playbook game collection: his games of 1955 and 1956 (events, opponents, results)' },
    { label: 'Johannes Fischer, "January 17th, 1951: Bobby Fischer\'s first simul", ChessBase (drawing on Frank Brady, Endgame)', url: 'https://en.chessbase.com/newsroom/post/17-january-1951-bobby-fischers-first-simul' },
    { label: 'Julio Becerra, "He Learned Directly from God", Chess.com, 2011', url: 'https://www.chess.com/article/view/he-learned-directly-from-god' },
    { label: 'Peter Nicholas and Clea Benson, "Life is not a board game", The Philadelphia Inquirer (2003, reprinted 2008)', url: 'https://www.inquirer.com/philly/news/breaking/20080118_The_following_is_a_February_9_2003_article_published_in_the_Inquirer.html' },
    { label: '"Fischer started reign with a win in Phila.", The Philadelphia Inquirer, 19 January 2008', url: 'https://inquirer.com/philly/news/homepage/20080119_Fischer_started_reign_with_a_win_in_Phila_.html' },
    { label: 'Roger Lorenz, "Bobby Fischer\'s first front-page appearance, 70 years on", ChessBase, 2026', url: 'https://en.chessbase.com/post/bobby-fischer-first-front-page' },
    { label: 'Frederic Friedel, "The game that shook the world", ChessBase, 2006', url: 'https://en.chessbase.com/post/the-game-that-shook-the-world' },
    { label: 'Jay Neugeboren, "The Ultimate Pawn Sacrifice", The American Scholar, 2017', url: 'https://theamericanscholar.org/the-ultimate-pawn-sacrifice/' },
    { label: 'Scribner Encyclopedia of American Lives, "Fischer, Robert James (\'Bobby\')", via encyclopedia.com', url: 'https://encyclopedia.com/humanities/encyclopedias-almanacs-transcripts-and-maps/fischer-robert-james-bobby' },
    { label: 'World Chess Hall of Fame, John (Jack) W. Collins', url: 'https://worldchesshof.org/inductee/john-jack-w-collins/' },
  ],
};
