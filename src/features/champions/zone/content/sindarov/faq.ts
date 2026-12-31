/**
 * QUESTIONS ON SINDAROV'S PAGE (W4, Sindarov plan B7). New questions: /champions/sindarov/games already asks how old he
 * was when he became champion, how he won the match and where he is from (src/config/champion-content.json), so none
 * of those here. Every answer repeats what a chapter of his story says (content/sindarov/<chapter>.ts, named beside
 * it), where it is sourced. The page and its FAQPage JSON-LD both read this list, so the two never differ.
 */
export interface SindarovQuestion {
  q: string;
  a: string;
}

export const SINDAROV_FAQ: SindarovQuestion[] = [
  // What people search for (Search Console, 10-31 Dec 2026). The dates repeat page.ts `latest`: change both together.
  {
    q: 'When is Sindarov\'s next match?',
    a: 'From 5 to 7 February 2027 in London, in the finals of the Speed Chess Championship. He plays Denis Lazavik in the semifinal. He may play the MOVE Cup in Barcelona on 19 and 20 January, but the organisers have not named him yet.',
  },
  {
    q: 'Is Sindarov playing in Tata Steel Chess 2027?',
    a: 'No. He was announced for the Masters in Wijk aan Zee and withdrew. Nodirbek Abdusattorov, last year\'s winner, plays for Uzbekistan.',
  },
  {
    q: 'Will Sindarov play a match against Carlsen?',
    a: 'Nothing is agreed. In December 2026 Sindarov said in an interview that there have been first talks and that a match could perhaps be played in 2027. They could also meet in London in February, if both win their semifinals.',
  },
  {
    q: 'When does Sindarov defend his world title?',
    a: 'In 2028, against the winner of the 2028 Candidates tournament. The dates are not decided.',
  },
  {
    q: 'How old is Sindarov?',
    a: 'He is 21. He was born in Tashkent on 8 December 2005.',
  },
  {
    q: 'Who is better, Gukesh or Sindarov?',
    a: 'Sindarov has the better results. He won the 2026 title match 7½-5½, and in the classical games between them in our collection he has five wins, Gukesh has one, and ten were drawn.',
  },
  // grandfather.ts
  {
    q: 'Who taught Javokhir Sindarov to play chess?',
    a: 'His grandfather, Komil Sindarov, a former prosecutor and judge who later became vice-president of the Uzbekistan Chess Federation. They began when the boy was about four.',
  },
  // youngest.ts
  {
    q: 'How old was Sindarov when he became a grandmaster?',
    a: '12 years, 10 months and 8 days. He made his third norm in Budapest in October 2018. At the time only Sergey Karjakin had become a grandmaster younger.',
  },
  // goa.ts
  {
    q: 'When did Sindarov win the World Cup?',
    a: 'In November 2025 in Goa, India. He beat Wei Yi of China in the final, in the second rapid game of the tiebreak, and at 19 he was the youngest player ever to win the World Cup. The win put him in the Candidates.',
  },
  // star.ts
  {
    q: 'What did Sindarov score in the 2026 Candidates?',
    a: '10 points from 14, with six wins, eight draws and no losses, a point and a half ahead of Anish Giri. No one had scored more in a Candidates tournament of this format.',
  },
  // olympiad.ts, geneva.ts
  {
    q: 'Has Sindarov won the Chess Olympiad?',
    a: 'Twice, with Uzbekistan. In Chennai in 2022 he played board three and the team took the country\'s first Olympiad medal, gold. In Samarkand in 2026 he played board two, Uzbekistan won again, and he also won the bronze medal for his board.',
  },
  // goa.ts
  {
    q: "Who is Sindarov's coach?",
    a: 'Roman Vidonyak, an international master from Lviv who lives in Germany. They have worked together since January 2025.',
  },
];
