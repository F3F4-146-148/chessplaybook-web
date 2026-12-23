import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AndroidAppLine } from './AndroidAppLine';

const log = vi.hoisted(() => vi.fn());
vi.mock('@/services/analytics', () => ({ logGA4Event: log }));

/** index.html's first script: which page is the app, and which visitor has an Android phone. */
const script = readFileSync(resolve(__dirname, '../../../index.html'), 'utf8').match(/<script>(try\{if\(\/\[\?&\]utm_source=android_app[\s\S]*?)<\/script>/)![1];
const root = document.documentElement;
function open(url: string, userAgent: string) {
  window.history.replaceState(null, '', url);
  new Function('navigator', 'document', script)({ userAgent }, { documentElement: root, referrer: '', write: () => {} });
}
afterEach(() => { sessionStorage.clear(); root.removeAttribute('data-app'); root.removeAttribute('data-android'); window.history.replaceState(null, '', '/'); });

describe('the Android app line', () => {
  it('links to our app on Google Play and counts the press', () => {
    render(<AndroidAppLine />);
    const link = screen.getByRole('link', { name: /Get the Android app/ });
    expect(link).toHaveAttribute('href', expect.stringContaining('id=com.chessplaybook.app&referrer=utm_source%3Dwebsite%26utm_medium%3Dhome'));
    fireEvent.click(link);
    expect(log).toHaveBeenCalledWith({ name: 'android_app_clicked', params: { from: 'home' } });
  });
  it('index.html marks an Android browser, not an iPhone or a computer, and never the app itself', () => {
    open('/', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)');
    expect(root.hasAttribute('data-android')).toBe(false);
    open('/', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)');
    expect(root.hasAttribute('data-android')).toBe(false);
    open('/?utm_source=android_app', 'Mozilla/5.0 (Linux; Android 14; Pixel 8)');
    expect([root.hasAttribute('data-android'), root.hasAttribute('data-app')]).toEqual([false, true]);
    sessionStorage.clear(); root.removeAttribute('data-app');
    open('/', 'Mozilla/5.0 (Linux; Android 14; Pixel 8)');
    expect(root.hasAttribute('data-android')).toBe(true);
  });
});
