/**
 * THE QUESTIONS UNDER A TOOL PAGE (#1306, owner, 2026-12-30): what the page is, and the questions people ask, in the
 * words they use, for Google, AI assistants and whoever scrolls. The words are `page-questions.json` (owner-approved);
 * the first line is the route's own `body` (route-meta.json), so it is written once. A page not built at deploy time
 * serves the same text from generate-route-html.cjs.
 */
import { Link } from 'react-router-dom';
import QUESTIONS from '@/config/page-questions.json';
import routeMeta from '@/config/route-meta.json';

interface Item { q: string; a: string; link?: { to: string; text: string } }
interface Questions { title: string; items: Item[]; after?: { text: string; link: { to: string; text: string } } }
export type QuestionsKey = keyof typeof QUESTIONS;

export function PageQuestions({ routeKey }: { routeKey: QuestionsKey }) {
  const { title, items, after } = QUESTIONS[routeKey] as Questions;
  const id = `questions-${routeKey}`;
  return (
    <section className="home-glass page-questions" aria-labelledby={id} data-page-questions={routeKey}>
      <h2 id={id} className="game-review-h2">{title}</h2>
      <p className="page-questions-lead">{routeMeta[routeKey].body}</p>
      <div className="page-questions-list">
        {items.map(({ q, a, link }) => (
          <div key={q}>
            <h3 className="game-review-h3">{q}</h3>
            <p className="game-review-text">{a}{link && <> <Link to={link.to} className="page-questions-link">{link.text}</Link></>}</p>
          </div>
        ))}
      </div>
      {after && <p className="page-questions-after">{after.text} <Link to={after.link.to} className="page-questions-link">{after.link.text}</Link></p>}
    </section>
  );
}
