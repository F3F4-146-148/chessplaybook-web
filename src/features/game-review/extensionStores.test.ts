import { describe, expect, it } from 'vitest';
import { EXTENSION_STORES, liveExtensionStores } from './extensionStores';

/* A store switched on must point at the extension's own page, never the placeholder kept until its approval. */
const PLACEHOLDER = /\/search\/|^https:\/\/apps\.apple\.com\/$/;

describe('extension stores (#901)', () => {
  it('a live store links to the extension itself', () => {
    for (const s of EXTENSION_STORES.filter((x) => x.live)) {
      expect(s.url, s.id).not.toMatch(PLACEHOLDER);
    }
  });

  it('shows only the live stores without the development switch', () => {
    expect(liveExtensionStores('').map((s) => s.id)).toEqual(EXTENSION_STORES.filter((s) => s.live).map((s) => s.id));
  });
});
