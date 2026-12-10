/**
 * QUESTIONS ON CARLSEN'S PAGE (#654 B12). New questions: /champions/carlsen/games already asks whether he is still
 * champion, his highest rating and how many title matches he won (src/config/champion-content.json), so none of
 * those here. Every answer repeats what a chapter of his story says (content/carlsen/<chapter>.ts, named beside it),
 * where it is sourced. The page and its FAQPage JSON-LD both read this list, so the two never differ.
 */
export interface CarlsenQuestion {
  q: string;
  a: string;
}

export const CARLSEN_FAQ: CarlsenQuestion[] = [
  // mozart.ts
  {
    q: 'When did Magnus Carlsen become a grandmaster?',
    a: 'In April 2004, at the Dubai Open, when he was thirteen. He made his three grandmaster norms in four months, starting at Wijk aan Zee in January. Only Sergey Karjakin had become a grandmaster younger, at twelve.',
  },
  // after.ts
  {
    q: 'Why did Carlsen give up the world title?',
    a: 'He said he was not motivated to play another match and had little to gain from it. He announced it on 20 July 2022, said he was not retiring from chess, and in 2023 Ian Nepomniachtchi and Ding Liren played for the title he had left.',
  },
  // defending.ts
  {
    q: 'How long was Carlsen unbeaten in classical chess?',
    a: '125 games. After a loss to Shakhriyar Mamedyarov in Biel in July 2018 he did not lose a classical game until 10 October 2020, when Jan-Krzysztof Duda beat him at Norway Chess. In January 2020 he passed the record of 110 games, held by Sergei Tiviakov.',
  },
  // candidates.ts, record.ts
  {
    q: "Who was Carlsen's second?",
    a: "The Danish grandmaster Peter Heine Nielsen. He helped Carlsen at the 2005 World Cup, and on 1 February 2013 he joined Carlsen's team, after about ten years as Viswanathan Anand's second.",
  },
  // champion.ts, defending.ts, after.ts
  {
    q: 'What was Play Magnus?',
    a: 'The company Carlsen founded in 2013 with his manager Espen Agdestein and Anders Brandt. It started with one app, grew into a group of chess businesses and was listed on the Oslo stock exchange in October 2020. In 2022 Chess.com bought it for about 800 million Norwegian kroner.',
  },
  // after.ts
  {
    q: 'How many world titles has Carlsen won?',
    a: 'Twenty-one: five in classical chess, six in rapid, nine in blitz and one in Freestyle, which he won in February 2026 by beating Fabiano Caruana in the final.',
  },
];
