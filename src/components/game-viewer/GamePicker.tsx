/**
 * The Game card's headline as a list of every game of the event (owner, 2026-12-02: "the user should be able to
 * select any game of the event and they should be taken to that live game page").
 *
 * The headline stays where it is and reads as it did ("Game 7"); a chevron beside it says it opens. The list is a
 * Radix dropdown, portalled, so the card does not grow and nothing clips it (the theme picker's 2026-08-10 lesson:
 * a popover inside a card that clips is drawn and cannot be pressed). A long event (a Candidates has 56 games)
 * scrolls inside the list. Each game is a link, so it opens in a new tab with a middle click as any link does.
 */

import { Link } from 'react-router-dom';
import { Check, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface GamePickerOption {
  /** Unique within the list; the current game's key is `GamePickerConfig.current`. */
  key: string;
  label: string;
  /** A short line on the right: the result, "Live", or the date of a game not played yet. */
  detail?: string;
  to: string;
  /** Router state carried to the game's page (where its "Back" leads). */
  state?: unknown;
  /** Replace the history entry: a game opened over its hub changes in place (one page per collection, 2026-12-10). */
  replace?: boolean;
  /** A heading the option sits under (a round's name); consecutive options with one group share it. */
  group?: string;
}

export interface GamePickerConfig {
  options: GamePickerOption[];
  current: string;
  /** Called when another game is chosen (the page's analytics). */
  onPick?: (option: GamePickerOption) => void;
}

export function GamePicker({ headline, picker }: { headline: string; picker: GamePickerConfig }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        className="card-row w-full min-w-0 gap-[0.3em] rounded-[0.3em] text-left font-semibold text-foreground hover:text-link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`${headline}, choose another game`}
        data-game-picker
      >
        <span className="truncate">{headline}</span>
        <ChevronDown className="shrink-0 text-muted-foreground" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-[min(60vh,28rem)] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto">
        {picker.options.map((option, index) => {
          const heading = option.group && option.group !== picker.options[index - 1]?.group ? option.group : null;
          const isCurrent = option.key === picker.current;
          return (
            <div key={option.key}>
              {heading && <DropdownMenuLabel className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{heading}</DropdownMenuLabel>}
              <DropdownMenuItem asChild>
                <Link
                  to={option.to}
                  state={option.state}
                  replace={option.replace}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => { if (!isCurrent) picker.onPick?.(option); }}
                  className="flex w-full cursor-pointer items-center gap-2"
                >
                  <Check className={`h-4 w-4 shrink-0 ${isCurrent ? 'text-link' : 'invisible'}`} aria-hidden />
                  <span className={`min-w-0 flex-1 truncate ${isCurrent ? 'font-semibold text-foreground' : ''}`}>{option.label}</span>
                  {option.detail && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{option.detail}</span>}
                </Link>
              </DropdownMenuItem>
            </div>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
