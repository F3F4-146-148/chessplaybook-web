/**
 * THE WORLD RAPID AND WORLD BLITZ CHAMPIONS (growth W3 A2, 2026-12-12), for /champions/rapid and /champions/blitz.
 * Every winner from the facts sheet docs/Features Development/champion-content/research/world-rapid-blitz.md, each
 * confirmed by two sources (Wikipedia and chess.com; FIDE and ChessBase for 2025). Add the new champions after each
 * edition with `node scripts/champions/speed-result.mjs`, which also writes the page descriptions and the sitemap date.
 */

export type Speed = 'rapid' | 'blitz';
export type Section = 'open' | 'women';

export interface SpeedEdition {
  year: number;
  /** Host city and country; absent when the championship was not held. */
  host?: string;
  /** One name, or two when the title was shared (blitz 2024). Empty when not held, or not decided yet. */
  champions: string[];
  note?: string;
  /** The day the title is decided, kept after it: an edition with this and no champion is still being played. */
  decidedOn?: string;
}

const NOT_HELD = (year: number, note: string): SpeedEdition => ({ year, champions: [], note });

/** Open section, oldest first. */
export const SPEED_CHAMPIONS: Record<Speed, Record<Section, SpeedEdition[]>> = {
  rapid: {
    open: [
      { year: 2012, host: 'Astana, Kazakhstan', champions: ['Sergey Karjakin'] },
      { year: 2013, host: 'Khanty-Mansiysk, Russia', champions: ['Shakhriyar Mamedyarov'] },
      { year: 2014, host: 'Dubai, UAE', champions: ['Magnus Carlsen'] },
      { year: 2015, host: 'Berlin, Germany', champions: ['Magnus Carlsen'] },
      { year: 2016, host: 'Doha, Qatar', champions: ['Vassily Ivanchuk'] },
      { year: 2017, host: 'Riyadh, Saudi Arabia', champions: ['Viswanathan Anand'] },
      { year: 2018, host: 'St Petersburg, Russia', champions: ['Daniil Dubov'] },
      { year: 2019, host: 'Moscow, Russia', champions: ['Magnus Carlsen'] },
      NOT_HELD(2020, 'Not held (COVID-19)'),
      { year: 2021, host: 'Warsaw, Poland', champions: ['Nodirbek Abdusattorov'] },
      { year: 2022, host: 'Almaty, Kazakhstan', champions: ['Magnus Carlsen'] },
      { year: 2023, host: 'Samarkand, Uzbekistan', champions: ['Magnus Carlsen'] },
      { year: 2024, host: 'New York, USA', champions: ['Volodar Murzin'] },
      { year: 2025, host: 'Doha, Qatar', champions: ['Magnus Carlsen'] },
      { year: 2026, host: 'Istanbul, Turkey', champions: ['Pranav V'], decidedOn: '28 December' },
    ],
    women: [
      { year: 2012, host: 'Batumi, Georgia', champions: ['Antoaneta Stefanova'] },
      NOT_HELD(2013, 'Not held'),
      { year: 2014, host: 'Khanty-Mansiysk, Russia', champions: ['Kateryna Lagno'] },
      NOT_HELD(2015, 'Not held'),
      { year: 2016, host: 'Doha, Qatar', champions: ['Anna Muzychuk'] },
      { year: 2017, host: 'Riyadh, Saudi Arabia', champions: ['Ju Wenjun'] },
      { year: 2018, host: 'St Petersburg, Russia', champions: ['Ju Wenjun'] },
      { year: 2019, host: 'Moscow, Russia', champions: ['Koneru Humpy'] },
      NOT_HELD(2020, 'Not held (COVID-19)'),
      { year: 2021, host: 'Warsaw, Poland', champions: ['Alexandra Kosteniuk'] },
      { year: 2022, host: 'Almaty, Kazakhstan', champions: ['Tan Zhongyi'] },
      { year: 2023, host: 'Samarkand, Uzbekistan', champions: ['Anastasia Bodnaruk'] },
      { year: 2024, host: 'New York, USA', champions: ['Koneru Humpy'] },
      { year: 2025, host: 'Doha, Qatar', champions: ['Aleksandra Goryachkina'] },
      { year: 2026, host: 'Istanbul, Turkey', champions: ['Lei Tingjie'], decidedOn: '28 December' },
    ],
  },
  blitz: {
    open: [
      { year: 2012, host: 'Astana, Kazakhstan', champions: ['Alexander Grischuk'] },
      { year: 2013, host: 'Khanty-Mansiysk, Russia', champions: ['Le Quang Liem'] },
      { year: 2014, host: 'Dubai, UAE', champions: ['Magnus Carlsen'] },
      { year: 2015, host: 'Berlin, Germany', champions: ['Alexander Grischuk'] },
      { year: 2016, host: 'Doha, Qatar', champions: ['Sergey Karjakin'] },
      { year: 2017, host: 'Riyadh, Saudi Arabia', champions: ['Magnus Carlsen'] },
      { year: 2018, host: 'St Petersburg, Russia', champions: ['Magnus Carlsen'] },
      { year: 2019, host: 'Moscow, Russia', champions: ['Magnus Carlsen'] },
      NOT_HELD(2020, 'Not held (COVID-19)'),
      { year: 2021, host: 'Warsaw, Poland', champions: ['Maxime Vachier-Lagrave'] },
      { year: 2022, host: 'Almaty, Kazakhstan', champions: ['Magnus Carlsen'] },
      { year: 2023, host: 'Samarkand, Uzbekistan', champions: ['Magnus Carlsen'] },
      { year: 2024, host: 'New York, USA', champions: ['Magnus Carlsen', 'Ian Nepomniachtchi'], note: 'Shared' },
      { year: 2025, host: 'Doha, Qatar', champions: ['Magnus Carlsen'] },
      { year: 2026, host: 'Istanbul, Turkey', champions: ['Magnus Carlsen'], decidedOn: '30 December' },
    ],
    women: [
      { year: 2012, host: 'Batumi, Georgia', champions: ['Valentina Gunina'] },
      NOT_HELD(2013, 'Not held'),
      { year: 2014, host: 'Khanty-Mansiysk, Russia', champions: ['Anna Muzychuk'] },
      NOT_HELD(2015, 'Not held'),
      { year: 2016, host: 'Doha, Qatar', champions: ['Anna Muzychuk'] },
      { year: 2017, host: 'Riyadh, Saudi Arabia', champions: ['Nana Dzagnidze'] },
      { year: 2018, host: 'St Petersburg, Russia', champions: ['Kateryna Lagno'] },
      { year: 2019, host: 'Moscow, Russia', champions: ['Kateryna Lagno'] },
      NOT_HELD(2020, 'Not held (COVID-19)'),
      { year: 2021, host: 'Warsaw, Poland', champions: ['Bibisara Assaubayeva'] },
      { year: 2022, host: 'Almaty, Kazakhstan', champions: ['Bibisara Assaubayeva'] },
      { year: 2023, host: 'Samarkand, Uzbekistan', champions: ['Valentina Gunina'] },
      { year: 2024, host: 'New York, USA', champions: ['Ju Wenjun'] },
      { year: 2025, host: 'Doha, Qatar', champions: ['Bibisara Assaubayeva'] },
      { year: 2026, host: 'Istanbul, Turkey', champions: ['Zhu Jiner'], decidedOn: '30 December' },
    ],
  },
};

