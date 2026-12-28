import { describe, expect, it } from 'vitest';
import { staleKeys } from '../../deploy/stale-root-keys.mjs';

/** The website release removes from S3 what a build no longer has, and nothing else (2026-12-28). */
describe('staleKeys', () => {
  it('removes an old page and an old file', () => {
    expect(staleKeys(['index.html', 'news/old', 'old.txt'], ['index.html'])).toEqual(['news/old', 'old.txt']);
  });
  it('never removes the recordings, the assets, the logs or the pictures', () => {
    expect(staleKeys(['audio/master-v4/a.mp3', 'assets/index-a.js', 'AWSLogs/x.gz', 'stockfish/e.wasm', 'fonts/f.woff2', 'icon.png'], [])).toEqual([]);
  });
  it('keeps every page and file of the build', () => {
    expect(staleKeys(['puzzles', '.well-known/assetlinks.json'], ['puzzles', '.well-known/assetlinks.json'])).toEqual([]);
  });
});
