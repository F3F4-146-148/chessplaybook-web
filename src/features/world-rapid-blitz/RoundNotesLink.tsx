/** While a round is late: a link to our own lines on the round before it, once there are any (owner, 2026-12-27). */
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { NOTES_URL, notesPage, type LiveNote } from './dayRounds';
import { usePolled, type RelayRound, type RelaySection } from './relay';

export function RoundNotesLink({ section, round }: { section: RelaySection; round: RelayRound }) {
  const { data } = usePolled<{ notes: LiveNote[] }>(NOTES_URL, 60_000);
  const to = data && notesPage(section, round, data.notes);
  if (!to) return null;
  return (
    <Link to={to} className="mt-1 inline-flex min-h-10 items-center gap-0.5 font-semibold text-link hover:underline">
      Read about {round.name.toLowerCase()}<ChevronRight className="h-4 w-4" aria-hidden />
    </Link>
  );
}
