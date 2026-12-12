import type { Chapter } from '../../story/types';

/*
  Chapter 1, 2005-2016: Tashkent, his grandfather, the first titles (W4, Sindarov plan B4). Every fact is in the research
  file (docs/Features Development/champion-content/research/sindarov.md, sections 1-3) with two sources, or read from our
  own game records. Websites are never named in the text. Left out as one-source or private: his first coaches' names,
  his parents' jobs, his brothers, the story of the prize for the bye.
*/
export const GRANDFATHER: Chapter = {
  slug: 'grandfather-2005-2016',
  number: 1,
  title: 'A grandfather and a chessboard',
  years: '2005-2016',
  summary: 'Born in Tashkent, taught by his grandfather at about four, a world school champion at eight.',
  reviewed: '12 December 2026',
  blocks: [
    { kind: 'h', text: 'Tashkent' },
    { kind: 'p', text: "Javokhir Sindarov was born in Tashkent, the capital of Uzbekistan, on 8 December 2005. The man who taught him chess was his grandfather, Komil Sindarov, a former prosecutor and judge who also wrote detective novels and later became vice-president of the Uzbekistan Chess Federation. The boy was about four when they began." },
    { kind: 'p', text: "A week after he learned the rules he played his first tournament, and lost every game. Undeterred, he kept coming back to the board, and in 2012, aged six, he took the under-7 title at the Asian School Championship." },
    { kind: 'h', text: 'A world title at eight' },
    { kind: 'board', marks: { fen: 'rn2k1nr/p4ppp/1pp2q2/2bNp3/2B1P3/1Q6/PPP2PPP/R1B2RK1 b kq - 1 10', lastMove: ['c3', 'd5'] }, caption: 'Sindarov - Yakovlev, St Petersburg 2014, after 10.Nd5. At eight, Sindarov puts his knight where a pawn can take it. He won in 34 moves.', game: { id: 68300, ply: 19, label: 'Sindarov - Yakovlev, Chigorin Memorial 2014' } },
    { kind: 'p', text: "In 2014 he went to the World School Championship and won the under-9 section in both rapid and blitz. The same summer he played his first games against adults, at a rapid tournament in Sharjah, in the United Arab Emirates, and in October, at the Chigorin Memorial in St Petersburg, he played the first classical games in our collection. He was eight." },
    { kind: 'p', text: "Around him a generation of Uzbek players was growing up at the same time, among them Nodirbek Abdusattorov, Nodirbek Yakubboev, Shamsiddin Vokhidov and others. They would meet over the board for years, and later play on the same team." },
  ],
  games: [
    { id: 68300, label: 'Sindarov - Yakovlev, Chigorin Memorial, St Petersburg 2014' },
    { id: 68380, label: 'Sindarov - Decuigniere, World Cadets U12 2016' },
  ],
  sources: [
    { label: 'Chess Playbook game collection: his games of 2014-2016 (events, dates)' },
    { label: 'Wikipedia, "Javokhir Sindarov"', url: 'https://en.wikipedia.org/wiki/Javokhir_Sindarov' },
    { label: 'ChessBase, on Sindarov before the match, 21 November 2026', url: 'https://en.chessbase.com/post/javokhir-sindarov-the-next-world-champion' },
    { label: 'The Times of Central Asia, 27 November 2026', url: 'https://timesca.com/?p=61797' },
    { label: 'FIDE, "Javokhir Sindarov is writing a new page in chess history", 13 November 2026', url: 'https://fide.com/javokhir-sindarov-is-writing-a-new-page-in-chess-history' },
    { label: 'Chess.com, Sindarov documentary, 2026', url: 'https://chess.com/news/view/sindarov-documentary-salesforce-2026-fide-world-championship' },
  ],
};
