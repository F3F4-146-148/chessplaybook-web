import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import FischerChampionPage from './FischerChampionPage';

/*
  #654 B0: Fischer's page must render the same HTML after it moved onto the shared champion page. SNAPSHOT_OUT
  writes the render to a file; SNAPSHOT_IN compares with one. Without either the test only renders the page.
*/
describe("Fischer's champion page", () => {
  it('renders', () => {
    const html = renderToStaticMarkup(
      <HelmetProvider><MemoryRouter initialEntries={['/champions/fischer']}><FischerChampionPage /></MemoryRouter></HelmetProvider>,
    );
    expect(html).toContain('Bobby <span>Fischer</span>');
    if (process.env.SNAPSHOT_OUT) writeFileSync(process.env.SNAPSHOT_OUT, html);
    if (process.env.SNAPSHOT_IN && existsSync(process.env.SNAPSHOT_IN)) expect(html).toBe(readFileSync(process.env.SNAPSHOT_IN, 'utf8'));
  });
});
