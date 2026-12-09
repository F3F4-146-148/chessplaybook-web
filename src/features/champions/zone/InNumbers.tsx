import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { CareerYear, FischerOpening } from './content/fischer/numbers';

/*
  IN NUMBERS (#654, analysis v2 section 4, item 8): his classical results by year, and the openings he played most
  with each colour. The chart's colours are chart-local variables in championZone.css (validated with the dataviz
  skill's checker against both themes' card surfaces); text keeps the text roles.
*/

const half = (n: number) => `${Math.floor(n)}${n % 1 ? '½' : ''}`;
const score = (r: { w: number; d: number; l: number }) => (r.w + r.d / 2) / (r.w + r.d + r.l);

/* The chart's slots: every year from the first to the last before a gap of more than three empty years, then the
   later years after a break. An empty year inside a run is shown as an empty slot (he played no classical game). */
function slots(years: CareerYear[]): Array<CareerYear | { year: number; empty: true } | { gap: true }> {
  const by = new Map(years.map((y) => [y.year, y]));
  const out: Array<CareerYear | { year: number; empty: true } | { gap: true }> = [];
  const sorted = years.map((y) => y.year).sort((a, b) => a - b);
  for (let i = 0; i < sorted.length; i++) {
    const y = sorted[i];
    out.push(by.get(y)!);
    const next = sorted[i + 1];
    if (next === undefined) break;
    if (next - y > 4) out.push({ gap: true });
    else for (let e = y + 1; e < next; e++) out.push({ year: e, empty: true });
  }
  return out;
}

export function CareerChart({ years, champion }: { years: CareerYear[]; champion: string }) {
  const [active, setActive] = useState<number | null>(null);
  // The chart is drawn at its real width, so its text stays at its real size on a phone.
  const plot = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  useLayoutEffect(() => {
    const el = plot.current;
    if (!el) return;
    const read = () => setWidth(Math.max(280, Math.round(el.clientWidth)));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const cols = slots(years);
  const max = Math.max(...years.map((y) => y.w + y.d + y.l));
  const top = Math.ceil(max / 20) * 20;
  const W = width, H = width < 500 ? 200 : 260, padL = 34, padB = 26, padT = 8;
  const colW = (W - padL) / cols.length;
  const barW = Math.min(26, colW * 0.62);
  // Year labels: every other year, every fourth where the columns are narrow; always the last.
  const step = colW < 26 ? 4 : 2;
  const y = (n: number) => padT + (H - padT - padB) * (1 - n / top);
  const ticks = [0, top / 2, top];
  const shown = active !== null ? (cols[active] as CareerYear) : null;

  return (
    <figure className="cz-career">
      <figcaption className="cz-career-head">
        <span className="cz-career-title">Classical games by year</span>
        <span className="cz-career-legend" aria-hidden>
          <span><i className="cz-sw cz-won" />Won</span>
          <span><i className="cz-sw cz-drawn" />Drawn</span>
          <span><i className="cz-sw cz-lost" />Lost</span>
        </span>
      </figcaption>
      <div className="cz-career-plot" ref={plot}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${champion}'s classical games by year, won, drawn and lost. The table below gives the figures.`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={padL} x2={W} y1={y(t)} y2={y(t)} className="cz-career-grid" />
              <text x={padL - 6} y={y(t) + 4} className="cz-career-axis" textAnchor="end">{t}</text>
            </g>
          ))}
          {cols.map((c, i) => {
            const cx = padL + colW * i + colW / 2;
            if ('gap' in c) {
              return <text key={`gap${i}`} x={cx} y={H - padB + 17} className="cz-career-axis" textAnchor="middle">…</text>;
            }
            const beforeGap = step === 4 && cols[i + 1] !== undefined && 'gap' in cols[i + 1];
            const label = (c.year % step === 0 && !beforeGap) || i === cols.length - 1 ? String(c.year) : '';
            if ('empty' in c) {
              return <text key={c.year} x={cx} y={H - padB + 17} className="cz-career-axis cz-career-year" textAnchor="middle">{label ? `'${String(c.year).slice(2)}` : ''}</text>;
            }
            const parts: Array<[number, string]> = [[c.w, 'cz-won'], [c.d, 'cz-drawn'], [c.l, 'cz-lost']];
            let base = 0;
            const segs = parts.filter(([n]) => n > 0).map(([n, cls], k, arr) => {
              const y1 = y(base + n), y0 = y(base);
              base += n;
              const last = k === arr.length - 1;
              const h = Math.max(1, y0 - y1 - (last ? 0 : 2));
              return last
                ? <path key={cls} className={cls} d={`M${cx - barW / 2},${y1 + h} v${-(h - 4)} a4,4 0 0 1 4,-4 h${barW - 8} a4,4 0 0 1 4,4 v${h - 4} z`} />
                : <rect key={cls} className={cls} x={cx - barW / 2} y={y1 + 2} width={barW} height={h} />;
            });
            return (
              <g key={c.year} className="cz-career-col" data-active={active === i || undefined}>
                {segs}
                <text x={cx} y={H - padB + 17} className="cz-career-axis cz-career-year" textAnchor="middle">{label ? `'${String(c.year).slice(2)}` : ''}</text>
                <rect
                  x={padL + colW * i} y={padT} width={colW} height={H - padT} className="cz-career-hit"
                  onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} onClick={() => setActive(active === i ? null : i)}
                />
              </g>
            );
          })}
        </svg>
        {shown && (
          <div className="cz-career-tip" style={{ left: `${((padL + colW * active! + colW / 2) / W) * 100}%` }} role="status">
            <strong>{shown.year}</strong>
            <span>{shown.w} won, {shown.d} drawn, {shown.l} lost</span>
            <span>{half(shown.w + shown.d / 2)} of {shown.w + shown.d + shown.l}, {Math.round(score(shown) * 100)}%</span>
          </div>
        )}
      </div>
      <details className="cz-career-table">
        <summary>The figures as a table</summary>
        <table>
          <thead><tr><th scope="col">Year</th><th scope="col">Won</th><th scope="col">Drawn</th><th scope="col">Lost</th><th scope="col">Score</th></tr></thead>
          <tbody>
            {years.map((r) => (
              <tr key={r.year}><td>{r.year}</td><td>{r.w}</td><td>{r.d}</td><td>{r.l}</td><td>{Math.round(score(r) * 100)}%</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

export function OpeningsList({ openings, gamesList }: { openings: FischerOpening[]; gamesList: string }) {
  return (
    <div className="cz-openings">
      {(['white', 'black'] as const).map((side) => (
        <div key={side} className="cz-card cz-openings-col">
          <span className="cz-card-label">With {side === 'white' ? 'White' : 'Black'}</span>
          <ol>
            {openings.filter((o) => o.side === side).map((o) => {
              const n = o.w + o.d + o.l;
              const href = `${gamesList}?ecoFrom=${o.from}&ecoTo=${o.to}&ecoLabel=${encodeURIComponent(o.name)}&color=${side}&classical=1`;
              return (
                <li key={o.name}>
                  <div className="cz-opening-row">
                    <span className="cz-card-strong">{o.name}</span>
                    <span className="cz-card-muted">{n} games · {Math.round(score(o) * 100)}%</span>
                  </div>
                  <div className="cz-opening-links">
                    <Link to={href} className="cz-events-link">His games <ChevronRight className="h-4 w-4" aria-hidden /></Link>
                    {o.train && <Link to={`/openings?repertoire=${o.train}`} className="cz-events-link">Train this opening <ChevronRight className="h-4 w-4" aria-hidden /></Link>}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}
