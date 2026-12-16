/**
 * Best Games Page
 *
 * Displays the top 100 highest-quality games for a specific chess champion.
 * This is a copy of GameList.tsx adapted for best games data.
 * Users can click on any game to view it in the existing GameViewer.
 */

import { useEffect, useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useViewState } from '@/app/useViewState';
import { Helmet } from 'react-helmet-async';
import { backendAPIClient } from '@/services/BackendAPIClient';
import type { BestGame } from '@/types/bestGames';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Trophy } from 'lucide-react';
import { GamesTableHead, GamesTablePlaceholder } from '@/components/game-list';
import { BestGamesIntro, BestGamesDetails, ChampionNotFound, ChampionPortrait, getChampionContent } from '@/components/champion/ChampionProfile';
import { championRouteMeta } from '@/config/championRouteMeta';
import { CHAMPION_PAGES } from '@/features/champions/championPages';
import { GameReviewInvite } from '@/features/game-review/GameReviewInvite';
import { useChampionGameLayer } from '@/features/champions/games/useChampionGameLayer';

const BestGames = () => {
  const { name } = useParams<{ name: string }>();
  // `#eco=` (old `?eco=` still reads): the address is read through viewState (SEO plan B3).
  const ecoFilter = useViewState().view.get('eco');
  const [games, setGames] = useState<BestGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [championFullName, setChampionFullName] = useState<string>('');
  const [biography, setBiography] = useState<string>('');
  const [championshipYears, setChampionshipYears] = useState<string>('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const GAMES_PER_PAGE = 50;

  useEffect(() => {
    if (name) {
      loadBestGames(name);
    }
  }, [name]);

  const loadBestGames = async (playerName: string) => {
    try {
      setLoading(true);
      setError(null);

      // Load best games from backend API
      const response = await backendAPIClient.getPlayerBestGames(playerName, {
        limit: 100,
      });

      setGames(response.games);

      // Get champion's full name, biography, and championship years
      const playerInfo = await backendAPIClient.getPlayer(playerName);
      if (playerInfo) {
        setChampionFullName(playerInfo.fullName);
        setBiography(playerInfo.biography);
        setChampionshipYears(playerInfo.championshipYears);
      } else {
        setChampionFullName(playerName);
      }
    } catch (err) {
      console.error('Error loading best games:', err);
      setError(err instanceof Error ? err.message : 'Failed to load best games');
    } finally {
      setLoading(false);
    }
  };

  // Filter by ECO code if provided in URL query params (?eco=D35)
  const filteredGames = useMemo(() => {
    if (!ecoFilter) return games;
    return games.filter(g => g.ecoCode?.toUpperCase() === ecoFilter.toUpperCase());
  }, [games, ecoFilter]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredGames.length / GAMES_PER_PAGE);
  const startIndex = (currentPage - 1) * GAMES_PER_PAGE;
  const endIndex = startIndex + GAMES_PER_PAGE;
  const paginatedGames = useMemo(() => filteredGames.slice(startIndex, endIndex), [filteredGames, startIndex, endIndex]);


  // A champion with written content renders at once; only the table waits for the games.
  const championContent = getChampionContent(name);
  // One page per games collection (2026-12-10): `?game=<rank>` opens the best game over this list.
  const rankKeys = useMemo(() => games.map((g) => g.rank), [games]);
  const { openGame, layer } = useChampionGameLayer({ slug: name, list: 'best-games', keys: rankKeys });

  if (!championContent) return <ChampionNotFound />;

  // A failed load is said in the games table only (GamesLoadError): the written content and the head stay.
  // The written name and reign first (prerender plan D5): built into the page, they must not change when the API's
  // answer arrives (its "1960-1961" against "World Champion 1960-1961" rewrapped the header on a phone, CLS 0.025).
  const pageTitle = championContent?.name || championFullName || name || 'Chess Champion';
  const gameCount = filteredGames.length;
  // Same text as the prerendered HTML (config/champion-route-meta.json); an ECO-filtered
  // view keeps its own title.
  const meta = championRouteMeta('bestGames', pageTitle, name || '');
  const fullTitle = ecoFilter ? `${pageTitle}: ${ecoFilter} Games | Chess Playbook` : meta.title;

  return (
    <>
      {/* In every state (prerender plan D2): withheld while loading, the homepage's defaults took over the head. */}
      <Helmet>
        <title>{fullTitle}</title>
        <meta name="description" content={meta.description} />
        <meta name="keywords" content={meta.keywords} />
        <link rel="canonical" href={`https://www.chessplaybook.com/champions/${name}/best-games`} />

        {/* Open Graph */}
        <meta property="og:title" content={meta.ogTitle} />
        <meta property="og:description" content={meta.ogDescription} />
        <meta property="og:url" content={`https://www.chessplaybook.com/champions/${name}/best-games`} />
        <meta property="og:type" content="website" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={meta.ogTitle} />
        <meta name="twitter:description" content={meta.ogDescription} />

        {/* BreadcrumbList Schema.org */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": "https://www.chessplaybook.com/"
              },
              {
                "@type": "ListItem",
                "position": 2,
                "name": "Champions",
                "item": "https://www.chessplaybook.com/champions/list"
              },
              {
                "@type": "ListItem",
                "position": 3,
                "name": pageTitle,
                "item": `https://www.chessplaybook.com/champions/${name}/best-games`
              }
            ]
          })}
        </script>
      </Helmet>

      <div className="bg-background flex flex-col">
        <div className="py-12 px-4 sm:px-6 lg:px-8 flex-grow">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className={getChampionContent(name) ? 'mb-6' : 'mb-8 px-6'}>
            <div className="flex items-center gap-4 sm:gap-6 mb-3">
            {championContent && <ChampionPortrait slug={name} name={pageTitle} />}
            <div className="min-w-0">
            {/* Says what the page is, not only the name (SEO analysis S4, 2026-12-10). */}
            <h1 className="text-4xl md:text-5xl font-bold text-link mb-2">
              {pageTitle}'s best games
            </h1>
            {(championshipYears || championContent || (name && CHAMPION_PAGES[name])) && (
              <div className="flex flex-wrap items-center gap-3">
                {(championshipYears || championContent) && (
                  <span className="inline-block bg-primary/20 text-link px-4 py-1.5 rounded-full border border-primary/30 text-lg font-semibold">
                    ♔ {championContent?.reign || championshipYears}
                  </span>
                )}
                {/* His own page, where he has one (#654), as a gold button (owner, 2026-12-09: "very visible"). */}
                {name && CHAMPION_PAGES[name] && (
                  <Link to={CHAMPION_PAGES[name]} className="home-btn home-btn-gold" style={{ fontSize: 16 }}>
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                    His story, games and puzzles
                  </Link>
                )}
              </div>
            )}
            </div>
            </div>
            {biography && !getChampionContent(name) && (
              <p className="text-lg text-muted-foreground max-w-4xl mb-4">
                {biography}
              </p>
            )}
            {!championContent && (
              <p className="text-lg text-muted-foreground">
                {games.length} best games available
              </p>
            )}
          </div>
          <BestGamesIntro slug={name} />

        {/* Games Table */}
        <Card className="bg-card border-border">
          <CardHeader className="space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <CardTitle as="h2" className="text-link text-2xl font-normal flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                {/* No count before the games have loaded: the built page (prerender plan D1) said "Best 0 Games". */}
                {ecoFilter
                  ? (loading || error ? `Best Games in ${ecoFilter}` : `${gameCount} Best Games in ${ecoFilter}`)
                  : (loading || error ? 'Best Games' : `Best ${gameCount} Games`)}
              </CardTitle>
              {!ecoFilter && (
                <Link to={`/champions/${name}/games`}>
                  <Button variant="outline" size="sm">
                    View All Games
                  </Button>
                </Link>
              )}
            </div>
            {ecoFilter && (
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Filtered by opening code: <span className="font-medium text-link">{ecoFilter}</span>
                </div>
                <Link to={`/champions/${name}/best-games`}>
                  <Button variant="default" size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                    <Trophy className="w-4 h-4 mr-1" />
                    Best {games.length} Games
                  </Button>
                </Link>
              </div>
            )}
          </CardHeader>
          <CardContent>
            {loading ? (
              <GamesTablePlaceholder pagination="h-9" />
            ) : error ? (
              <GamesTablePlaceholder pagination="h-9" onRetry={() => name && loadBestGames(name)} />
            ) : games.length === 0 ? (
              <div className="text-center py-12">
                <Trophy className="w-16 h-16 text-link mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground text-lg mb-4">
                  Best games coming soon for {championFullName || name}.
                </p>
                <Link to={`/champions/${name}/games`}>
                  <Button variant="outline">
                    View All Games
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full table-fixed min-w-[500px]">
                  <GamesTableHead />
                  <tbody>
                    {paginatedGames.map((game, displayIndex) => {
                    // Find the original index in the full games array for the link
                    const originalIndex = games.findIndex(g => g.id === game.id);

                    // Helper function to format name with proper spacing after comma
                    const formatName = (playerName: string): string => {
                      return playerName.replace(/,(?!\s)/g, ', ');
                    };

                    // Helper function to abbreviate player names for mobile
                    const abbreviateName = (fullName: string): string => {
                      const parts = fullName.split(',').map(p => p.trim());
                      if (parts.length === 2) {
                        // Format: "LastName, FirstName" -> "LastName, F."
                        const firstName = parts[1];
                        return `${parts[0]}, ${firstName.charAt(0)}.`;
                      } else {
                        // Format: "FirstName LastName" -> "LastName, F."
                        const nameParts = fullName.split(' ').map(p => p.trim());
                        if (nameParts.length >= 2) {
                          const lastName = nameParts[nameParts.length - 1];
                          const firstName = nameParts[0];
                          return `${lastName}, ${firstName.charAt(0)}.`;
                        }
                      }
                      return fullName; // Return as-is if format doesn't match
                    };

                    // Extract year from date
                    const getYear = (dateStr?: string): string => {
                      if (!dateStr) return 'N/A';
                      const date = new Date(dateStr);
                      return isNaN(date.getTime()) ? 'N/A' : date.getFullYear().toString();
                    };

                    // Compact result for mobile (e.g., "1-0" -> "1-0", "1/2-1/2" -> "½")
                    const compactResult = game.result === '1/2-1/2' ? '½' : game.result;

                    return (
                      <tr
                        key={`${originalIndex}-${displayIndex}`}
                        className="border-b border-border/50 hover:bg-muted/50 transition-all relative group"
                      >
                        <td className="py-2 px-1 sm:py-3 sm:px-3 text-muted-foreground text-xs sm:text-base group-hover:shadow-[inset_2px_0_0_0_hsl(var(--primary)_/_0.7),inset_0_2px_0_0_hsl(var(--primary)_/_0.7),inset_0_-2px_0_0_hsl(var(--primary)_/_0.7)] group-hover:rounded-l-lg transition-all">{startIndex + displayIndex + 1}</td>
                        <td className="py-2 px-1 sm:py-3 sm:px-3 text-xs sm:text-base group-hover:shadow-[inset_0_2px_0_0_hsl(var(--primary)_/_0.7),inset_0_-2px_0_0_hsl(var(--primary)_/_0.7)] transition-all">
                          <button
                            type="button"
                            onClick={() => openGame(game.rank)}
                            aria-label={`Open ${formatName(game.whitePlayer)} vs ${formatName(game.blackPlayer)}, best game ${game.rank}`}
                            className="text-foreground hover:text-link transition-colors block w-full truncate text-left"
                            title={formatName(game.whitePlayer)}
                          >
                            <span className="sm:hidden">{abbreviateName(game.whitePlayer)}</span>
                            <span className="hidden sm:inline">{formatName(game.whitePlayer)}</span>
                          </button>
                        </td>
                        <td className="py-2 px-1 sm:py-3 sm:px-3 text-xs sm:text-base group-hover:shadow-[inset_0_2px_0_0_hsl(var(--primary)_/_0.7),inset_0_-2px_0_0_hsl(var(--primary)_/_0.7)] transition-all">
                          <button
                            type="button"
                            onClick={() => openGame(game.rank)}
                            aria-label={`Open ${formatName(game.whitePlayer)} vs ${formatName(game.blackPlayer)}, best game ${game.rank}`}
                            className="text-foreground hover:text-link transition-colors block w-full truncate text-left"
                            title={formatName(game.blackPlayer)}
                          >
                            <span className="sm:hidden">{abbreviateName(game.blackPlayer)}</span>
                            <span className="hidden sm:inline">{formatName(game.blackPlayer)}</span>
                          </button>
                        </td>
                        <td className="py-2 px-1 sm:py-3 sm:px-3 text-xs sm:text-base group-hover:shadow-[inset_0_2px_0_0_hsl(var(--primary)_/_0.7),inset_0_-2px_0_0_hsl(var(--primary)_/_0.7)] transition-all">
                          <span
                            className={`
                              ${game.result === '1-0' ? 'text-win' : ''}
                              ${game.result === '0-1' ? 'text-loss' : ''}
                              ${game.result === '1/2-1/2' ? 'text-muted-foreground' : ''}
                            `}
                          >
                            <span className="sm:hidden">{compactResult}</span>
                            <span className="hidden sm:inline">{game.result}</span>
                          </span>
                        </td>
                        <td className="py-2 px-1 sm:py-3 sm:px-3 text-muted-foreground text-xs sm:text-base group-hover:shadow-[inset_0_2px_0_0_hsl(var(--primary)_/_0.7),inset_0_-2px_0_0_hsl(var(--primary)_/_0.7)] transition-all">{getYear(game.date)}</td>
                        <td className="py-2 px-1 sm:py-3 sm:px-3 text-muted-foreground truncate text-xs sm:text-base group-hover:shadow-[inset_-2px_0_0_0_hsl(var(--primary)_/_0.7),inset_0_2px_0_0_hsl(var(--primary)_/_0.7),inset_0_-2px_0_0_hsl(var(--primary)_/_0.7)] group-hover:rounded-r-lg transition-all">
                          {game.event || 'N/A'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            )}

            {/* Pagination */}
            {games.length > GAMES_PER_PAGE && (
              <div className="mt-6 flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-muted-foreground px-4">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
        <GameReviewInvite className="mt-4 text-center" />
        {!ecoFilter && <BestGamesDetails slug={name} />}
        </div>
      </div>
      </div>
      {layer}
    </>
  );
};

export default BestGames;
