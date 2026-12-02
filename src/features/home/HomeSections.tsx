import { ChampionsStrip } from './ChampionsStrip';
import { HOME_WRAP } from './HomeHero';
import { LatestNews } from './LatestNews';
import { PremiumBand } from './PremiumBand';

/**
 * Everything below the cards (#662, mock v2): the Premium band, then the champions and the latest news. The
 * Journey card and the featured champion left the page with the redesign. Every link here is measured with
 * `home_section_click`; the band's Get Premium with `premium_link_clicked { from: 'home_band' }`.
 */
export default function HomeSections() {
  return (
    <div className={`${HOME_WRAP} pt-6 md:pt-10 pb-16 space-y-10 md:space-y-14`}>
      <PremiumBand />
      <div className="grid gap-8 md:gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 min-w-0"><ChampionsStrip /></div>
        {/* The card is absolutely placed from lg up, so the row's height is the champions column's alone. */}
        <div className="relative min-w-0"><LatestNews /></div>
      </div>
    </div>
  );
}
