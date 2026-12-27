/**
 * THE APP'S OWN SCREENS (owner, 2026-12-23): Home, Play, Review, Train and Settings, shown on "/" in the app only. The
 * site's pages do the rest; these say where to go, in the site menus' own words (one copy: SiteMenus, PlayMenu).
 */
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Mail, MessageSquare, Newspaper, Radio, Settings, ShieldCheck, Target, User, FileText } from 'lucide-react';
import { playItems } from '@/components/nav/PlayMenu';
import { analysisItems, championsItems, trainItems } from '@/components/nav/SiteMenus';
import { MenuThemeChoice } from '@/components/ThemeToggle';
import { GoldGradientDefs } from '@/features/home/GoldGradientDefs';
import { HomeDaily } from '@/features/home/HomeDaily';
import { returningVisit } from '@/features/home/homeDayVisit';
import type { YourDayData } from '@/features/home/YourDay';
import { screenOf } from './appTabs';
import { EventCard } from './EventCard';
import './appShell.css';

const YourDaySlot = lazy(() => import('@/features/home/YourDay'));

interface RowItem { id: string; to: string; label: string; description?: string; icon: ReactNode }

function Rows({ items, large = false }: { items: RowItem[]; large?: boolean }) {
  return (
    <ul className="app-rows" data-large={large || undefined}>
      {items.map((item) => (
        <li key={item.id}>
          <Link to={item.to} className="app-row">
            <span className="app-row-icon">{item.icon}</span>
            <span className="app-row-text">
              <span className="app-row-label">{item.label}</span>
              {item.description && <span className="app-row-sub">{item.description}</span>}
            </span>
            <ChevronRight className="app-row-arrow" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

const ICON = 'app-icon';

function HomeScreen() {
  const [day] = useState(() => returningVisit(false));
  const champions = championsItems(ICON).find((i) => i.id === 'champions')!;
  return (
    <>
      <GoldGradientDefs />
      <EventCard />
      <div className="home-glass"><HomeDaily /></div>
      {day && <Suspense fallback={null}><YourDaySlot /></Suspense>}
      <h2 className="app-heading">More</h2>
      <Rows items={[
        champions,
        { id: 'news', to: '/news', label: 'News', description: 'Every article, newest first', icon: <Newspaper className={`${ICON} text-feature-explain`} aria-hidden /> },
        { id: 'live', to: '/live-events', label: 'Live', description: 'On now, coming up and past', icon: <Radio className={`${ICON} text-feature-play`} aria-hidden /> },
        { id: 'settings', to: '/#tab=settings', label: 'Settings', icon: <Settings className={`${ICON} text-muted-foreground`} aria-hidden /> },
      ]} />
    </>
  );
}

/** The opening being learned, from the same record as "Your day"; nothing until it is read, or when there is none. */
function useOpeningInProgress(): YourDayData['continueTo'] {
  const [found, setFound] = useState<YourDayData['continueTo']>(undefined);
  useEffect(() => {
    let live = true;
    void import('@/features/home/yourDayData').then(async ({ loadYourDay, composeYourDay }) => {
      const read = await loadYourDay();
      if (live && read) setFound(composeYourDay(read.allowance, read.activity, read.repertoires, { now: new Date(), premiumPrice: null }).continueTo);
    }).catch(() => { /* the card keeps its plain words */ });
    return () => { live = false; };
  }, []);
  return found;
}

function TrainScreen() {
  const items = trainItems(ICON);
  const pick = (id: string) => items.find((i) => i.id === id)!;
  const openings = pick('openings');
  const current = useOpeningInProgress();
  const challenge = championsItems(ICON).find((i) => i.id === 'challenge')!;
  return (
    <>
      <section className="app-feature">
        <div className="app-feature-head">
          <span className="app-row-icon">{openings.icon}</span>
          <div>
            <h2 className="app-feature-title">{openings.label}</h2>
            <p className="app-row-sub">{current ? `${current.label}. ${current.sub}.` : `${openings.description}.`}</p>
          </div>
        </div>
        <Link to={current?.href ?? openings.to} className="home-btn home-btn-gold w-full">{current ? 'Continue' : 'Choose an opening'}</Link>
        {current && <Link to={openings.to} className="app-feature-more">All openings</Link>}
      </section>
      <Rows items={[
        challenge, pick('plan'), pick('my_games'),
        { id: 'progress', to: '/puzzles/progress', label: 'Training record', description: 'Your progress and what to do next', icon: <Target className={`${ICON} text-feature-puzzles`} aria-hidden /> },
      ]} />
    </>
  );
}

function SettingsScreen() {
  return (
    <>
      <div className="app-card"><MenuThemeChoice /></div>
      <Rows items={[
        { id: 'profile', to: '/profile', label: 'Profile', description: 'Your account', icon: <User className={ICON} aria-hidden /> },
        { id: 'reminders', to: '/reminders', label: 'Reminder emails', icon: <Mail className={ICON} aria-hidden /> },
        { id: 'contact', to: '/contact', label: 'Contact us', icon: <MessageSquare className={ICON} aria-hidden /> },
        { id: 'privacy', to: '/privacy', label: 'Privacy', icon: <ShieldCheck className={ICON} aria-hidden /> },
        { id: 'terms', to: '/terms', label: 'Terms', icon: <FileText className={ICON} aria-hidden /> },
      ]} />
    </>
  );
}

export default function AppScreens() {
  const { hash } = useLocation();
  const screen = screenOf(hash);
  /* Another screen is another page to the reader, though the path stays "/": it starts at the top. */
  useEffect(() => { window.scrollTo(0, 0); }, [screen]);
  return (
    <main className="home-page app-screen text-foreground" data-app-screen={screen}>
      {screen === 'home' ? <HomeScreen />
        : screen === 'play' ? <Rows large items={playItems(ICON)} />
          : screen === 'review' ? <Rows large items={analysisItems(ICON)} />
            : screen === 'train' ? <TrainScreen />
              : <SettingsScreen />}
    </main>
  );
}
