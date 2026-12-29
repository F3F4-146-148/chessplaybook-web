/**
 * THE FIVE DAYS OF THE WORLD RAPID AND BLITZ 2026 (growth W3, owner 2026-12-14): one page per day, published before the
 * event with that day's real content (its rounds, its start times, what it decides, what we will watch), indexed
 * ahead, and turned into the day's report at the SAME address on the evening of that day (as game 11's quick report
 * became its recap, 2026-12-07). The address never changes, so whatever it earns before the day it keeps.
 *
 * Every time is from FIDE's schedule page (worldrapidandblitz.fide.com/schedule, read 2026-12-14). The page states no
 * time zone; the times are Istanbul's (UTC+3 all year), which the regulations confirm for round 1 (14:00, 11:00 UTC).
 * Round counts and formats from the facts sheet (docs/Features Development/champion-content/research/world-rapid-blitz.md).
 *
 * House style: no em dashes, semicolons or colon breaks in the prose. Opinions are said as ours.
 */

export type DaySlug = 'rapid-day-1' | 'rapid-day-2' | 'rapid-day-3' | 'blitz-day-1' | 'blitz-day-2';

/** One line of the day's programme: Istanbul time, then what the open and women's sections play. */
export interface ScheduleRow {
  local: string;
  open?: string;
  women?: string;
  /** For a row that belongs to neither section (a ceremony). */
  both?: string;
}

export interface EventDay {
  slug: DaySlug;
  /** ISO date, Istanbul. */
  date: string;
  /** "Saturday 26 December". */
  dateLabel: string;
  event: 'rapid' | 'blitz';
  /** "Rapid, day 1 of 3". */
  label: string;
  /** The page's H1 while it is a preview. */
  heading: string;
  /** One line under the heading. */
  standfirst: string;
  /** "Rounds 1-5 (open), 1-4 (women)". */
  roundsLabel: string;
  /** The first round's start, Istanbul and UTC, for the hub's day list. */
  firstRound: { local: string; utc: string };
  schedule: ScheduleRow[];
  /** The preview's sections, in order. */
  sections: { title: string; paragraphs: string[] }[];
  /** True on the two days a title is decided (28 and 30 December). */
  titleDay: boolean;
  /** Set in the day's own deploy, taken out with its report: the page follows the rounds (DayLive), under this heading. */
  live?: { heading: string; standfirst: string };
}

