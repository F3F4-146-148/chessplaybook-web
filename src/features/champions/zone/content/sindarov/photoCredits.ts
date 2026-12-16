import type { PortraitCredit } from '@/config/championPortraits';

/**
 * THE PHOTOS ON JAVOKHIR SINDAROV'S PAGE (W4, Sindarov plan D7), credited on /credits. The episodes' headers are
 * credited on the page too; the four at the head of the sections (hero, match, games, versus) only here. FIDE's photos
 * are its press photos, credited "FIDE / <photographer>" as on our recaps. `champion` is the line's label.
 */
const BY_SA = 'https://creativecommons.org/licenses/by-sa/';
const FILE = 'https://commons.wikimedia.org/wiki/File:';
const FLICKR = 'https://www.flickr.com/photo.gne?id=';
const FIDE_ALBUMS = 'https://www.flickr.com/photos/fide/albums';
const PRESS = 'FIDE press photo';

export const SINDAROV_PHOTO_CREDITS: PortraitCredit[] = [
  { champion: 'Chennai 2022 (chapter 3)', year: 2022, author: 'Optima D', licence: 'CC BY-SA 4.0', licenceUrl: `${BY_SA}4.0`, source: `${FILE}JavohirSindarov1.jpg` },
  { champion: 'Wijk aan Zee 2023 (chapter 4)', year: 2023, author: 'Frans Peeters', licence: 'CC BY-SA 2.0', licenceUrl: `${BY_SA}2.0`, source: `${FILE}Javokhir_Sindarov_Tata_2023_-_68.jpg` },
  { champion: 'Goa 2025, after the final (chapter 5, its header and the photo in it)', year: 2025, author: 'FIDE / Michal Walusza', licence: PRESS, licenceUrl: null, source: `${FLICKR}54947981080` },
  { champion: 'Against Praggnanandhaa, Cyprus 2026 (chapter 6)', year: 2026, author: 'FIDE / Yoav Nis', licence: PRESS, licenceUrl: null, source: FIDE_ALBUMS },
  { champion: 'Cyprus 2026 (his games)', year: 2026, author: 'FIDE / Yoav Nis', licence: PRESS, licenceUrl: null, source: FIDE_ALBUMS },
  { champion: 'Against Gukesh, Geneva 2026, game 6 (against other champions)', year: 2026, author: 'FIDE / Y.E. Nisenbaum', licence: PRESS, licenceUrl: null, source: FIDE_ALBUMS },
  { champion: 'Against Gukesh, Geneva 2026, game 12 (the match)', year: 2026, author: 'FIDE / Michal Walusza', licence: PRESS, licenceUrl: null, source: FIDE_ALBUMS },
  { champion: 'Geneva, 11 December 2026 (chapter 7)', year: 2026, author: 'FIDE / Michal Walusza', licence: PRESS, licenceUrl: null, source: `${FLICKR}55703205189` },
  { champion: 'Geneva, 11 December 2026, with the trophy in a library (the page head and the homepage card, #998)', year: 2026, author: 'FIDE / Michal Walusza', licence: PRESS, licenceUrl: null, source: `${FLICKR}55705109618` },
  { champion: 'Geneva, 11 December 2026, beside the trophy (the link preview)', year: 2026, author: 'FIDE / Michal Walusza', licence: PRESS, licenceUrl: null, source: `${FLICKR}55703129548` },
];
