/**
 * WHO IS BODHANA SIVANANDAN (owner, 2026-12-29: "she is a real phenomenon"): the questions people ask about the
 * eleven-year-old in second place, answered on both days of the World Blitz. She is a child, so only her chess is here.
 * Age, titles and records: FIDE's report on the British Championships (August 2026) and Chess.com's on her titles
 * (7 December 2026); her games here from the broadcast. What is said of this event is true of its first day whenever it
 * is read; update `day 1` answers when the event is over.
 */
import { useEffect } from 'react';
import { QuestionList, type QuestionAnswer } from './EventQuestions';
import { ResponsivePhoto } from '@/components/ResponsivePhoto';

export const BODHANA_ID = 'bodhana';

const BODHANA_QUESTIONS: QuestionAnswer[] = [
  {
    question: 'Who is Bodhana Sivanandan?',
    answer: 'Bodhana Sivanandan is an English chess player, born on 7 March 2015. She started to play in 2020 and became the youngest British women\'s champion in August 2026.',
  },
  {
    question: 'How old is she?',
    answer: 'She is 11 years old. She turns 12 in March 2027.',
  },
  {
    question: 'Is she a grandmaster?',
    answer: 'Not yet. She is an International Master and a Woman Grandmaster, and FIDE approved both titles in November 2026. No girl has become an International Master at a younger age. The record was Judit Polgar\'s, from 1988.',
  },
  {
    question: 'How is she doing in the World Blitz 2026?',
    answer: 'After the ten rounds of the first day she had 8½ points, with seven wins, three draws and no loss. Only Song Yuxin of China had more, with 9. Her rating in blitz is 2343, and 28 of the 152 women here are rated higher.',
  },
  {
    question: 'Who has she beaten there?',
    answer: 'On the first day she beat Bibisara Assaubayeva, the defending champion, then Mariya Muzychuk, who was the women\'s world champion in 2015, and Humpy Koneru, who has won the World Rapid twice. She drew with Tan Zhongyi and with the leader, Song Yuxin.',
  },
  {
    question: 'When does she play next?',
    answer: 'The women play their last five rounds on 30 December, from 14:00 in Istanbul (11:00 UTC). The first four then play the semifinals at 17:15, and the two winners play the final at 19:00.',
  },
];

export function AboutBodhana() {
  // Coming from another page: the rounds above load after the browser has looked for this part and push it down, so the
  // page keeps to it for a few seconds, until the visitor moves.
  useEffect(() => {
    if (window.location.hash !== `#${BODHANA_ID}`) return;
    const go = () => document.getElementById(BODHANA_ID)?.scrollIntoView();
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(go);
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    const stop = () => { watch?.disconnect(); clearTimeout(timer); events.forEach((e) => window.removeEventListener(e, stop)); };
    const timer = setTimeout(stop, 6_000);
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    go();
    watch?.observe(document.body);
    return stop;
  }, []);
  return (
    <section id={BODHANA_ID} className="mt-12 scroll-mt-20">
      <h2 className="mb-4 font-playfair text-2xl font-bold text-foreground sm:text-3xl">Bodhana Sivanandan: questions and answers</h2>
      <figure className="mb-6">
        <ResponsivePhoto
          src="/assets/news/world-rapid-blitz-2026-day-4/sivanandan.webp"
          width={1400}
          height={933}
          alt="Bodhana Sivanandan, on the left, on the first day of the World Blitz"
          className="h-auto w-full rounded-lg"
        />
        <figcaption className="mt-2 text-xs text-muted-foreground">Bodhana Sivanandan, on the left, on the first day of the World Blitz. PHOTO: FIDE / Michal Walusza</figcaption>
      </figure>
      <QuestionList items={BODHANA_QUESTIONS} />
      <p className="mt-6 text-xs leading-6 text-muted-foreground">
        Sources: <a href="https://www.fide.com/11-year-old-bodhana-sivanandan-crowned-britains-youngest-ever-womens-champion-at-record-breaking-british-chess-champs/" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">FIDE</a> on
        the British Championships, <a href="https://www.chess.com/news/view/bodhana-sivanandan-im-title-funding-demis-hassabis" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">Chess.com</a> on
        her titles, <a href="https://en.wikipedia.org/wiki/Bodhana_Sivanandan" className="underline hover:text-link" target="_blank" rel="noopener noreferrer">Wikipedia</a> on her date of birth, and Lichess&rsquo;s broadcast for the games.
      </p>
    </section>
  );
}
