/**
 * QUESTIONS ON FISCHER'S PAGE (#654 B12). New questions: /champions/fischer/games already asks how he qualified in
 * 1972, why he did not play in 1975 and what he invented (src/config/champion-content.json), so none of those here.
 * Every answer is CONFIRMED in a fact log (docs/Features Development/champion-facts/), named beside it. The page and
 * its FAQPage JSON-LD both read this list, so the two never differ.
 */
export interface FischerQuestion {
  q: string;
  a: string;
}

export const FISCHER_FAQ: FischerQuestion[] = [
  // fischer-childhood.md items 32, 35
  {
    q: "What was Bobby Fischer's Game of the Century?",
    a: 'His win with Black against Donald Byrne in New York on 17 October 1956, when he was 13. Hans Kmoch gave it the name in Chess Review.',
  },
  // fischer-1968-1971.md items 26, 35, 40, 47
  {
    q: 'How long was his winning streak in 1970 and 1971?',
    a: 'Twenty games. He won the last seven games of the 1970 Palma de Mallorca Interzonal, beat Taimanov and Larsen 6-0, and won game 1 of the Candidates final against Petrosian. Petrosian ended the streak in game 2.',
  },
  // fischer-reykjavik.md items 22, 25, 28
  {
    q: 'Why did Fischer lose game 2 in Reykjavik without playing?',
    a: 'He did not come to the board, and the game was forfeited after an hour, which left him 0-2 down. He had protested about the cameras in the hall during game 1. Game 3 was played in a small room backstage, with no spectators or cameras, and he won it.',
  },
  // fischer-reykjavik.md items 41, 47
  {
    q: 'How did the 1972 match end?',
    a: 'Game 21 was adjourned, and on 1 September 1972 Spassky resigned it by telephone to the arbiter Lothar Schmid. Fischer won the match 12.5-8.5.',
  },
  // fischer-1992-2008.md items 13, 14, 22, 23
  {
    q: 'Why did Fischer become a citizen of Iceland?',
    a: "He was detained in Japan in July 2004, because the US had revoked his passport. In March 2005 Iceland's parliament gave him citizenship, 40 votes to none, and Japan let him go to Iceland instead of sending him to the United States.",
  },
  // fischer-1992-2008.md items 32, 34
  {
    q: 'Where is Bobby Fischer buried?',
    a: 'In the churchyard of Laugardalur church near Selfoss, in Iceland. He died in Reykjavik on 17 January 2008, aged 64, of kidney failure, and was buried on 21 January in a small ceremony.',
  },
];
