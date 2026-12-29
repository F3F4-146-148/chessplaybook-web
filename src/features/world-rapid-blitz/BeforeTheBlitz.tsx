/**
 * SOMETHING TO READ BEFORE THE FIRST GAME (owner, 2026-12-29: the Blitz tab "looks kind of sad"): last year's final, the
 * record, the favourites, what happens next. One text for each of the four blitz tabs; it leaves when play begins.
 * Then four things to do on the site until the round starts (owner, the same day).
 * Facts: docs/Features Development/champion-content/research/world-rapid-blitz.md; the rapid's final standings.
 */
import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight, Puzzle, Swords } from 'lucide-react';
import { ResponsivePhoto } from '@/components/ResponsivePhoto';
import { dayPath } from './days';

const PHOTOS = '/assets/news/world-rapid-blitz-2026-day-3/';

interface Preview {
  title: string;
  photo?: { src: string; alt: string; credit: string };
  facts: { label: string; text: string }[];
  favourites?: { name: string; rating: number; why: string }[];
}

const PREVIEWS: Record<string, Preview> = {
  'blitz-open': {
    title: 'Can anyone stop Carlsen?',
    photo: { src: `${PHOTOS}carlsen-abdusattorov.webp`, alt: 'Magnus Carlsen against Nodirbek Abdusattorov on Monday, last year\u2019s two blitz finalists', credit: 'FIDE / Rafal Oleksiewicz' },
    facts: [
      { label: 'Last year', text: 'Magnus Carlsen won the World Blitz in Doha. He beat Nodirbek Abdusattorov 2½-1½ in the final.' },
      { label: 'The record', text: 'Carlsen has won eight of the 13 World Blitz titles since 2012. One of them, in 2024, he shared with Ian Nepomniachtchi.' },
      { label: 'This week', text: 'He missed the rapid title by half a point on Monday. Pranav V of India won it.' },
      { label: 'How it works', text: 'The open section plays 13 rounds today and six tomorrow. The top four then play semifinals and a final.' },
    ],
    favourites: [
      { name: 'Magnus Carlsen', rating: 2867, why: 'Eight blitz titles' },
      { name: 'Arjun Erigaisi', rating: 2788, why: 'Shared third last year' },
      { name: 'Nodirbek Abdusattorov', rating: 2787, why: 'Lost last year\u2019s final' },
      { name: 'Daniil Dubov', rating: 2779, why: 'Second in 2023' },
      { name: 'Maxime Vachier-Lagrave', rating: 2739, why: 'Champion in 2021' },
      { name: 'Ian Nepomniachtchi', rating: 2734, why: 'Shared the title in 2024' },
    ],
  },
  'blitz-women': {
    title: 'Assaubayeva defends her third title',
    photo: { src: `${PHOTOS}lei-lagno.webp`, alt: 'Lei Tingjie and Kateryna Lagno, first and second in the rapid on Monday', credit: 'FIDE / Michal Walusza' },
    facts: [
      { label: 'Last year', text: 'Bibisara Assaubayeva won the women\u2019s World Blitz in Doha. She beat Anna Muzychuk 2½-1½ in the final.' },
      { label: 'The record', text: 'It was her third title, after 2021 and 2022. Nobody else has won the women\u2019s blitz three times since it began in 2012.' },
      { label: 'This week', text: 'Lei Tingjie won the rapid on Monday, half a point ahead of Kateryna Lagno, the blitz champion of 2018 and 2019.' },
      { label: 'How it works', text: 'The women play ten rounds today and five tomorrow. The top four then play semifinals and a final.' },
    ],
    favourites: [
      { name: 'Aleksandra Goryachkina', rating: 2469, why: 'Highest rated in the field' },
      { name: 'Anna Muzychuk', rating: 2440, why: 'Champion in 2014 and 2016' },
      { name: 'Lei Tingjie', rating: 2430, why: 'Won the rapid on Monday' },
    ],
  },
  'blitz-open-knockout': {
    title: 'The title is decided here on Wednesday',
    facts: [
      { label: 'Who plays', text: 'The top four of the open section after 19 rounds. We will know them on Wednesday 30 December.' },
      { label: 'How it works', text: 'Two semifinals and a final, each of four blitz games.' },
      { label: 'Last year', text: 'Magnus Carlsen beat Nodirbek Abdusattorov 2½-1½ in the final.' },
    ],
  },
  'blitz-women-knockout': {
    title: 'The women\u2019s title is decided here on Wednesday',
    facts: [
      { label: 'Who plays', text: 'The top four of the women\u2019s section after 15 rounds. We will know them on Wednesday 30 December.' },
      { label: 'How it works', text: 'Two semifinals and a final, each of four blitz games.' },
      { label: 'Last year', text: 'Bibisara Assaubayeva beat Anna Muzychuk 2½-1½ in the final.' },
    ],
  },
};