/** Titles per player, most first, then the earliest title first. A shared title counts for both. */
export function titleCounts(editions: SpeedEdition[]): { name: string; count: number; years: number[] }[] {
  const by = new Map<string, number[]>();
  for (const e of editions) for (const n of e.champions) by.set(n, [...(by.get(n) ?? []), e.year]);
  return [...by.entries()]
    .map(([name, years]) => ({ name, count: years.length, years }))
    .sort((a, b) => b.count - a.count || a.years[0] - b.years[0]);
}

/** The edition being played: its day is known, its champion is not. */
export function pendingEdition(editions: SpeedEdition[]): SpeedEdition | undefined {
  return editions.find(e => e.decidedOn && e.champions.length === 0);
}

/** The latest edition with a champion. */
export function latestEdition(editions: SpeedEdition[]): SpeedEdition {
  return [...editions].reverse().find(e => e.champions.length > 0)!;
}

/** The champions of today: the latest edition decided in both sections. */
export function currentSpeedChampions(speed: Speed): { year: number; open: string; women: string } {
  const last = (section: Section, year?: number) =>
    [...SPEED_CHAMPIONS[speed][section]].reverse().find(e => e.champions.length > 0 && (year === undefined || e.year === year));
  const open = last('open')!, women = last('women')!;
  const year = Math.min(open.year, women.year);
  return { year, open: (last('open', year) ?? open).champions.join(' and '), women: (last('women', year) ?? women).champions.join(' and ') };
}

