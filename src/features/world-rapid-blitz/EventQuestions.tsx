/**
 * SHORT QUESTIONS AND ANSWERS on an event's pages (owner, 2026-12-29): what people ask a search engine or an assistant,
 * as a heading, with the answer right under it in the served page. One look for all of them.
 */
export interface QuestionAnswer {
  question: string;
  answer: string;
}

export function QuestionList({ items }: { items: QuestionAnswer[] }) {
  return (
    <div className="space-y-6">
      {items.map(({ question, answer }) => (
        <div key={question}>
          <h3 className="mb-1 text-lg font-semibold text-foreground">{question}</h3>
          <p className="text-base leading-7 text-muted-foreground">{answer}</p>
        </div>
      ))}
    </div>
  );
}

/** The World Blitz 2026 after its first day, on both of its days' pages. The answers say "after the first day", so they
    stay true on the second; replace them with the final ones when the event is over. */
export function BlitzQuestions() {
  return (
    <section className="mt-12">
      <h2 className="mb-4 font-playfair text-2xl font-bold text-foreground sm:text-3xl">Niemann, Carlsen and the players from India</h2>
      <QuestionList items={BLITZ_QUESTIONS} />
    </section>
  );
}

const BLITZ_QUESTIONS: QuestionAnswer[] = [
  {
    question: 'Who is Hans Niemann?',
    answer: 'Hans Moke Niemann is an American grandmaster, born on 20 June 2003. He became a grandmaster in 2021 and is rated 2712 in blitz. After the first day of the World Blitz 2026 he leads with 10½ points from thirteen games, with nine wins, three draws and one loss, to Yu Yangyi.',
  },
  {
    question: 'Did Niemann play Carlsen in the World Blitz 2026?',
    answer: 'Yes, in round 13, the last of the first day, and they drew in 65 moves. Carlsen had a win on move 29 with his rook to d1, but with 15 seconds left he moved it to e3.',
  },
  {
    question: 'Can Carlsen still win the World Blitz 2026?',
    answer: 'Yes. After the first day he shares fourth place with 9½ points, a point behind Niemann. Six rounds are left on 30 December, and then the first four play the semifinals. Carlsen has won this title nine times, once shared.',
  },
  {
    question: 'How are the players from India doing?',
    answer: 'Arjun Erigaisi is the best of them after the first day. He has 9½ points and shares fourth place with Carlsen. Praggnanandhaa, who beat Carlsen in round 7, Nihal Sarin and Pranav V, the new world rapid champion, have 9. In the women\'s section Koneru Humpy and Vaishali Rameshbabu have 7½ points from ten games, 1½ behind the leader.',
  },
];
