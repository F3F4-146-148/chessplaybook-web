import { Link } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Calendar, ChevronRight, Clock, MapPin, Users, Radio, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import SeoHead from '@/components/SeoHead';
import { MATCH_PATH } from '@/features/world-championship/match';
import { EVENT_DAYS, HUB_PATH, PREVIEW_PATH, dayPath } from '@/features/world-rapid-blitz/days';
import { editionWinners } from '@/features/champions/speedChampions';
import { TATA_INDIA, TATA_WIJK } from '@/features/events/nextEvents';
import { renderNow } from '@/app/buildClock';

interface EventStatus {
  isLive: boolean;
  isUpcoming: boolean;
  isFinished: boolean;
  statusText: string;
  countdown?: string;
}

/** Istanbul's date (UTC+3 all year), "2026-12-26". */
function istanbulDate(now: Date): string {
  return new Date(now.getTime() + 3 * 3600_000).toISOString().slice(0, 10);
}

const FIRST_ROUND = new Date('2026-12-26T11:00:00Z');
/** Said in the page's first line once the blitz is decided; each event leaves the line when it is over. */
const NEXT_EVENTS = [TATA_INDIA, TATA_WIJK];
const RAPID = editionWinners('rapid', 2026);
const BLITZ = editionWinners('blitz', 2026);
const LAST_DAY = EVENT_DAYS[EVENT_DAYS.length - 1].date;

/**
 * THE FEATURED EVENT IS THE WORLD RAPID AND BLITZ 2026 (owner, 2026-12-21): the page led with the finished title
 * match for eleven days after it ended ("Gukesh defends his title"). The days and times are features/world-rapid-blitz/days.ts.
 */
function getEventStatus(now: Date): EventStatus {
  const today = istanbulDate(now);
  const day = EVENT_DAYS.find((d) => d.date === today);
  // Both blitz titles are decided: it is over, though the date is still the last day's (2026-12-30).
  if (BLITZ && today >= LAST_DAY) return { isLive: false, isUpcoming: false, isFinished: true, statusText: 'Completed' };
  if (day) return { isLive: true, isUpcoming: false, isFinished: false, statusText: `Today: ${day.label}` };
  if (today > LAST_DAY) return { isLive: false, isUpcoming: false, isFinished: true, statusText: 'Completed' };
  const diff = FIRST_ROUND.getTime() - now.getTime();
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  return {
    isLive: false, isUpcoming: true, isFinished: false, statusText: 'Starting soon',
    countdown: days > 0 ? `Starts in ${days}d ${hours}h` : `Starts in ${hours}h`,
  };
}

/** The day's page, first, on each of the five days (the hub's words: day label, first round in Istanbul and UTC). */
function TodayAtTheEvent({ now }: { now: Date }) {
  const day = EVENT_DAYS.find((d) => d.date === istanbulDate(now));
  if (!day || (BLITZ && day.date === LAST_DAY)) return null;
  return (
    <Link
      to={dayPath(day.slug)}
      className="mb-8 flex items-center gap-4 rounded-lg border-2 border-live/50 px-5 py-4 transition-colors hover:bg-card"
    >
      <span className="relative flex h-3 w-3 shrink-0" aria-hidden>
        <span className="absolute inline-flex h-full w-full rounded-full bg-live opacity-75 animate-ping" />
        <span className="relative inline-flex h-3 w-3 rounded-full bg-live" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs uppercase tracking-wider text-muted-foreground">World Rapid and Blitz 2026</span>
        <span className="block text-lg sm:text-xl font-semibold text-foreground">
          Today: {day.label}. First round {day.firstRound.local} Istanbul ({day.firstRound.utc} UTC)
        </span>
      </span>
      <ArrowRight className="h-5 w-5 shrink-0 text-link" aria-hidden />
    </Link>
  );
}