/**
 * An edition's two winners for a result box: "Pranav V of India, and Lei Tingjie of China in the women's section".
 * Null until both titles are decided, so a page can say so instead of naming nobody (#1306).
 */
export function editionWinners(speed: Speed, year: number): { line: string; names: string } | null {
  const of = (section: Section) => SPEED_CHAMPIONS[speed][section].find(e => e.year === year && e.champions.length > 0);
  const open = of('open'), women = of('women');
  if (!open || !women) return null;
  const who = (e: SpeedEdition) => e.champions.map(n => (COUNTRY[n] ? `${n} of ${COUNTRY[n]}` : n)).join(' and ');
  return { line: `${who(open)}, and ${who(women)} in the women's section`, names: [...open.champions, ...women.champions].join(' and ') };
}

/** For the sentences here. A new champion needs a line here (the test fails without it); players of 29 and 30 December 2026 added ahead. */
const COUNTRY: Record<string, string> = {
  'Pranav V': 'India', 'Lei Tingjie': 'China', 'Magnus Carlsen': 'Norway', 'Bibisara Assaubayeva': 'Kazakhstan',
  'Hans Niemann': 'the USA', 'Arjun Erigaisi': 'India', 'Praggnanandhaa Rameshbabu': 'India', 'Jeffery Xiong': 'the USA', 'Ediz Gurel': 'Turkey',
  'Baadur Jobava': 'Georgia', 'Song Yuxin': 'China', 'Bodhana Sivanandan': 'England', 'Lu Miaoyi': 'China', 'Koneru Humpy': 'India',
  'Vaishali Rameshbabu': 'India', 'Ju Wenjun': 'China', 'Tan Zhongyi': 'China', 'Zhu Jiner': 'China',
};

/**
 * The first sentence of the page (#1306, wording approved by the owner 2026-12-29): "Pranav V of India is the World Rapid
 * Champion, and Lei Tingjie of China is the women's champion. Both won their titles in Istanbul on 28 December 2026."
 */
export function championsSentence(speed: Speed, table: Record<Section, SpeedEdition[]> = SPEED_CHAMPIONS[speed]): string {
  const open = latestEdition(table.open);
  const women = latestEdition(table.women);
  const who = (e: SpeedEdition) => e.champions.map(n => (COUNTRY[n] ? `${n} of ${COUNTRY[n]}` : n)).join(' and ');
  const shared = (e: SpeedEdition) => e.champions.length > 1;
  const where = (e: SpeedEdition) => `in ${e.host?.split(',')[0]} ${e.decidedOn ? `on ${e.decidedOn} ${e.year}` : `in ${e.year}`}`;
  const title = `World ${speed === 'rapid' ? 'Rapid' : 'Blitz'} Champion`;
  const first = `${who(open)} ${shared(open) ? `are the ${title}s` : `is the ${title}`}, and ${who(women)} ${shared(women) ? "are the women's champions" : "is the women's champion"}.`;
  if (where(open) === where(women)) return `${first} ${shared(open) || shared(women) ? 'They' : 'Both'} won their titles ${where(open)}.`;
  return `${first} The open title was won ${where(open)}, the women's ${where(women)}.`;
}
