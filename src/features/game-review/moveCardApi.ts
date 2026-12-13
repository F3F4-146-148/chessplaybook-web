/**
 * #761 E2: the client for a move's card (backend/src/routes/gameReviewMoves.ts). Null when the server cannot be
 * reached or refuses: the card then says the explanation could not be loaded.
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
): Promise<MoveCardData | null> {
  try {
    const { default: env } = await import('@/config/env');
    const res = await fetch(`${env.apiBaseUrl}/api/game-review/move`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
    if (res.status !== 200) return null;
    const json = await res.json() as { data?: MoveCardData };
    return json.data ?? null;
  } catch {
    return null;
  }
}
