/**
 * Scroll a line of moves (a wrapping row with room for three rows) by whole rows, so the element stays in view and
 * no row shows cut at the top or the bottom (a cut row showed only its underlines). Rows are read from the items'
 * tops; only the row scrolls, never the page.
 */
export function scrollRowTo(row: HTMLElement | null, el: HTMLElement | null) {
  if (!row || !el) return;
  // Items of one row sit a few pixels apart (baseline alignment): a row's top is the smallest of them.
  const all = Array.from(row.children, (c) => (c as HTMLElement).offsetTop).sort((a, b) => a - b);
  const tops = all.filter((t, i) => i === 0 || t - all[i - 1] > 6);
  const top = tops.filter((t) => t <= el.offsetTop + 6).pop() ?? el.offsetTop;
  const bottom = top + el.offsetHeight;
  if (top < row.scrollTop) row.scrollTop = top;
  else if (bottom > row.scrollTop + row.clientHeight) row.scrollTop = tops.find((t) => t >= bottom - row.clientHeight) ?? top;
}
