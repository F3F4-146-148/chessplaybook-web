import { Link } from 'react-router-dom';
import { CalendarDays, Crown, HelpCircle, ListOrdered, Trophy } from 'lucide-react';
import SeoHead, { type RouteMetaKey } from '@/components/SeoHead';
import { BoardBackdrop } from '@/components/workspace/BoardBackdrop';
import { CHAMPIONS_LIST } from '@/features/champions/championsListData';
import { championHref } from '@/features/champions/championStories';
import {
  SPEED_CHAMPIONS, championsSentence, latestEdition, pendingEdition, titleCounts, type Section, type Speed, type SpeedEdition,
} from '@/features/champions/speedChampions';

/*
  THE WORLD RAPID AND WORLD BLITZ CHAMPIONS (growth W3 A2, owner D1 2026-12-12): one page per title, open and women's
  on the same page, built like /champions/list. Facts only from speedChampions.ts (two sources each); the 2026 lines
  come from FIDE's official site, read 12 Dec.
*/

const SITE = 'https://www.chessplaybook.com';

interface SpeedCopy {
  routeKey: RouteMetaKey;
  path: string;
  title: string;
  label: string;
  other: { to: string; label: string };
  format: string;
  /** While it is played, and once both titles are decided. */
  edition2026: { now: string; after: string };
}

const COPY: Record<Speed, SpeedCopy> = {
  rapid: {
    routeKey: 'champions/rapid',
    path: '/champions/rapid',
    title: 'World Rapid Chess Champions',
    label: 'World Rapid Champion',
    other: { to: '/champions/blitz', label: 'World Blitz Champions' },
    format: 'FIDE has held the World Rapid Championship since 2012 (none in 2020), with an open section and a women\'s section. In recent years it is played in the last days of December. It is a Swiss tournament over three days. In 2026 the time control is 15 minutes for each player, plus 10 seconds a move.',
    edition2026: {
      now: 'The 2026 championship is in Istanbul, from 26 to 28 December: 13 rounds in the open section, 11 in the women\'s.',
      after: 'The 2026 championship was played in Istanbul, from 26 to 28 December: 13 rounds in the open section, 11 in the women\'s.',
    },
  },
  blitz: {
    routeKey: 'champions/blitz',
    path: '/champions/blitz',
    title: 'World Blitz Chess Champions',
    label: 'World Blitz Champion',
    other: { to: '/champions/rapid', label: 'World Rapid Champions' },
    format: 'FIDE has held the World Blitz Championship since 2012 (none in 2020), right after the World Rapid, with an open section and a women\'s section. In 2026 the time control is 3 minutes for each player, plus 2 seconds a move.',
    edition2026: {
      now: 'The 2026 championship is in Istanbul, on 29 and 30 December. The open section plays 19 rounds, and the top four then play a knockout.',
      after: 'The 2026 championship was played in Istanbul, on 29 and 30 December. The open section played 19 rounds, and the top four then played a knockout.',
    },
  },
};

const SECTION_LABEL: Record<Section, string> = { open: 'Open section', women: 'Women\'s section' };

/** A World Chess Champion's own page or games, else plain text: most speed champions have no page here. */
function ChampionName({ name }: { name: string }) {
  const surname = name.split(' ').at(-1) ?? name;
  if (!CHAMPIONS_LIST.some(c => c.name === surname)) return <>{name}</>;
  return <Link to={championHref(surname).to} className="text-link hover:underline">{name}</Link>;
}