export default function LiveEventsHub() {
  // Built into its HTML since 2026-12-23 (SEO audit 10): the first render reads the build's time, as the built page did,
  // and the effect moves it to the real time at once, then every minute.
  const [now, setNow] = useState(renderNow);
  const next = NEXT_EVENTS.filter((e) => now < e.over);
  const status = getEventStatus(now);

  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* No event JSON-LD here: each event page carries its own (the stale 2026 match block went 2026-12-21). */}
      <SeoHead routeKey="live-events" />

      <div className="bg-background flex flex-col">

        <main className="py-8 px-4 sm:px-6 lg:px-8 flex-grow">
          <div className="max-w-5xl mx-auto">
            {/* Page Header */}
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 border border-primary/20 mb-4">
                <Radio className="w-8 h-8 text-link" />
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-playfair font-bold text-foreground mb-3">
                Live Chess Tournaments
              </h1>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Watch the big chess tournaments live, free and without an account.
                {(BLITZ || status.isFinished) && next.length > 0 && (
                  <>{' '}Next: {next.map((e, i) => (
                    <span key={e.to}>{i > 0 && ', then '}<Link to={e.to} className="text-link underline">{e.line}</Link></span>
                  ))}.</>
                )}
              </p>
            </div>

            <TodayAtTheEvent now={now} />

            {/* Featured event: the World Rapid and Blitz 2026 */}
            <Card className={`mb-8 overflow-hidden border-2 ${
              status.isLive ? 'border-live/50' :
              status.isUpcoming ? 'border-primary/50' :
              status.isFinished ? 'border-border' :
              'border-border'
            }`}>
              <CardContent className="p-0">
                <div className="relative">
                  {/* Background decoration */}
                  <div className="absolute inset-0 opacity-[0.03]">
                    <div className="grid grid-cols-8 h-full">
                      {Array.from({ length: 32 }).map((_, i) => {
                        const row = Math.floor(i / 8);
                        const col = i % 8;
                        const isDark = (row + col) % 2 === 1;
                        return <div key={i} className={isDark ? 'bg-foreground' : ''} />;
                      })}
                    </div>
                  </div>

                  <div className="relative p-6 sm:p-8">
                    {/* Status badge */}
                    <div className="mb-6">
                      {status.isLive ? (
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-live/20 border border-live/30 text-live text-sm font-medium">
                          <div className="w-2.5 h-2.5 bg-live rounded-full animate-pulse" />
                          {status.statusText}
                        </div>
                      ) : status.isUpcoming ? (
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/20 border border-primary/30 text-link text-sm font-medium">
                          <Clock className="w-3.5 h-3.5" />
                          {status.countdown}
                        </div>
                      ) : status.isFinished ? (
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 border border-border text-muted-foreground text-sm font-medium">
                          <Trophy className="w-3.5 h-3.5" />
                          Completed
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 border border-border text-muted-foreground text-sm font-medium">
                          <Calendar className="w-3.5 h-3.5" />
                          {status.statusText}
                        </div>
                      )}
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-playfair font-bold text-foreground mb-4">
                      World Rapid and Blitz Championship 2026
                    </h2>

                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-6">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-link" />
                        Istanbul, Turkey
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-link" />
                        26 - 30 December 2026
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-link" />
                        Four titles: rapid and blitz, open and women
                      </span>
                    </div>

                    <p className="text-muted-foreground leading-relaxed mb-6 max-w-2xl">
                      {RAPID?.names} won the rapid titles{BLITZ ? `, ${BLITZ.names} the blitz` : ''}.{' '}
                      {BLITZ || status.isFinished
                        ? 'All the games, the standings and our report on each day.'
                        : 'The blitz is on 29 and 30 December. Follow every board live with the standings, and read our report on each day.'}
                    </p>

                    <div className="flex flex-wrap gap-3">
                      <Button className="gap-2 group" asChild>
                        <Link to={HUB_PATH}>
                          {status.isFinished ? (
                            <>
                              <Trophy className="w-4 h-4" />
                              Results and games
                            </>
                          ) : (
                            <>
                              <Radio className="w-4 h-4" />
                              Live boards and standings
                            </>
                          )}
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                      </Button>
                      <Button variant="outline" className="gap-2" asChild>
                        <Link to={PREVIEW_PATH}>
                          Preview and format
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Finished: Candidates 2026 and World Cup 2025 */}
            <Card className="mb-8 border-border/50">
              <CardHeader>
                <CardTitle className="text-muted-foreground flex items-center gap-2 font-playfair">
                  <Trophy className="w-5 h-5" />
                  Completed Events
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-1">
                      World Chess Championship 2026
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        Geneva, Switzerland
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        Nov 24 - Dec 10, 2026
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Javokhir Sindarov beat Gukesh Dommaraju 7&frac12;-5&frac12; and became the 19th World Champion.
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="gap-1 shrink-0" asChild>
                    <Link to={MATCH_PATH}>
                      View Results
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </Button>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-1">
                      FIDE Candidates Tournament 2026
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        Paphos, Cyprus
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        Mar 29 - Apr 16, 2026
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Javokhir Sindarov won with 10 out of 14 and earned the title match.
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="gap-1 shrink-0" asChild>
                    <Link to="/candidates-2026">
                      View Results
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </Button>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-1">
                      FIDE World Cup 2025
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        Goa, India
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        Oct 31 - Nov 27, 2025
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      206 players in knockout format. Top 3 earned Candidates Tournament spots.
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="gap-1 shrink-0" asChild>
                    <Link to="/world-cup-2025">
                      View Results
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* World Championship Cycle */}
            <Card className="mb-8 border-border">
              <CardHeader>
                <CardTitle className="text-link font-playfair">
                  About the World Championship Cycle
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  The journey to becoming World Chess Champion is one of the most demanding challenges in competitive sports.
                  The FIDE World Championship Cycle is a multi-stage system spanning nearly two years.
                </p>

                <div className="bg-primary/5 border border-primary/10 p-4 rounded-lg mb-6">
                  <p className="text-foreground font-semibold mb-3">
                    The Three-Stage Path to Champion:
                  </p>
                  <ol className="list-decimal list-inside text-muted-foreground space-y-2 text-sm">
                    <li><strong className="text-foreground">Qualifying Tournaments</strong> - World Cup, Grand Swiss, FIDE Circuit, and rating qualification</li>
                    <li><strong className="text-foreground">Candidates Tournament</strong> - 8 qualifiers compete in double round-robin; winner becomes the Challenger</li>
                    <li><strong className="text-foreground">World Championship Match</strong> - Champion vs Challenger in best-of-14 classical games</li>
                  </ol>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button variant="outline" className="gap-2 flex-1" asChild>
                    <Link to="/world-championship-cycle">
                      Read Complete Guide
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" className="gap-2 flex-1" asChild>
                    <Link to="/champions/list">
                      Explore 19 World Champions
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Attribution */}
            <p className="text-sm text-muted-foreground text-center">
              Live tournament broadcasts powered by{' '}
              <a
                href="https://lichess.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-link hover:underline"
              >
                Lichess.org
              </a>
            </p>
          </div>
        </main>

      </div>
    </>
  );
}
