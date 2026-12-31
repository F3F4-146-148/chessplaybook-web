/**
 * /guides (#1307): the guides around Game review in one place, after an example review that raises their questions. The
 * wording was approved by the owner on 31 December 2026 (docs/Features Development/guides/guides-page.md).
 */
import { Link } from 'react-router-dom';
import SeoHead from '@/components/SeoHead';
import { ExampleReview } from './ExampleReview';
import { GuideH2, P, ReviewButton } from './GuideParts';
import { GUIDES } from './guideList';

export default function Guides() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12" data-guides>
      <SeoHead routeKey="guides" />
      <h1 className="mb-5 font-playfair text-3xl font-bold leading-tight text-foreground sm:text-4xl md:text-5xl">Understand your chess game review</h1>
      <P>Is my accuracy good? Why was my move a blunder? How can I review more games for free? Each guide answers one question, with positions from real games.</P>
      <ExampleReview />
      <ul className="mt-8 space-y-4">
        {GUIDES.map(({ path, title, text }) => (
          <li key={path}>
            <Link to={path} className="group block rounded-lg border border-border bg-card p-4 hover:border-border-strong sm:p-5" data-guide-link>
              <h2 className="mb-1.5 text-lg font-semibold text-foreground sm:text-xl">{title}</h2>
              <p className="text-base leading-7 text-foreground">{text}</p>
              <span className="mt-2 inline-block text-link underline-offset-2 group-hover:underline">Read the guide</span>
            </Link>
          </li>
        ))}
      </ul>
      <GuideH2>Review one of your games</GuideH2>
      <P>Type your Chess.com or Lichess username and pick a game. It is free and you do not need an account.</P>
      <ReviewButton source="middle">Review a game</ReviewButton>
    </div>
  );
}
