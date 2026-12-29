/**
 * The extension's video on /game-review, beside its how-to (owner, 2026-12-18). Our own picture first; YouTube's player
 * (about 1 MB of script, and its cookies, named on the Privacy page) only after a press. On computers only, as the
 * extension is: index.css hides it on a phone, where the lazy picture is then never fetched.
 */
import { useState } from 'react';
import { Play } from 'lucide-react';
import { logGA4Event } from '@/services/analytics';

const VIDEO_ID = 'IGnMu5GX2jQ';

export function ExtensionVideo() {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="game-review-video" data-extension-video>
      <p className="game-review-text">See how it works (1 minute):</p>
      <div className="game-review-video-box">
        {playing ? (
          <iframe
            src={`https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1&playsinline=1&rel=0`}
            title="Free Chess Game Review: What Level Did You Play At?"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button type="button" aria-label="Play the video: how the browser extension works" className="group absolute inset-0 h-full w-full"
            onClick={() => { setPlaying(true); logGA4Event({ name: 'extension_video_played', params: { surface: 'game_review' } }); }}>
            <img src="/assets/images/game-review-v1/extension-video-1120.webp" width={1120} height={630} alt="What level did you play at? The Master shows a rating of about 1073 for your last game" loading="lazy" decoding="async"
              className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-105 group-focus-visible:ring-4 group-focus-visible:ring-ring">
                <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden />
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
