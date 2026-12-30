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

/** The World Blitz 2026, on both of its days' pages: the final answers (30 December 2026). */
export function BlitzQuestions() {
  return (
    <section className="mt-12">
      <h2 className="mb-4 font-playfair text-2xl font-bold text-foreground sm:text-3xl">Questions about the World Blitz 2026</h2>
      <QuestionList items={BLITZ_QUESTIONS} />
    </section>
  );
}

const BLITZ_QUESTIONS: QuestionAnswer[] = [
  {
    question: 'Who won the World Blitz 2026?',
    answer: 'Magnus Carlsen won the open title. He beat Ediz Gurel 2½-½ in the final on 30 December in Istanbul. Zhu Jiner of China won the women\'s title with 3-1 against Bodhana Sivanandan.',
  },
  {
    question: 'Who is Hans Niemann?',
    answer: 'Hans Moke Niemann is an American grandmaster, born on 20 June 2003. He became a grandmaster in 2021 and is rated 2712 in blitz. At the World Blitz 2026 he finished first in the Swiss with 15 points from nineteen games, and then lost the semifinal to Ediz Gurel, 2½-½.',
  },
  {
    question: 'Did Niemann play Carlsen in the World Blitz 2026?',
    answer: 'Yes, in round 13, the last of the first day, and they drew in 65 moves. Carlsen had a win on move 29 with his rook to d1, but with 15 seconds left he moved it to e3.',
  },
  {
    question: 'How many World Blitz titles has Carlsen won?',
    answer: 'Ten. The first was in 2009, and the title in Istanbul is his ninth since 2012, when the event took its present form. In 2024 he shared the title with Ian Nepomniachtchi.',
  },
  {
    question: 'How did the players from India do?',
    answer: 'Arjun Erigaisi was the best of them with 13 points from nineteen games, half a point short of the semifinals. Praggnanandhaa, who beat Carlsen in round 7, and Pranav V, the new world rapid champion, had 12½. In the women\'s section Koneru Humpy had 10½ points from fifteen games, and Vaishali Rameshbabu and Vantika Agrawal had 10.',
  },
];
