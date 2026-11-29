/**
 * A gift: a gold box with a red ribbon and bow (owner, 2026-11-29, game 5: "a gift from Gukesh"). Our own drawing, so
 * it looks the same on every system (an emoji is drawn by the visitor's OS) and needs no credit. In a 0-24 box.
 * Used in a recap's title (`titleIcon: 'gift'`), as a board badge (`badge.text: 'gift'`) and in the Shorts' badges
 * (scripts/video/shorts/make-short.mjs reads GIFT_SVG_INNER from this file and passes it into the recorded page).
 */
export const GIFT_SVG_INNER =
  '<rect x="3" y="10.5" width="18" height="11" rx="1.4" fill="#f2b632" stroke="#7a4a0e" stroke-width="0.7"/>'
  + '<rect x="2" y="7.4" width="20" height="4" rx="1" fill="#f7c95a" stroke="#7a4a0e" stroke-width="0.7"/>'
  + '<rect x="10.4" y="7.4" width="3.2" height="14.1" fill="#dc2626"/>'
  + '<path d="M12 7.6C9.4 3 4.4 3.4 5.6 6.4 6.4 8.3 9.6 8 12 7.6Z" fill="#dc2626" stroke="#991b1b" stroke-width="0.7"/>'
  + '<path d="M12 7.6C14.6 3 19.6 3.4 18.4 6.4 17.6 8.3 14.4 8 12 7.6Z" fill="#dc2626" stroke="#991b1b" stroke-width="0.7"/>'
  + '<circle cx="12" cy="7.6" r="1.7" fill="#b91c1c"/>';

export const GIFT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${GIFT_SVG_INNER}</svg>`;

/** The gift as a board badge in a square's own 0-100 box (chessground's custom SVG): a white disc, a gold ring. */
export const GIFT_BADGE_SVG = '<circle cx="76" cy="24" r="27" fill="#fff" stroke="#d99a1e" stroke-width="5"/>'
  + `<svg x="57" y="5" width="38" height="38" viewBox="0 0 24 24">${GIFT_SVG_INNER}</svg>`;
