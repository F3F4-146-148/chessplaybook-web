import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { newsArticles } from '@/config/newsArticles';
import { logHomeSection } from './homeEvents';
import { useAfterHydration } from '@/hooks/useAfterHydration';

/**
 * The newest articles, with warm-toned thumbnails; every link measured (section `news`). Phones show three;
 * from lg up up to six, as many as fit the column beside the champions (owner, 2026-12-09: the featured story made it taller).
 *
 * From lg up the card fills its grid cell absolutely, from the top of the featured champion story beside it (it was
 * 10px down to meet the champions title's capitals until the story went above that title) to the portrait row's bottom, so it never
 * sets the row's height (owner, 2026-11-13). The list wraps into a hidden second column: an article that does not
 * fit whole is left out (three from ~1440 wide, two below; measured) rather than clipped or overflowing.
 */
export function LatestNews() {
  const listRef = useRef<HTMLUListElement>(null);
  // The thumbnails come after hydration (useAfterHydration.ts); a 56x36 box holds their place.
  const pictures = useAfterHydration();
  // An article wrapped into the hidden column is taken out of the tab order and the accessibility tree.
  useLayoutEffect(() => {
    const ul = listRef.current;
    if (!ul || typeof ResizeObserver === 'undefined') return;
    const mark = () => {
      for (const li of Array.from(ul.children) as HTMLElement[]) {
        const out = ul.clientWidth > 0 && li.offsetLeft >= ul.clientWidth;
        li.toggleAttribute('inert', out);
        li.toggleAttribute('aria-hidden', out);
        li.style.visibility = out ? 'hidden' : '';
      }
    };
    mark();
    const ro = new ResizeObserver(mark);
    ro.observe(ul);
    return () => ro.disconnect();
  }, []);
  return (
    <section className="v2-card-editorial h-full lg:absolute lg:inset-x-0 lg:top-0 lg:bottom-0 lg:h-auto px-5 pt-4 pb-2 flex flex-col">
      <div className="flex items-baseline justify-between mb-1">
        <h2 className="font-playfair font-semibold text-[22px]">Latest news</h2>
        <Link to="/news" onClick={() => logHomeSection('news', '/news', -1)} className="text-[13px] text-link hover:underline inline-flex items-center gap-1">
          All news <ArrowRight className="w-3.5 h-3.5" aria-hidden />
        </Link>
      </div>
      <ul ref={listRef} className="divide-y divide-border flex-1 min-h-0 flex flex-col flex-wrap overflow-hidden justify-around">
        {newsArticles.slice(0, 6).map((a, i) => (
          <li key={a.href} className={`w-full ${i >= 3 ? 'hidden lg:block' : ''}`}>
            <Link to={a.href} onClick={() => logHomeSection('news', a.href, i)} className="group flex items-center gap-3 py-1.5">
              {pictures
                ? <img src={a.image} alt={a.title} aria-hidden loading="lazy" className="v2-warm-thumb w-[56px] h-[36px] rounded-md object-cover shrink-0 ring-1 ring-border" />
                : <span className="v2-warm-thumb w-[56px] h-[36px] rounded-md shrink-0 ring-1 ring-border" aria-hidden />}
              <div className="min-w-0">
                <p className="text-sm font-medium leading-snug line-clamp-1 group-hover:text-link">{a.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{a.date}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
