/**
 * #761 E2: the client for a move's card (backend/src/routes/gameReviewMoves.ts). On failure, why: `http_<status>`,
 * `network` (no answer, the request may never have left), `bad_body`, or `aborted` (the reader stepped on).
 * The card says the explanation could not be loaded only after a second try fails (owner, 2026-12-14).
 */
export type CardClass = 'good' | 'inaccuracy' | 'mistake';
export type CardStage = 'opening' | 'middlegame' | 'endgame';
export interface CardReason { key: string; text: string; marks: string[] }
export interface MoveCardData {
  stage: CardStage;
  played: CardReason[] | null;
  allowed: { kind: string; text: string } | null;
  better: { move: string; reasons: CardReason[] } | null;
}

export async function fetchMoveCard(
  body: { moves: string[]; cls: CardClass; best?: string; pv?: string[]; mateForOpponent?: boolean; mateLine?: string[] },
  signal?: AbortSignal,
): Promise<{ card: MoveCardData } | { error: string }> {
  try {
    const { default: env } = await import('@/config/env');
    const res = await fetch(`${env.apiBaseUrl}/api/game-review/move`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
    if (res.status !== 200) return { error: `http_${res.status}` };
    const json = await res.json() as { data?: MoveCardData };
    return json.data ? { card: json.data } : { error: 'bad_body' };
  } catch (err) {
    return { error: signal?.aborted ? 'aborted' : err instanceof SyntaxError ? 'bad_body' : 'network' };
  }
}