/** Istanbul is UTC+3 all year: "14:00" becomes "11:00". */
export function utcOf(local: string): string {
  const [h, m] = local.split(':').map(Number);
  return `${String((h + 21) % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const EVENT_DAYS: EventDay[] = [
  {
    slug: 'rapid-day-1',
    date: '2026-12-26',
    dateLabel: 'Saturday 26 December',
    event: 'rapid',
    label: 'Rapid, day 1 of 3',
    heading: 'World Rapid 2026, Day 1: Five Rounds to Start',
    standfirst: 'The opening ceremony, then the longest day of the rapid, five rounds for the open section and four for the women',
    roundsLabel: 'Rounds 1-5 (open), 1-4 (women)',
    firstRound: { local: '14:00', utc: '11:00' },
    schedule: [
      { local: '13:00', both: 'Opening ceremony' },
      { local: '14:00', open: 'Round 1', women: 'Round 1' },
      { local: '15:20', open: 'Round 2', women: 'Round 2' },
      { local: '16:40', open: 'Round 3', women: 'Round 3' },
      { local: '18:00', open: 'Round 4', women: 'Round 4' },
      { local: '19:20', open: 'Round 5' },
    ],
    sections: [
      {
        title: 'The day',
        paragraphs: [
          'The FIDE World Rapid Championship starts in Istanbul on Saturday 26 December, after an opening ceremony at 13:00. Each player has 15 minutes for the game plus 10 seconds a move.',
          'The open section plays five of its 13 rounds today, from 14:00 to the last round at 19:20. The women play four of their 11. No other day of the rapid has as many rounds.',
        ],
      },
      {
        title: 'What we will watch',
        paragraphs: [
          'Magnus Carlsen defends the title he won in Doha last year with 10½ out of 13. He is the top seed, rated 2792 in rapid, and nobody else in the field is above 2800.',
          'With more than 200 players in the open section, the first rounds pair the top seeds with players rated well below them. A draw in those games costs a lot over 13 rounds, so a quiet start for a favourite is news in itself.',
          'In the women\'s section, Aleksandra Goryachkina defends the title, and Tan Zhongyi is the top seed.',
        ],
      },
    ],
    titleDay: false,
  },
  {
    slug: 'rapid-day-2',
    date: '2026-12-27',
    dateLabel: 'Sunday 27 December',
    event: 'rapid',
    label: 'Rapid, day 2 of 3',
    heading: 'World Rapid 2026, Day 2: The Middle of the Race',
    standfirst: 'Four more rounds in each section, and by the evening the leaders know what they need on the last day',
    roundsLabel: 'Rounds 6-9 (open), 5-8 (women)',
    firstRound: { local: '14:00', utc: '11:00' },
    schedule: [
      { local: '14:00', open: 'Round 6', women: 'Round 5' },
      { local: '15:20', open: 'Round 7', women: 'Round 6' },
      { local: '16:40', open: 'Round 8', women: 'Round 7' },
      { local: '18:00', open: 'Round 9', women: 'Round 8' },
    ],
    sections: [
      {
        title: 'The day',
        paragraphs: [
          'The second day of the World Rapid has four rounds in each section, from 14:00 to 18:00 in Istanbul. The open section plays rounds 6 to 9 and the women rounds 5 to 8.',
          'After today the open section has four rounds left and the women three, all on Monday.',
        ],
      },
      {
        title: 'What we will watch',
        paragraphs: [
          'In a Swiss, the leaders start to meet each other in the middle rounds. This is the day the top boards are played between the favourites.',
          'Last year in Doha, Vladislav Artemiev finished second on tiebreak and Arjun Erigaisi third. Both are in the field again, with Ian Nepomniachtchi, Praggnanandhaa, Nodirbek Abdusattorov and Fabiano Caruana among the seeds behind Carlsen.',
        ],
      },
    ],
    titleDay: false,
  },
  {
    slug: 'rapid-day-3',
    date: '2026-12-28',
    dateLabel: 'Monday 28 December',
    event: 'rapid',
    label: 'Rapid, day 3 of 3',
    heading: 'World Rapid 2026, Day 3: Both Rapid Titles Are Decided',
    standfirst: 'The last rounds in both sections, and a playoff in the evening if first place is shared',
    roundsLabel: 'Rounds 10-13 (open), 9-11 (women), playoffs if needed',
    firstRound: { local: '14:00', utc: '11:00' },
    schedule: [
      { local: '14:00', open: 'Round 10', women: 'Round 9' },
      { local: '15:20', open: 'Round 11', women: 'Round 10' },
      { local: '16:40', open: 'Round 12', women: 'Round 11' },
      { local: '18:00', open: 'Round 13' },
      { local: '18:10', women: 'Playoff, if needed' },
      { local: '19:30', open: 'Playoff, if needed' },
    ],
    sections: [
      {
        title: 'The day',
        paragraphs: [
          'Both World Rapid titles are decided on Monday 28 December. The open section plays its last four rounds, ending with round 13 at 18:00. The women play their last three, ending with round 11 at 16:40.',
          'If two or more players share first place, the title goes to a playoff, which starts with two blitz games at 3 minutes plus 2 seconds. The women\'s playoff would start at 18:10 and the open playoff at 19:30. The other places are decided on tiebreak.',
        ],
      },
      {
        title: 'What we will watch',
        paragraphs: [
          'Last year the women\'s title went to a playoff, which Aleksandra Goryachkina won against Zhu Jiner. Both are entered again.',
          'Carlsen has won the rapid title six times, but others have taken it five times since his first in 2014. To us the rapid is the more open of his two titles this week.',
        ],
      },
    ],
    titleDay: true,
  },
  {
    slug: 'blitz-day-1',
    date: '2026-12-29',
    dateLabel: 'Tuesday 29 December',
    event: 'blitz',
    label: 'Blitz, day 1 of 2',
    heading: 'World Blitz 2026, Day 1: Thirteen Rounds in Six Hours',
    standfirst: 'The blitz starts with a round every half hour, 13 for the open section and 10 for the women',
    roundsLabel: 'Rounds 1-13 (open), 1-10 (women)',
    firstRound: { local: '14:00', utc: '11:00' },
    schedule: [
      { local: '14:00', open: 'Round 1', women: 'Round 1' },
      { local: '14:30', open: 'Round 2', women: 'Round 2' },
      { local: '15:00', open: 'Round 3', women: 'Round 3' },
      { local: '15:30', open: 'Round 4', women: 'Round 4' },
      { local: '16:00', open: 'Round 5', women: 'Round 5' },
      { local: '16:30', open: 'Round 6', women: 'Round 6' },
      { local: '17:00', open: 'Round 7', women: 'Round 7' },
      { local: '17:30', open: 'Round 8', women: 'Round 8' },
      { local: '18:00', open: 'Round 9', women: 'Round 9' },
      { local: '18:30', open: 'Round 10', women: 'Round 10' },
      { local: '19:00', open: 'Round 11' },
      { local: '19:30', open: 'Round 12' },
      { local: '20:00', open: 'Round 13' },
    ],
    sections: [
      {
        title: 'The day',
        paragraphs: [
          'The World Blitz Championship starts on Tuesday 29 December at 3 minutes per player plus 2 seconds a move. A new round starts every half hour from 14:00.',
          'The open section plays 13 of its 19 Swiss rounds today, the last at 20:00. The women play 10 of their 15. The Swiss only decides who goes through: the top four in each section meet in a knockout on Wednesday.',
        ],
      },
      {
        title: 'What we will watch',
        paragraphs: [
          'Carlsen has won the blitz title eight times, and in 2024 he shared it with Ian Nepomniachtchi. He is rated 2867 in blitz, 79 points above anyone else in the field. In our view he is a clearer favourite here than in the rapid.',
          'Erigaisi, Abdusattorov and Daniil Dubov are the next seeds. In the women\'s section, Bibisara Assaubayeva has won the title three times and defends it, and Goryachkina is the top seed.',
        ],
      },
    ],
    titleDay: false,
  },
  {
    slug: 'blitz-day-2',
    live: {
      heading: 'World Blitz 2026, Day 2: Live, the Last Rounds and the Knockout',
      standfirst: 'The leaders, the results and both finals, updated through the day',
    },
    date: '2026-12-30',
    dateLabel: 'Wednesday 30 December',
    event: 'blitz',
    label: 'Blitz, day 2 of 2',
    heading: 'World Blitz 2026, Day 2: The Knockout and Both Blitz Titles',
    standfirst: 'The last Swiss rounds, then semifinals and finals of four games each in both sections',
    roundsLabel: 'Rounds 14-19 (open), 11-15 (women), semifinals, finals',
    firstRound: { local: '14:00', utc: '11:00' },
    schedule: [
      { local: '14:00', open: 'Round 14', women: 'Round 11' },
      { local: '14:30', open: 'Round 15', women: 'Round 12' },
      { local: '15:00', open: 'Round 16', women: 'Round 13' },
      { local: '15:30', open: 'Round 17', women: 'Round 14' },
      { local: '16:00', open: 'Round 18', women: 'Round 15' },
      { local: '16:30', open: 'Round 19' },
      { local: '17:15', women: 'Semifinals' },
      { local: '17:30', open: 'Semifinals' },
      { local: '19:00', women: 'Final' },
      { local: '19:15', open: 'Final' },
      { local: '21:00', both: 'Closing ceremony' },
    ],
    sections: [
      {
        title: 'The day',
        paragraphs: [
          'Both World Blitz titles are decided on Wednesday 30 December. The Swiss ends first, with round 19 of the open section at 16:30 and round 15 of the women at 16:00.',
          'The top four in each section then play a knockout. Each match is four games, with a sudden-death game if it is level. The women\'s semifinals start at 17:15 and the open semifinals at 17:30. The finals follow at 19:00 for the women and 19:15 for the open section, and the closing ceremony is at 21:00.',
        ],
      },
      {
        title: 'What we will watch',
        paragraphs: [
          'Last year Carlsen beat Nodirbek Abdusattorov 2½-1½ in the open final, and Assaubayeva beat Anna Muzychuk in the women\'s final. Both finalists of last year are in the field again in each section.',
          'A four-game match at 3 minutes leaves little room to recover from one bad game, so the semifinals are where a favourite is most at risk.',
        ],
      },
    ],
    titleDay: true,
  },
];

export const HUB_PATH = '/world-rapid-blitz-championship';
export const PREVIEW_PATH = '/news/world-rapid-blitz-2026-preview';

export function dayPath(slug: DaySlug): string {
  return `/news/world-rapid-blitz-2026/${slug}`;
}

export function dayBySlug(slug: string | undefined): EventDay | undefined {
  return EVENT_DAYS.find((d) => d.slug === slug);
}
