/**
 * A gold world-title cup (owner, 2026-12-10, game 13: Sindarov becomes world champion; "a bit bigger and gold, to
 * resemble a world title cup"). Our own drawing, so it looks the same on every system and needs no credit. Solid
 * colours only: a gradient referenced by url() once drew empty in the owner's Chrome. In a 0-24 box. Used in a
 * recap's title (`titleIcon: 'cup'`), drawn larger than the gift.
 */
export const CUP_SVG_INNER =
  // The handles.
  '<path d="M6.4 4.6H3.3v2.6c0 2.9 2.1 4.9 4.8 5.1" fill="none" stroke="#b98316" stroke-width="1.6" stroke-linecap="round"/>'
  + '<path d="M17.6 4.6h3.1v2.6c0 2.9-2.1 4.9-4.8 5.1" fill="none" stroke="#b98316" stroke-width="1.6" stroke-linecap="round"/>'
  // The bowl, with its rim and a light down the left side.
  + '<path d="M5.8 2.6h12.4v5.9c0 3.8-2.8 6.6-6.2 6.6s-6.2-2.8-6.2-6.6Z" fill="#f4c13d" stroke="#7a4f0c" stroke-width="0.7"/>'
  + '<rect x="5.4" y="2" width="13.2" height="1.6" rx="0.6" fill="#ffd866" stroke="#7a4f0c" stroke-width="0.6"/>'
  + '<path d="M8 4.8v3.6c0 1.9 0.9 3.5 2.3 4.4" fill="none" stroke="#fff1b8" stroke-width="1" stroke-linecap="round"/>'
  // A star on the bowl.
  + '<path d="M13.3 5.4l.8 1.6 1.8.26-1.3 1.27.3 1.78-1.6-.84-1.6.84.3-1.78-1.3-1.27 1.8-.26Z" fill="#fff1b8"/>'
  // The stem, the foot and the plinth.
  + '<rect x="10.9" y="14.9" width="2.2" height="3.1" fill="#d99a1e" stroke="#7a4f0c" stroke-width="0.5"/>'
  + '<path d="M8.2 18h7.6l1 2.5H7.2Z" fill="#f4c13d" stroke="#7a4f0c" stroke-width="0.6"/>'
  + '<rect x="6" y="20.5" width="12" height="2.3" rx="0.5" fill="#9c6a12" stroke="#5e3c08" stroke-width="0.5"/>';
