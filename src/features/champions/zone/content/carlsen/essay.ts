import type { StoryBlock } from '../../story/types';

/*
  "Who he is", the essay on Carlsen's page (#654, Carlsen plan B4). Every fact in it is told in one of the chapters,
  with its sources, and checked in the fact logs (docs/Features Development/champion-facts/carlsen-*.md). Judgements
  are ours and are said as ours. Websites are never named; prose as in chapters 6-8 (owner, 10 Dec). A living person
  (D4): disputes are only mentioned, never judged.
*/
export const CARLSEN_ESSAY: { reviewed: string; blocks: StoryBlock[] } = {
  reviewed: '10 December 2026',
  blocks: [
    { kind: 'p', text: "Magnus Carlsen has been the world's highest-rated chess player on every FIDE list since July 2011. He won the world title in 2013, defended it four times, and then, in 2022, simply chose not to play for it again, while still the best player in the world. His rating of 2882, reached in May 2014, is the highest anyone has ever had. To us he is the most complete player the game has known, and the first world champion of the internet age." },

    { kind: 'h', text: 'A late start' },
    { kind: 'p', text: "He did not begin as a prodigy. As a small boy in Lommedalen, outside Oslo, he cared more for football and skiing, and chess only caught on when he was eight. But once it did, it did not let go. A year on the road across Europe with his family, playing one tournament after another, turned him into a strong player, and at thirteen, in January 2004, he won the C group at Wijk aan Zee, where a sacrificial win brought him a nickname: the Mozart of chess. That spring, at thirteen, he became a grandmaster, and in Reykjavik he drew a game with Garry Kasparov." },

    { kind: 'h', text: 'The top of the world' },
    { kind: 'p', text: "He was a Candidate at sixteen and took Levon Aronian to the last blitz game of their match. At eighteen he trained in secret with Kasparov, and weeks later scored 8 from 10 in Nanjing with a performance of 3002. At nineteen he was number one on the world list, the youngest ever. In 2010 he stepped out of the race for the title because he found the system unfair, and said so; in 2013 he came back, won the Candidates in London on a tiebreak, and in Chennai took the title from Viswanathan Anand without losing a game." },
    { kind: 'p', text: "As champion he beat Anand again in Sochi, Sergey Karjakin in New York with a queen sacrifice on his birthday, Fabiano Caruana in London after twelve drawn games, and Ian Nepomniachtchi in Dubai, where game six lasted 136 moves, the longest in the history of the title. He went 125 classical games without a loss. And he won the world titles in rapid and blitz again and again, twenty-one world titles in all by 2026." },

    { kind: 'h', text: 'How he plays' },
    { kind: 'p', text: "To us, what sets him apart is not one weapon but the absence of weak points. He plays every kind of position and every opening, from the sharpest Sicilian to the quietest English, and he is most dangerous where other players relax: in level endings, in positions that look like a draw, in the sixth hour of play. He presses, move after move, and his opponents, worn down, make the last mistake. Game six in Dubai, told on this page, is the purest example. The puzzles from his games show the other side of him, the moments when the position allowed a sharp blow and he found it." },

    { kind: 'h', text: 'More than a player' },
    { kind: 'p', text: "He is also, we think, something no champion before him quite was. He modelled for a fashion brand, was filmed for television and for a documentary of his life, streamed his games online, and topped the world table in fantasy football. He built a company, Play Magnus, from an app that let anyone play against him at any age, took it to the stock exchange and sold it to Chess.com in 2022. He put his weight behind Freestyle chess, the game Fischer invented with the pieces starting in random order, co-founded a tour for it and won its first official world championship. He has always said what he thinks, about the title matches, about preparation, about the way chess is run, even when it led to disputes." },
    { kind: 'p', text: "In 2025 he married Ella Victoria Malone, and in September of that year their son was born. He still plays, still wins, and is still number one." },
    { kind: 'p', text: "The best way to know him is to play through his games and solve the puzzles taken from them, finding the moves he found. Some of his most famous games are told move by move on this page, and the chapters of his life follow. Our collection holds 7,818 of his games." },
  ],
};
