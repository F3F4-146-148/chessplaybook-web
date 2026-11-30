import { describe, expect, it } from 'vitest';
import { isChunkLoadError } from './ErrorBoundary';

// 2026-11-30: an iPhone lost three code downloads to a dropped connection. Safari's wording was not recognised, so it
// showed the generic error screen and the automatic recovery never ran. Each browser's own message, as it throws it.
describe('a failed code download is recognised in every browser', () => {
  it.each([
    ['Chrome', 'TypeError', 'Failed to fetch dynamically imported module: https://www.chessplaybook.com/assets/recaps-BQC-xmLI.js'],
    ['Safari', 'TypeError', 'Importing a module script failed.'],
    ['Firefox', 'TypeError', 'error loading dynamically imported module: https://www.chessplaybook.com/assets/san-Bpbq-o-Q.js'],
    ['Vite CSS preload', 'Error', 'Unable to preload CSS for /assets/ChessBoard-Cqc5PY-q.css'],
    ['webpack-style', 'ChunkLoadError', 'Loading chunk 12 failed.'],
  ])('%s', (_browser, name, message) => {
    expect(isChunkLoadError({ name, message })).toBe(true);
  });

  it('an ordinary render error is not a download error', () => {
    expect(isChunkLoadError({ name: 'TypeError', message: "Cannot read properties of undefined (reading 'moves')" })).toBe(false);
  });
});
