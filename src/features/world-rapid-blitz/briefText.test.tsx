import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { act } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fill, notesHtml } from '../../../scripts/events/bake-live-page.mjs';
import { briefLine, updatedLine } from './briefText';
import { Baked } from './LiveBrief';
import { displayName } from './names';
import type { RelaySection, RelayStanding } from './relay';

const player = (name: string, score: number, rating = 2600, played = Math.ceil(score)) => ({ name, score, rating, played }) as RelayStanding;
const section = (key: string, finished: number, playing?: number): RelaySection => ({
  key, label: key, kind: 'swiss',
  rounds: Array.from({ length: 13 }, (_, i) => ({ n: i + 1, name: '', startsAt: 0, finished: i < finished, ongoing: i + 1 === playing, roundIds: [] })),
});

describe('who is leading, in a sentence', () => {
  it('names the leader and those behind', () => {
    expect(briefLine('blitz', section('blitz-open', 5), [player('Carlsen, Magnus', 5), player('Giri, Anish', 4.5, 2660), player('Pranav, V', 4.5)]))
      .toBe('World Blitz, open, after round 5. Magnus Carlsen leads with 5 points. Anish Giri and Pranav V have 4½ points.');
  });
  it('says that the Swiss is over, and nobody leads any more', () => {
    expect(briefLine('blitz', section('blitz-open', 13), [player('Carlsen, Magnus', 10), player('Giri, Anish', 9.5)]))
      .toBe('World Blitz, open: all 13 rounds of the Swiss are played, and the top four go on to the semifinals and the final. Magnus Carlsen finished with the most points, 10 points. Anish Giri had 9½ points.');
  });
  it('names the game of a knockout in the served lines', () => {
    const ko = { ...section('blitz-open-knockout', 0), rounds: [{ n: 1, name: 'Semifinals | Game 1' }] } as unknown as RelaySection;
    expect(notesHtml('blitz', [{ round: 'blitz-open-knockout-1', paragraphs: ['A won.'] }], 8, [ko])).toBe('<h3>Semifinals, game 1 (open)</h3><p>A won.</p>');
  });
  it('says when a round is being played, and counts a crowd', () => {
    const many = Array.from({ length: 8 }, (_, i) => player(`P${i}, Ann`, 1, 2700 - i, i ? 1 : 2));
    expect(briefLine('blitz', section('blitz-women', 1, 2), many))
      .toBe('World Blitz, women, round 2 is being played. 8 players lead with 1 point, among them Ann P0, Ann P1 and Ann P2.');
  });
  it('says when it starts, then that round 1 is being played', () => {
    const before = section('blitz-open', 0);
    before.rounds[0].startsAt = Date.UTC(2026, 11, 29, 11, 2);
    expect(briefLine('blitz', before, []))
      .toBe('World Blitz, open: round 1 starts on 29 December at 14:00 in Istanbul (11:00 UTC). No round has been played yet.');
    expect(briefLine('blitz', section('blitz-open', 0, 1), [player('A, B', 0, 2600, 1)])).toBe('World Blitz, open, round 1 is being played.');
    // its time has come and nobody has finished a game: it may be late (29 Dec), so it is never called being played
    expect(briefLine('blitz', section('blitz-open', 0, 1), [player('A, B', 0)])).toBe('World Blitz, open: no game of round 1 has finished yet.');
    expect(briefLine('blitz', section('blitz-open', 5, 6), [player('Carlsen, Magnus', 5)])).toBe('World Blitz, open, after round 5. Magnus Carlsen leads with 5 points.');
  });
  it('says nothing when nothing is known', () => {
    expect(briefLine('blitz', section('blitz-open', 0), [player('A, B', 0)])).toBeNull();
    expect(briefLine('blitz', section('blitz-open', 0), [])).toBeNull();
  });
  it('tells the time in Istanbul', () => expect(updatedLine(Date.UTC(2026, 11, 29, 13, 42))).toBe('Updated at 16:42 in Istanbul.'));
  it('prints the champion as the site does', () => {
    expect([displayName('Pranav, V'), displayName('Carlsen, Magnus'), displayName('Praggnanandhaa R'), displayName('Lei, Tingjie')]).toEqual(['Pranav V', 'Magnus Carlsen', 'Praggnanandhaa R', 'Lei Tingjie']);
  });
});

describe('the text written into the served page', () => {
  it('fills its place, again and again', () => {
    const page = '<main><div data-baked="brief" class="x"></div><p>after</p></main>';
    const once = fill(page, 'brief', '<p>A</p>');
    expect(once).toBe('<main><div data-baked="brief" class="x"><p>A</p></div><p>after</p></main>');
    expect(fill(once, 'brief', '<p>$&1</p>')).toContain('<p>$&1</p></div><p>after</p>');
    expect(fill(page, 'notes', '<p>A</p>')).toBeNull();
  });
  it("holds only the lines of the event being played", () => {
    expect(notesHtml('blitz', [{ round: 'blitz-open-2', paragraphs: ['a < b'] }, { round: 'rapid-open-13', paragraphs: ['c'] }]))
      .toBe('<h3>Round 2 (open)</h3><p>a &lt; b</p>');
  });
  it('is left alone when React takes the page over', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const host = document.createElement('div');
    host.innerHTML = fill(renderToString(<Baked slot="brief" />), 'brief', '<p>Carlsen leads</p>')!;
    const failed = vi.fn();
    await act(async () => { hydrateRoot(host, <Baked slot="brief" />, { onRecoverableError: failed }); });
    expect(host.textContent).toBe('Carlsen leads');
    expect(failed).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
  });
});
