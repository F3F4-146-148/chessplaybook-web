import { ChevronRight } from 'lucide-react';
import { androidAppUrl, APP_ICON } from '@/config/androidApp';
import { logGA4Event } from '@/services/analytics';

/**
 * "Get the Android app", under today's position, on Android phones only (owner, 2026-12-23).
 *
 * It is in the built page for everyone and hidden by CSS (`.android-app-line`, index.css). index.html marks <html> with
 * `data-android` before the first paint, so on an Android phone it is there from the start and nothing moves.
 */
export function AndroidAppLine({ className = '' }: { className?: string }) {
  return (
    <div className={`android-app-line ${className}`}>
      <a
        href={androidAppUrl('home')}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => logGA4Event({ name: 'android_app_clicked', params: { from: 'home' } })}
        className="v2-card-glass flex min-h-[56px] items-center gap-3 rounded-xl px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <img src={APP_ICON} alt="Chess Playbook app icon" aria-hidden width={40} height={40} loading="lazy" decoding="async" className="h-10 w-10 shrink-0 rounded-lg" />
        <span className="min-w-0 flex-1 leading-snug">
          <span className="block text-[15px] font-semibold text-foreground">Get the Android app</span>
          <span className="block text-[13px] text-muted-foreground">Free on Google Play</span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-link" aria-hidden />
      </a>
    </div>
  );
}
