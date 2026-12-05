/**
 * The panel's head row (one-panel plan B1, the owner's mock): the opening, Learn | Train, and the
 * Guides book, which is in every state (owner, 2026-12-04). One row in columns; on a phone two (the dropdown and a
 * labelled Guides, then Learn | Train full width), because with the word "Guides" on one row a long name was cut
 * (measured on the mock). A first visit has no opening yet, so no Learn | Train.
 *
 * THE MAIN PAGE (owner, 2026-12-05: "a main page, there you can choose what to do... similar to a homepage of a site"):
 * the opening is a house and its name in one button, and it opens the main page (Continue, every opening, the
 * principles). It replaced the dropdown: a separate home button did not fit (the name had 5-38 px to spare at
 * 1100 px wide and less, measured), and the dropdown's arrow is the room the house takes.
 */
import { BookOpen, Home } from 'lucide-react';
import { SideDot, type OpeningOption } from './OpeningPicker';

export function TrainerHead({ options, value, onHome, mode, onMode, onGuides, stacked }: {
  options: ReadonlyArray<OpeningOption>;
  /** null on the main page: no opening is open, no mode switch. */
  value: string | null;
  /** To the main page. */
  onHome: () => void;
  mode: 'learn' | 'train';
  onMode: (mode: 'learn' | 'train') => void;
  /** Opens Guides (D2). Absent until it exists: the book is drawn, marked unavailable. */
  onGuides?: () => void;
  stacked: boolean;
}) {
  const guides = (
    <button
      type="button"
      onClick={onGuides}
      aria-disabled={!onGuides || undefined}
      className="openings-guides-btn"
      title="Guides"
      aria-label="Guides"
      data-trainer-guides
    >
      <BookOpen aria-hidden />
      {stacked && <span>Guides</span>}
    </button>
  );
  const segment = value === null ? null : (
    <div className="openings-mode" role="radiogroup" aria-label="Mode" data-trainer-mode>
      {(['learn', 'train'] as const).map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mode === m}
          data-on={mode === m || undefined}
          onClick={() => { if (mode !== m) onMode(m); }}
        >
          {m === 'learn' ? 'Learn' : 'Train'}
        </button>
      ))}
    </div>
  );
  const current = value ? options.find((o) => o.id === value) ?? null : null;
  const picker = (
    <button
      type="button"
      onClick={value === null ? undefined : onHome}
      aria-current={value === null ? 'page' : undefined}
      aria-label={current ? `${current.name}, for ${current.side === 'white' ? 'White' : 'Black'}. Back to the main page` : 'The main page'}
      title={value === null ? undefined : 'Back to the main page'}
      className="openings-picker openings-home"
      data-trainer-home
    >
      <Home aria-hidden className="openings-home-icon" />
      {current && <SideDot side={current.side} />}
      <span className="min-w-0 flex-1 truncate">{current?.name ?? 'Opening trainer'}</span>
    </button>
  );
  return (
    <div className="openings-panel-head" data-trainer-head data-stacked={stacked || undefined}>
      {stacked ? (
        <>
          <div className="openings-head-row">{picker}{guides}</div>
          {segment}
        </>
      ) : (
        <div className="openings-head-row">{picker}{segment}{guides}</div>
      )}
    </div>
  );
}
