import { describe, expect, it } from 'vitest';
import { doorPath } from './championEvents';

describe('doorPath', () => {
  it('writes a game number as :id, so every game is one row in GA4', () => {
    expect(doorPath('/champions/fischer/games/50')).toBe('/champions/fischer/games/:id');
    expect(doorPath('/champions/fischer/games/50?ply=21')).toBe('/champions/fischer/games/:id');
  });

  it('leaves the query out of a list link and keeps other paths whole', () => {
    expect(doorPath('/champions/fischer/games?opponent=Spassky&classical=1')).toBe('/champions/fischer/games');
    expect(doorPath('/champion-challenge/fischer')).toBe('/champion-challenge/fischer');
    expect(doorPath('/openings?repertoire=najdorf')).toBe('/openings');
  });
});