function joinNames(names: string[]) {
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

/** "The 2026 titles are decided in Istanbul on 28 December.", or the one title still open; '' once both are won. */
function pendingLine(speed: Speed) {
  const open = (['open', 'women'] as Section[]).flatMap(section => {
    const e = pendingEdition(SPEED_CHAMPIONS[speed][section]);
    return e ? [{ section, e }] : [];
  });
  if (!open.length) return '';
  const { e, section } = open[0];
  const what = open.length === 2 ? 'titles are' : `${section === 'open' ? 'open' : 'women\'s'} title is`;
  return `The ${e.year} ${what} decided in ${e.host?.split(',')[0]} on ${e.decidedOn}.`;
}

function edition2026(speed: Speed) {
  return pendingLine(speed) ? COPY[speed].edition2026.now : COPY[speed].edition2026.after;
}

function buildFaq(speed: Speed) {
  const { label } = COPY[speed];
  const open = SPEED_CHAMPIONS[speed].open;
  const women = SPEED_CHAMPIONS[speed].women;
  const lastOpen = latestEdition(open);
  const lastWomen = latestEdition(women);
  const topOpen = titleCounts(open)[0];
  const womenCounts = titleCounts(women);
  const womenTop = womenCounts.filter(c => c.count === womenCounts[0].count);
  const word = speed === 'rapid' ? 'rapid' : 'blitz';
  return [
    { q: `Who is the current ${label}?`,
      a: [`${joinNames(lastOpen.champions)} won the open title in ${lastOpen.year}, in ${lastOpen.host}.`,
        `${joinNames(lastWomen.champions)} won the women's title ${lastWomen.year === lastOpen.year ? 'the same year' : `in ${lastWomen.year}`}.`,
        pendingLine(speed)].filter(Boolean).join(' ') },
    { q: `Who has won the most World ${word === 'rapid' ? 'Rapid' : 'Blitz'} titles?`,
      a: `${topOpen.name}, with ${topOpen.count} titles since 2012 (${topOpen.years.join(', ')}). In the women's section: ${joinNames(womenTop.map(c => `${c.name} (${c.count})`))}.` },
    { q: `When is the next World ${word === 'rapid' ? 'Rapid' : 'Blitz'} Championship?`,
      a: pendingLine(speed) ? edition2026(speed) : `In recent years it is played in the last days of December. ${edition2026(speed)}` },
  ];
}

function SpeedSeo({ speed }: { speed: Speed }) {
  const c = COPY[speed];
  const open = SPEED_CHAMPIONS[speed].open.filter(e => e.champions.length);
  return (
    <SeoHead routeKey={c.routeKey}>
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: 'World Chess Champions', item: `${SITE}/champions/list` },
            { '@type': 'ListItem', position: 3, name: c.title, item: `${SITE}${c.path}` },
          ],
        })}
      </script>
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: `${c.title}, open section`,
          numberOfItems: open.length,
          itemListElement: [...open].reverse().map((e, i) => ({
            '@type': 'ListItem', position: i + 1, name: `${e.year}: ${joinNames(e.champions)}`,
          })),
        })}
      </script>
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: buildFaq(speed).map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
        })}
      </script>
    </SeoHead>
  );
}

/** One block of the page: a gold label above a glass box, as the board pages' cards (owner, 2026-12-12). */
function Block({ id, label, icon, aside, children, className = '', boxClass = 'p-4' }: {
  id: string; label: string; icon: React.ReactNode; aside?: string; children: React.ReactNode; className?: string; boxClass?: string;
}) {
  return (
    <section aria-labelledby={id} className={className}>
      <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
        <h2 id={id} className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-link">
          {icon}{label}
        </h2>
        {aside && <span className="text-xs text-muted-foreground">{aside}</span>}
      </div>
      <div className={`surface-card doc-glass rounded-lg ${boxClass}`}>{children}</div>
    </section>
  );
}

