import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/*
  The 19th champion's pages were written before the match ended, with placeholders for the score and the date
  (scripts/champion-release/fill-new-champion.mjs fills them). This fails while any is left, so a build or a push
  cannot ship "<<SCORE>>" to the site.
*/
const FILES = [
  'backend/database/config/world-champions.json',
  'scripts/generate-sitemap.cjs',
  'src/config/champion-content.json',
  'src/pages/ChampionsList.tsx',
];

describe('the new champion release', () => {
  it.each(FILES)('%s has no placeholder left', (rel) => {
    const text = readFileSync(join(process.cwd(), rel), 'utf8');
    expect(text.match(/<<[A-Z_]+>>/g) ?? []).toEqual([]);
  });
});
