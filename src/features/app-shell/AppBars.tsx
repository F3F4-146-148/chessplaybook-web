/**
 * THE APP'S TWO BARS (owner, 2026-12-23, from the picture he approved): the page's name and the account at the top, five
 * places at the bottom. Loaded only in the app (SiteShell). Their room is held before the first paint by
 * frame.css, so the page does not move when they arrive.
 */
import { lazy, Suspense, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, FileSearch, GraduationCap, Home, Puzzle, Swords } from 'lucide-react';
import { reportNavClick } from '@/components/nav/navClick';
import { TAB_ROOT, isTabRoot, tabOf, titleOf, type AppTab } from './appTabs';
import './appShell.css';

const UserDropdown = lazy(() => import('@/features/auth/components/UserDropdown').then((m) => ({ default: m.UserDropdown })));

const TABS: Array<{ id: AppTab; label: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'puzzles', label: 'Puzzles', icon: Puzzle },
  { id: 'play', label: 'Play', icon: Swords },
  { id: 'review', label: 'Review', icon: FileSearch },
  { id: 'train', label: 'Train', icon: GraduationCap },
];

/** A link to our own page that opens a new tab would leave the app's window: in the app it opens here. */
function useNoNewTabs() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[target]') : null;
      if (link && link.origin === window.location.origin) link.removeAttribute('target');
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
}

export default function AppBars() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const active = tabOf(pathname, hash);
  useNoNewTabs();

  const back = () => {
    const index = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (index > 0) navigate(-1);
    else navigate(TAB_ROOT[active], { replace: true });
  };

  return (
    <>
      <header className="app-top" data-app-top>
        {!isTabRoot(pathname, hash) && (
          <button type="button" className="app-back" onClick={back} aria-label="Back"><ChevronLeft aria-hidden /></button>
        )}
        <span className="app-title">{titleOf(pathname, hash)}</span>
        <div className="nav-account-mobile app-account">
          <Suspense fallback={null}><UserDropdown /></Suspense>
        </div>
      </header>
      <nav className="app-tabs" aria-label="Main" data-app-tabs onClick={(e) => reportNavClick(e.nativeEvent, pathname)}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <Link key={id} to={TAB_ROOT[id]} data-tab={id} aria-current={active === id ? 'page' : undefined}>
            <Icon aria-hidden />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