function ChampionsTable({ speed, section }: { speed: Speed; section: Section }) {
  const editions = [...SPEED_CHAMPIONS[speed][section]].reverse();
  const id = `${speed}-${section}-heading`;
  return (
    <Block id={id} label={SECTION_LABEL[section]} icon={<ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />} aside="since 2012" className="mt-4" boxClass="overflow-hidden">
        <table className="w-full text-sm" aria-labelledby={id}>
          <thead>
            <tr className="border-b border-border/70">
              <th scope="col" className="w-16 px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Year</th>
              <th scope="col" className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Champion</th>
              <th scope="col" className="hidden px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:table-cell">Where</th>
            </tr>
          </thead>
          <tbody>
            {editions.map((e: SpeedEdition) => (
              <tr key={e.year} className="border-b border-border/40 last:border-0">
                <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{e.year}</td>
                <td className="px-3 py-2.5 text-foreground">
                  {e.champions.length === 0 ? <span className="text-muted-foreground">{e.decidedOn ? `Decided on ${e.decidedOn}` : e.note}</span> : (
                    <>
                      {e.champions.map((n, i) => (
                        <span key={n}>{i > 0 && ' and '}<ChampionName name={n} /></span>
                      ))}
                      {e.note && <span className="text-muted-foreground"> ({e.note.toLowerCase()})</span>}
                    </>
                  )}
                  {e.host && <span className="block text-xs text-muted-foreground sm:hidden">{e.host}</span>}
                </td>
                <td className="hidden px-3 py-2.5 text-muted-foreground sm:table-cell">{e.host ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
    </Block>
  );
}

/** Who holds the two titles, first on the page: the question most visitors come with. */
function CurrentChampions({ speed }: { speed: Speed }) {
  const pending = pendingLine(speed);
  return (
    <Block id={`${speed}-current-heading`} label="Current champions" icon={<Crown className="h-3.5 w-3.5" aria-hidden="true" />}>
      <div className="grid gap-4 sm:grid-cols-2">
        {(['open', 'women'] as Section[]).map(section => {
          const e = latestEdition(SPEED_CHAMPIONS[speed][section]);
          return (
            <div key={section}>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{SECTION_LABEL[section]}</p>
              <p className="mt-1 text-xl font-bold text-foreground">
                {e.champions.map((n, i) => <span key={n}>{i > 0 && ' and '}<ChampionName name={n} /></span>)}
              </p>
              <p className="text-sm text-muted-foreground">Won in {e.host?.split(',')[0]}, {e.year}</p>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        {pending && <>{pending} </>}
        <Link to="/world-rapid-blitz-championship" className="text-link hover:underline">{pending ? 'Follow every board live' : 'All the games and standings from Istanbul'}</Link>
      </p>
    </Block>
  );
}

function MostTitles({ speed }: { speed: Speed }) {
  const rows = (['open', 'women'] as Section[]).map(section => ({
    section, top: titleCounts(SPEED_CHAMPIONS[speed][section]).filter(c => c.count > 1),
  }));
  return (
    <Block id={`${speed}-most-heading`} label="Most titles" icon={<Trophy className="h-3.5 w-3.5" aria-hidden="true" />} className="mt-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {rows.map(({ section, top }) => (
          <div key={section}>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">{SECTION_LABEL[section]}</p>
            <ul className="space-y-1 text-sm">
              {top.map(c => (
                <li key={c.name} className="flex justify-between gap-3">
                  <span className="text-foreground"><ChampionName name={c.name} /></span>
                  <span className="tabular-nums text-muted-foreground">{c.count} ({c.years.join(', ')})</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Block>
  );
}

export function SpeedChampionsPage({ speed }: { speed: Speed }) {
  const c = COPY[speed];
  const faq = buildFaq(speed);
  return (
    <>
      <SpeedSeo speed={speed} />
      <BoardBackdrop />
      <div className="flex flex-col">
        <main className="flex-grow px-2 pb-8 pt-2 sm:px-4">
          <div className="mx-auto max-w-5xl">
            <h1 className="mb-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{c.title}</h1>
            <p className="mb-4 max-w-3xl text-base leading-7 text-foreground" data-first-line>{championsSentence(speed)}</p>

            <CurrentChampions speed={speed} />

            <Block id={`${speed}-intro-heading`} label="The championship" icon={<CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />} className="mt-4">
              <p className="text-sm leading-6 text-muted-foreground">{c.format}</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{edition2026(speed)}</p>
              <p className="mt-3 text-sm">
                <Link to={c.other.to} className="text-link hover:underline">{c.other.label}</Link>
                <span className="text-muted-foreground"> · </span>
                <Link to="/champions/list" className="text-link hover:underline">World Chess Champions (classical)</Link>
              </p>
            </Block>

            <ChampionsTable speed={speed} section="open" />
            <ChampionsTable speed={speed} section="women" />
            <MostTitles speed={speed} />

            <Block id={`${speed}-questions-heading`} label="Questions" icon={<HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />} className="mt-4">
              <div className="grid gap-x-8 gap-y-4 md:grid-cols-2">
                {faq.map(({ q, a }) => (
                  <div key={q}>
                    <h3 className="font-semibold text-foreground">{q}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{a}</p>
                  </div>
                ))}
              </div>
            </Block>

            <p className="mt-4 px-0.5 text-xs text-muted-foreground">
              Before 2012 there were earlier world rapid and blitz events under other formats (blitz: 2006 to 2010; rapid: 1988, 2001 and 2003).
              They are not part of this list.
            </p>
          </div>
        </main>
      </div>
    </>
  );
}
