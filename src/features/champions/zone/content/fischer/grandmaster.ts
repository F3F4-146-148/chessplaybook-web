import type { Chapter } from '../../story/types';

/*
  Chapter 2, Grandmaster at fifteen (#654). Every fact is in the fact log (docs/Features Development/champion-facts/
  fischer-1957-1958.md) with its sources. Facts with one source are attributed in the text; the disputed ones (the
  exact dates of the US Championship, who won the Moscow speed games, whether he won the US Open alone) are said as
  disputed or left out, and the widely repeated stories the log could not establish (a letter to Khrushchev, insults
  in Moscow) are not told. Scores, results and opponents are read from our own game records.
*/
export const GRANDMASTER: Chapter = {
  slug: 'grandmaster-1957-1958',
  number: 2,
  title: 'Grandmaster at fifteen',
  years: '1957-1958',
  summary: 'US champion at fourteen, a summer in Moscow, and a grandmaster at fifteen in Portorož.',
  art: '/assets/images/champions/fischer-v1/v1958-1600.webp',
  reviewed: '8 December 2026',
  blocks: [
    { kind: 'h', text: 'A former world champion' },
    { kind: 'p', text: "In March 1957, a few months after the Game of the Century, Fischer sat down at the Manhattan Chess Club against Max Euwe, who had been world champion twenty years before. They played two games. Euwe won the first in twenty moves, and the second, in which Fischer had White, was drawn after 41 moves. Euwe took the match 1.5 to 0.5. Malcolm Pein notes that the second game had long been thought lost, until Frank Brady found Fischer's own scoresheet of it. Both games are in our collection." },
    { kind: 'h', text: 'A summer of titles' },
    { kind: 'p', text: "That summer he was everywhere. In July he won the US Junior Championship in San Francisco, his second junior title in a row. In August he went to Cleveland for the US Open and shared first place with Arthur Bisguier. Our collection holds eleven of his games from Cleveland, with seven wins, four draws and no losses." },
    { kind: 'p', text: "In September he played an eight-game match at the Manhattan Chess Club against Rodolfo Tan Cardoso, the young champion of the Philippines. Fischer won it by six points to two, with five wins, two draws and one loss." },
    { kind: 'h', text: 'US champion at fourteen' },
    { kind: 'p', text: "In December 1957 the Manhattan Chess Club staged the US Championship, played that year as the Rosenwald Trophy tournament. A year after his difficult Rosenwald tournament, Fischer was back among the country's best players, and Samuel Reshevsky led for most of the way. Fischer did not lose a game. After eleven rounds he was half a point behind." },
    { kind: 'p', text: "In the last round Fischer drew with Abe Turner, while Reshevsky lost to William Lombardy. The tournament ended on 7 January 1958 with Fischer first on 10.5 points from 13, eight wins and five draws, a point ahead of Reshevsky. He was fourteen. Johannes Fischer, writing for ChessBase, calls a player of that age at that level virtually unheard of at the time." },
    { kind: 'p', text: "The championship was also the American zonal tournament, so the title carried a place in the next stage of the world championship cycle, the Interzonal in Yugoslavia that summer. By April the press was reporting that FIDE had made him an international master." },
    { kind: 'h', text: 'A ticket from television' },
    { kind: 'p', text: "The trip to Europe was paid for by television. Fischer appeared on the CBS game show I've Got a Secret, and the show gave him his journey abroad as a prize. On 17 June 1958 he flew from New York to Brussels on his first journey outside America, and on 25 June he reached Moscow." },
    { kind: 'h', text: 'Moscow' },
    { kind: 'p', text: "He had come to play the best Soviet players, and he spent nearly every day at the Central Chess Club. An Associated Press report from Moscow said he played about thirty games each morning and won about six in ten, and that the club's officials joked that they had to send him out every afternoon. The same report said he had hoped to play the world champion Mikhail Botvinnik and Vasily Smyslov, and had met neither. He did play speed games with Tigran Petrosian and Evgeni Vasiukov. Who won them is still argued about. Vasiukov later said that he crushed Fischer and that Petrosian won narrowly, and other accounts do not support that." },
    { kind: 'p', text: "From Moscow he went on to Yugoslavia. Our collection holds three games he played in Belgrade that year, against Milan Matulovic and Dragoljub Janosevic." },
    { kind: 'h', text: 'Portorož' },
    { kind: 'p', text: "The Interzonal was played at Portorož, on the Adriatic coast, from August to 11 September 1958. Twenty-one players took part, four of them Soviet grandmasters, and each played twenty games. The six best would go on to the Candidates tournament, the last step before a match with the world champion." },
    { kind: 'board', marks: { fen: '2r3k1/2r1ppb1/3p2p1/pq4PR/1p1BP3/1B3P2/PPPQ4/1K1R4 b - - 0 22', lastMove: ['h1', 'h5'], arrows: [['g6', 'h5'], ['g5', 'g6']] }, caption: 'Fischer - Larsen, after 22.Rxh5. The rook takes the knight, and if Black takes back, the g-pawn goes to g6.', game: { index: 685, ply: 43, label: 'Fischer - Larsen, Portorož 1958' } },
    { kind: 'p', text: "He lost to Pal Benko in the fourth round and to Fridrik Olafsson in the eleventh, and lost no other game. In the eighth round he beat the Danish player Bent Larsen with a direct attack against the Sicilian Dragon, a game told below. He drew with the tournament's leader, Mikhail Tal, and with Petrosian and David Bronstein." },
    { kind: 'p', text: "Before the last round he was on the edge of the six qualifying places, and he had Black against the Yugoslav grandmaster Svetozar Gligoric. The game was drawn. Fischer finished on 12 points from 20, with six wins, twelve draws and two losses, tied for fifth and sixth place with Olafsson. Tal won with 13.5. Bronstein, unbeaten until then, lost his last game to Cardoso and missed the Candidates by half a point." },
    { kind: 'h', text: 'Grandmaster at fifteen' },
    { kind: 'p', text: "A place in the Candidates made Fischer a grandmaster. He was fifteen and a half, and the newspapers of September 1958, in Britain and in America, called him the youngest grandmaster there had ever been." },
    { kind: 'p', text: "Getting home was harder. According to The New York Times, he stayed on in Portorož as a guest of the organisers and then set off across Europe by train with very little money, while his mother in Brooklyn tried and failed to find him a flight home. He missed the first week of the school year at Erasmus Hall High School. The boy who had lost in fifteen minutes to Max Pavey seven years earlier was now one of the eight players who would decide who challenged the world champion." },
  ],
  games: [
    { index: 752, label: 'Euwe - Fischer, New York 1957, match game 1' },
    { index: 751, label: 'Fischer - Euwe, New York 1957, match game 2' },
    { index: 720, label: 'D. Byrne - Fischer, US Open, Cleveland 1957' },
    { index: 753, label: 'Fischer - Feuerstein, US Championship 1957-58' },
    { index: 681, label: 'Fischer - Tal, Portorož 1958' },
    { index: 672, label: 'Gligoric - Fischer, Portorož 1958, the last round' },
  ],
  famous: ['fischer-larsen-1958'],
  sources: [
    { label: 'Chess Playbook game collection: his games of 1957 and 1958 (events, opponents, results)' },
    { label: 'Johannes Fischer, "60 years ago: 14-year old Bobby Fischer wins US Championship", ChessBase, 2018', url: 'https://en.chessbase.com/post/60-years-ago-14-year-old-bobby-fischer-wins-us-championship' },
    { label: 'Malcolm Pein, "Fischer against Euwe 1957", The Week in Chess, 2011', url: 'https://theweekinchess.com/malcolmpein/fischer-against-euwe-1957' },
    { label: 'Julio Becerra, "He Learned Directly from God", part 2, Chess.com', url: 'https://www.chess.com/article/view/he-learned-directly-from-god-pt-2' },
    { label: 'Scribner Encyclopedia of American Lives, "Fischer, Robert James (\'Bobby\')", via encyclopedia.com', url: 'https://encyclopedia.com/humanities/encyclopedias-almanacs-transcripts-and-maps/fischer-robert-james-bobby' },
    { label: 'Karsten Mueller, "Endgame Riddle: Fischer vs Bronstein, Portoroz 1958", ChessBase, 2022', url: 'https://en.chessbase.com/post/endgame-riddle-fischer-vs-bronstein-portoroz-1958' },
    { label: 'Dagobert Kohlmeyer, "In memoriam Evgeni Vasiukov (1933-2018)", ChessBase, 2018', url: 'https://en.chessbase.com/post/in-memoriam-evgeni-vasiukov-1933-2018' },
    { label: '"Anti-hero? Evgeny Vasiukov on Viktor Korchnoi", Chess in Translation, 2011', url: 'https://www.chessintranslation.com/2011/03/anti-hero-evgeny-vasiukov-on-viktor-korchnoi/' },
    { label: 'OlimpBase, Fischer - Cardoso match, 1957', url: 'https://www.olimpbase.org/ind-matches/m-fisccard57.html' },
    { label: 'Newspaper reports of 1957 and 1958 (The New York Times, Los Angeles Times, The Guardian, Deseret News, Courier-Post), read in the "Gift of Chess" archive', url: 'https://bobby-fischer-1958.blogspot.com' },
  ],
};