/** Until the first game: a puzzle, two stories, a game (owner, 2026-12-29). */
const MEANWHILE = [
  { to: '/puzzles', title: 'Solve a puzzle', text: 'Free, and they adapt to your level', icon: Puzzle },
  { to: '/champions/carlsen', title: 'Read Carlsen\u2019s story', text: 'His life and his famous games, move by move', icon: BookOpen },
  { to: '/champions/fischer', title: 'Read Fischer\u2019s story', text: 'From Brooklyn to the match of the century', icon: BookOpen },
  { to: '/play', title: 'Play the Master', text: 'A game against him, with his help if you want it', icon: Swords },
];

const MORE = 'inline-flex min-h-10 items-center gap-0.5 font-semibold text-link hover:underline';

export function BeforeTheBlitz({ sectionKey }: { sectionKey: string }) {
  const p = PREVIEWS[sectionKey];
  if (!p) return null;
  return (
    <article className="rounded-xl border border-border bg-card p-4 sm:p-6" data-before-play={sectionKey}>
      <h3 className="font-playfair text-2xl font-bold text-foreground">{p.title}</h3>
      {p.photo && (
        <figure className="mt-4">
          <ResponsivePhoto src={p.photo.src} width={1400} height={933} sizes="(max-width: 896px) 100vw, 816px" alt={p.photo.alt} className="h-auto w-full rounded-lg" />
          <figcaption className="mt-2 text-xs text-muted-foreground">{p.photo.alt}. PHOTO: {p.photo.credit}</figcaption>
        </figure>
      )}
      <h4 className="mt-6 text-lg font-semibold text-foreground">While you wait</h4>
      <ul className="mt-2 grid gap-3 sm:grid-cols-2">
        {MEANWHILE.map((m) => (
          <li key={m.to}>
            <Link to={m.to} className="flex h-full items-center gap-3 rounded-lg border border-border bg-background p-3 transition-colors hover:border-primary/60">
              <m.icon className="h-6 w-6 shrink-0 text-link" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-foreground">{m.title}</span>
                <span className="block text-sm text-muted-foreground">{m.text}</span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {p.facts.map((f) => (
          <div key={f.label}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-editorial">{f.label}</dt>
            <dd className="mt-1 text-base leading-7 text-foreground">{f.text}</dd>
          </div>
        ))}
      </dl>
      {p.favourites && (
        <>
          <h4 className="mt-6 text-lg font-semibold text-foreground">The favourites, by blitz rating</h4>
          <ol className="mt-2">
            {p.favourites.map((f, i) => (
              <li key={f.name} className="flex flex-wrap items-baseline gap-x-3 border-b border-border/40 py-2 text-sm last:border-0">
                <span className="w-4 shrink-0 tabular-nums text-muted-foreground">{i + 1}</span>
                <span className="min-w-0 flex-1 font-semibold text-foreground">{f.name}</span>
                <span className="order-last w-full pl-7 text-muted-foreground sm:order-none sm:w-52 sm:pl-0">{f.why}</span>
                <span className="font-semibold tabular-nums text-foreground">{f.rating}</span>
              </li>
            ))}
          </ol>
        </>
      )}
      <p className="mt-4 flex flex-wrap gap-x-6 text-sm">
        <Link to="/champions/blitz" className={MORE}>Every World Blitz champion<ChevronRight className="h-4 w-4" aria-hidden /></Link>
        <Link to={dayPath('rapid-day-3')} className={MORE}>How the rapid ended<ChevronRight className="h-4 w-4" aria-hidden /></Link>
      </p>
    </article>
  );
}
