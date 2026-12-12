import { describe, expect, it } from 'vitest';
import { CHAMPION_STORIES, championHref } from './championStories';

describe('championHref', () => {
  it('links a champion with a story to his story', () => {
    const s = CHAMPION_STORIES[0];
    expect(championHref(s.name)).toEqual({ to: s.to, label: `${s.name}'s story` });
  });
  it('links a champion without a story to his games', () => {
    expect(championHref('Gukesh')).toEqual({ to: '/champions/gukesh/games', label: "Gukesh's games" });
  });
});
