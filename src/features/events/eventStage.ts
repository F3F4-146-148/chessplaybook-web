import type { ChessEvent, EventDay } from './eventTypes';

export type Stage = 'before' | 'during' | 'after';

/** The day's page asks who is leading from the evening before, so the release of that morning already serves it. */
const OPENS_MS = 12 * 3_600_000;

export function stageOf(event: ChessEvent, now: number): Stage {
  if (event.after) return 'after';
  return now >= Date.parse(event.days[0].start) - OPENS_MS ? 'during' : 'before';
}

const time = (iso: string, timeZone: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso));

/** "14:00" in the event's own city, and in UTC. */
export const localTime = (event: ChessEvent, iso: string) => time(iso, event.place.timeZone);
export const utcTime = (iso: string) => time(iso, 'UTC');

/** "Thu 7 Jan, 10:30" where the visitor is. */
export function yourTime(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')}, ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
}

const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

/** Google Calendar's "add event" link for one day of play: one tap on a phone. */
export function calendarUrl(event: ChessEvent, day: EventDay): string {
  const url = `https://www.chessplaybook.com/events/${event.slug}`;
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE',
    text: `${event.name}: ${day.what}`,
    dates: `${stamp(day.start)}/${stamp(day.end)}`,
    details: `Watch every game live: ${url}`,
    location: `${event.place.venue}, ${event.place.city}`,
  }).toString()}`;
}
