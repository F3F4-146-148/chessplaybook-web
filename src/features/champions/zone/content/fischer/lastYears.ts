import type { Chapter } from '../../story/types';

/*
  Chapter 12, The last years (#654). Every fact is in the fact log (docs/Features Development/champion-facts/
  fischer-1992-2008.md) with its sources. Single-source facts are attributed (FIDE on Chess960's later history).
  Disputed ones are left out or rounded: the date the passport was revoked ("late 2003"), the length of the detention
  ("about eight months"), where in Reykjavik he died. His statements are only said to have been widely condemned
  (owner, 9 Dec: no subject, no detail). Kept out as private or sensitive (fact log, "Sensitive"): the marriage and the
  estate, the burial dispute, the 2010 exhumation, the Swiss account, the illness beyond its cause. No painting: the
  plan keeps AI paintings out of the chapters on the difficult years. No told game: he played none after 1992.
*/
export const LAST_YEARS: Chapter = {
  slug: 'last-years-1992-2008',
  number: 12,
  title: 'The last years',
  years: '1992-2008',
  summary: 'Abroad with an American warrant open, Fischer Random chess, eight months held in Japan, and Iceland.',
  reviewed: '9 December 2026',
  blocks: [
    { kind: 'h', text: 'Abroad' },
    { kind: 'p', text: "After the 1992 match Fischer did not go back to the United States, where a warrant for his arrest was waiting. He lived abroad, in Hungary, the Philippines and Japan among other places. He never played another tournament or match game." },
    { kind: 'p', text: "In these years he gave a number of radio interviews, many of them from Baguio in the Philippines. The statements he made in them were widely condemned, among others by Garry Kasparov." },
    { kind: 'h', text: 'Fischer Random' },
    { kind: 'board', marks: { fen: 'bbqnnrkr/pppppppp/8/8/8/8/PPPPPPPP/BBQNNRKR w - - 0 1' }, caption: 'One of the 960 starting positions. The pieces behind the pawns are shuffled, the same way for both sides.' },
    { kind: 'p', text: "In 1996, at a press conference in Buenos Aires, he announced a new way of playing chess. The pawns stand where they always do, but the pieces behind them are set up at random, the same way for both sides, with the king somewhere between the two rooks and the bishops on squares of opposite colours. There are 960 such starting positions." },
    { kind: 'p', text: "He called it Fischer Random Chess. Later it also became known as Chess960. According to FIDE, it was added to an appendix of the Laws of Chess in 2008, and the first official Fischer Random world championship was played in 2019." },
    { kind: 'h', text: 'Narita' },
    { kind: 'p', text: "On 13 July 2004 he was stopped at Narita airport near Tokyo as he tried to board a flight to the Philippines. The United States had revoked his passport in late 2003, and he was detained for travelling on an invalid one. The American authorities wanted him over the 1992 match." },
    { kind: 'p', text: "Miyoko Watai of the Japan Chess Association was his main contact outside. In August 2004 he wrote that he was renouncing his American citizenship." },
    { kind: 'h', text: 'Iceland' },
    { kind: 'p', text: "In Reykjavik, where he had won the title, a committee led by Einar S. Einarsson campaigned for him, together with his old friend Saemundur Palsson. In March 2005 Iceland's parliament voted by 40 to none to make him a citizen. Japan then let him go, and after about eight months in detention he flew to Reykjavik. He lived there for the rest of his life." },
    { kind: 'p', text: "He died in Reykjavik on 17 January 2008, of kidney failure, at the age of 64. Four days later he was buried in a small ceremony at the church of Laugardaelir, near Selfoss. Kasparov paid tribute to him as a chess player while regretting the statements of his later years." },
  ],
  games: [
    { id: 25794, label: 'Spassky - Fischer, Belgrade 1992, game 30, his last game' },
  ],
  sources: [
    { label: 'Fact log: docs/Features Development/champion-facts/fischer-1992-2008.md (every fact, its sources and what is left out)' },
    { label: 'Rene Chun, "Bobby Fischer\'s strangest endgame", Salon, 2004', url: 'https://www.salon.com/2004/07/24/hunting_4' },
    { label: 'Joaquin M. Henson, "Where\'s Bobby Fischer?", Philstar, 2 January 2004', url: 'https://philstar.com/sports/2004/01/02/233682/where146s-bobby-fischer' },
    { label: 'FIDE, "History of Chess960"', url: 'https://www.fide.com/history-of-chess960/' },
    { label: 'Frederic Friedel, "The problem with Chess960", ChessBase, 2018', url: 'https://en.chessbase.com/post/the-problem-with-chess960' },
    { label: 'AP, "Bobby Fischer detained in Japan", NBC News, 16 July 2004', url: 'https://www.nbcnews.com/id/wbna5447613' },
    { label: 'ChessBase, "Will Fischer be extradited?", 19 July 2004', url: 'https://en.chessbase.com/post/newsdetail.asp?newsid=1797' },
    { label: 'ChessBase, "Fischer renounces US citizenship", 15 August 2004', url: 'https://en.chessbase.com/post/fischer-renounces-us-citizenship' },
    { label: 'ChessBase, citizenship vote report, 21 March 2005', url: 'https://en.chessbase.com/post/newsdetail.asp?newsid=2275' },
    { label: 'Al Jazeera, "Iceland: Fischer granted citizenship", 22 March 2005', url: 'https://www.aljazeera.com/news/2005/3/22/iceland-fischer-granted-citizenship' },
    { label: 'ChessBase, "Tumultuous welcome for Fischer in Iceland", 25 March 2005', url: 'https://en.chessbase.com/post/newsdetail.asp?newsid=2284' },
    { label: 'Gudjon Helgason, AP, "Recalcitrant chess champion dies at 64", 18 January 2008', url: 'https://www.spokesman.com/stories/2008/jan/19/recalcitrant-chess-champion-dies-at-64/' },
    { label: 'AFP, Mail & Guardian, 18 January 2008', url: 'https://mg.co.za/article/2008-01-18-former-chess-champion-bobby-fischer-dies' },
    { label: 'ChessBase, "Bobby Fischer buried in Iceland", 22 January 2008', url: 'https://en.chessbase.com/post/bobby-fischer-buried-in-iceland' },
    { label: 'Irish Examiner, "Chess genius Fischer laid to rest in Iceland", 21 January 2008', url: 'https://www.irishexaminer.com/world/arid-30345421.html' },
    { label: 'Chess.com news, "Fischer passed away", January 2008 (Kasparov\'s statement)', url: 'https://www.chess.com/news/view/fischer-passed-away-6th-update' },
  ],
};
