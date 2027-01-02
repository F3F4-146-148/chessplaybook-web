/**
 * ONE FILE PER EVENT, ONE PAGE THAT DRAWS IT (growth W12, 2026-12-31): /events/<slug>. A new event is a new file in data/ and
 * its line in events.ts; the page, the live boards and the script that writes the leaders into the served page read it.
 * No imports from the app, so scripts/events can read these files too.
 */
export interface EventQuestion { question: string; answer: string }

export interface EventSection {
  /** The relay's section key (backend relayEvents.ts). */
  key: string;
  group: 'rapid' | 'blitz' | 'classical';
  /** As a sentence names it: "Rapid, open". */
  name: string;
}

export interface EventDay {
  /** "Thursday 7 January". */
  label: string;
  /** "Rapid, rounds 1 to 5". */
  what: string;
  /** The first round's start and about when play ends, ISO with Z. */
  start: string;
  end: string;
  /** Anything to know about the day, in a sentence. */
  note?: string;
}

export interface EventPlayer { name: string; country: string; rapid?: number; blitz?: number; note?: string }
export interface EventField { title: string; players: EventPlayer[] }
export interface StoryPhoto { src: string; width: number; height: number; alt: string; credit: string; licence: string; licenceUrl: string; source: string }
export interface StoryPart { title: string; text: string[]; photo?: StoryPhoto }
export interface PastYear { year: number; winners: string[] }

export interface ChessEvent {
  slug: string;
  relay: string;
  /** The edition before, whose games stand on the page until play begins, marked with their year (owner, 2027-01-02: a page without
      boards does not feel like a chess site). */
  lastYear?: { relay: string; year: number; name: string };
  name: string;
  /** Above the title: "Kolkata, 7 to 10 January 2027". */
  eyebrow: string;
  place: { city: string; timeZone: string; venue: string; country: string; countryCode: string };
  organiser: { name: string; url: string };
  /** The question people ask at each stage is the title; its answer follows at once. `after` is written by hand once every
      title is decided: Lichess adds playoff points to its table, so the table never names a winner. */
  before: { question: string; answer: string[] };
  during: { question: string; answer: string[] };
  after: { question: string; answer: string[] } | null;
  sections: EventSection[];
  days: EventDay[];
  format: string[];
  /** "Who is playing in <name>?", answered in sentences above the lists. */
  playing: string[];
  /** The preview: who to watch and why, a photo beside each part (owner, 2027-01-02). Shown until the event is over; its photos are
      credited here and on /credits. */
  story?: StoryPart[];
  fields: EventField[];
  fieldsNote: string;
  past: { columns: string[]; years: PastYear[]; note: string } | null;
  questions: EventQuestion[];
  /** A World Champion who plays here: his Champion Challenge is offered (`champion` is its address). */
  challenge?: { champion: string; name: string; short: string };
  /** Our next event: a reason to come back. */
  next: { to: string; label: string; text: string };
  photo: { src: string; width: number; height: number; alt: string; credit: string } | null;
  sources: { text: string; label: string; href: string }[];
}
