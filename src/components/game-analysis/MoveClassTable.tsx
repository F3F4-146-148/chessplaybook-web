/**
 * The moves table (#374, plan B3): one row per move class, White's count on the left,
 * Black's on the right (no bars since #761: the owner's mock, 2026-12-08).
 *
 * THE CLASS COLUMN IS ALIGNED (owner, on the mockup): the class cell holds a block of
 * fixed width, left-aligned in a centred cell, so every icon starts at the same x,
 * and the arrow that opens a row has its own fixed slot, empty where a row does not
 * open. In the first mockup each row was centred on its own width and the icons
 * zigzagged.
 *
 * ROWS THAT OPEN (idea 2, as approved in the mockup): a class with moves (Brilliant and
 * the errors) opens to both sides' moves of that class, in game order; each is a button
 * that goes to the move.
 */
import { Fragment, useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { MoveClassIcon } from './MoveClassIcon';
import type { ReportClass, ClassKey } from './reportView';


/* #761 (the owner's mock, 2026-12-08): the counts on either side of the class, centred under their column's name, no
   bars; a count of 0 in the muted text. */
function Count({ value }: { value: number }) {
  return (
    <div className={`text-center tabular-nums ${value ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>{value}</div>
  );
}

export function MoveClassTable({ classes, onMoveClick }: { classes: ReportClass[]; onMoveClick: (position: number) => void }) {
  const [open, setOpen] = useState<Set<ClassKey>>(new Set());
  const base = useId();
  const toggle = (k: ClassKey) => setOpen(prev => {
    const next = new Set(prev);
    if (next.has(k)) next.delete(k); else next.add(k);
    return next;
  });

  return (
    <table className="report-table mx-auto w-full border-collapse sm:w-[74%]" data-report-table>
      <caption className="sr-only">Moves by quality, White and Black</caption>
      <thead>
        <tr className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
          <th scope="col" className="w-[30%] pb-1.5 text-center font-medium">White</th>
          <th scope="col" className="pb-1.5 font-medium"><span className="sr-only">Moves</span></th>
          <th scope="col" className="w-[30%] pb-1.5 text-center font-medium">Black</th>
        </tr>
      </thead>
      <tbody>
        {classes.map((c, i) => {
          const isOpen = open.has(c.key);
          const movesId = `${base}-${c.key}`;
          const label = (
            <>
              <MoveClassIcon classKey={c.key} />
              <span className="flex-1 whitespace-nowrap text-left text-foreground">{c.name}</span>
              <span className="flex w-3 justify-center text-muted-foreground" aria-hidden>
                {c.openable && <ChevronDown className={`h-3 w-3 transition-transform motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`} />}
              </span>
            </>
          );
          return (
            <Fragment key={c.key}>
              {i === 4 && <tr aria-hidden><td colSpan={3} className="h-2.5" /></tr>}
              <tr
                className={c.openable ? 'cursor-pointer hover:bg-muted/60' : ''}
                onClick={c.openable ? () => toggle(c.key) : undefined}
                data-class-row={c.key}
              >
                <td className="h-7"><Count value={c.white} /></td>
                <th scope="row" className="h-7 font-normal">
                  {c.openable ? (
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={movesId}
                      onClick={e => { e.stopPropagation(); toggle(c.key); }}
                      className="mx-auto flex min-h-[24px] w-[150px] items-center gap-2 rounded-sm"
                      data-class-block
                    >
                      {label}
                    </button>
                  ) : (
                    <div className="mx-auto flex w-[150px] items-center gap-2" data-class-block>{label}</div>
                  )}
                </th>
                <td className="h-7"><Count value={c.black} /></td>
              </tr>
              {c.openable && (
                <tr id={movesId} hidden={!isOpen} data-class-moves={c.key}>
                  <td colSpan={3} className="pb-2 pt-0.5">
                    <div className="flex flex-wrap justify-center gap-1.5">
                      {c.moves.map(m => (
                        <button
                          key={m.position}
                          type="button"
                          onClick={() => onMoveClick(m.position)}
                          className="min-h-[24px] rounded-full border border-border-strong bg-muted px-2.5 font-mono text-xs text-foreground hover:bg-muted/70"
                          data-move-chip={m.position}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              )}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}
