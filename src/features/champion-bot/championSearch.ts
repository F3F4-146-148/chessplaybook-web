/**
 * The champion bot's engine search (#654, plan B1): the site's Stockfish 18 lite-single, set up exactly as
 * the candidates were made in training (scripts/champion-bot/label.py): 1 thread, 16 MB hash, a fresh hash
 * per move, a fixed node budget, MultiPV 12. Its own worker, so it never shares a hash with the analysis panel.
 */
import type { Candidate } from './chooser';

export const SEARCH_NODES = 300_000;
export const SEARCH_LINES = 12;
/** python-chess's mate_score in training: mate in n scores MATE - n, mated in n scores -MATE + n. */
const MATE = 100_000;

interface LineInfo {
  multipv: number;
  uci: string;
  cp: number;
}

/** Reads one UCI `info` line; null when it carries no score or no move. */
export function parseInfoLine(line: string): LineInfo | null {
  if (!line.startsWith('info ') || !line.includes(' pv ')) return null;
  const t = line.split(/\s+/);
  const at = (k: string) => t.indexOf(k);
  const iPv = at('pv');
  const iScore = at('score');
  if (iPv < 0 || iScore < 0 || !t[iPv + 1]) return null;
  const kind = t[iScore + 1];
  const value = Number(t[iScore + 2]);
  if (!Number.isFinite(value)) return null;
  let cp: number;
  if (kind === 'cp') cp = value;
  else if (kind === 'mate') cp = value > 0 ? MATE - value : -MATE - value;
  else return null;
  const iMulti = at('multipv');
  return { multipv: iMulti >= 0 ? Number(t[iMulti + 1]) : 1, uci: t[iPv + 1], cp };
}

/** The final candidates from a search's info lines: the last line per MultiPV index, best score first. */
export function candidatesFromLines(lines: string[]): Candidate[] {
  const last = new Map<number, LineInfo>();
  for (const line of lines) {
    const info = parseInfoLine(line);
    if (info) last.set(info.multipv, info);
  }
  return [...last.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([, i]) => ({ uci: i.uci, cp: i.cp }))
    .sort((a, b) => b.cp - a.cp);
}

const ENGINE_URL = '/stockfish/stockfish-18-lite-single.js';

export class ChampionSearch {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;
  private listener: ((line: string) => void) | null = null;

  private send(cmd: string): void {
    this.worker?.postMessage(cmd);
  }

  private waitFor(match: (line: string) => boolean, collect?: string[]): Promise<void> {
    return new Promise((resolve) => {
      this.listener = (line) => {
        collect?.push(line);
        if (match(line)) {
          this.listener = null;
          resolve();
        }
      };
    });
  }

  init(): Promise<void> {
    if (this.ready) return this.ready;
    this.worker = new Worker(ENGINE_URL);
    this.worker.onmessage = (e: MessageEvent) => {
      if (typeof e.data === 'string') this.listener?.(e.data);
    };
    this.ready = (async () => {
      const uciok = this.waitFor((l) => l === 'uciok');
      this.send('uci');
      await uciok;
      this.send('setoption name Threads value 1');
      this.send('setoption name Hash value 16');
      this.send(`setoption name MultiPV value ${SEARCH_LINES}`);
    })();
    return this.ready;
  }

  /**
   * Candidates for a position, best first. The position goes in as a FEN alone, as in training, so the
   * engine sees no game history (Maia gets the history; the chooser was trained on these two together).
   */
  async search(fen: string): Promise<Candidate[]> {
    await this.init();
    this.send('ucinewgame');
    const isready = this.waitFor((l) => l === 'readyok');
    this.send('isready');
    await isready;
    const lines: string[] = [];
    const done = this.waitFor((l) => l.startsWith('bestmove'), lines);
    this.send(`position fen ${fen}`);
    this.send(`go nodes ${SEARCH_NODES}`);
    await done;
    return candidatesFromLines(lines);
  }

  stop(): void {
    this.send('stop');
  }

  dispose(): void {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
    this.listener = null;
  }
}
