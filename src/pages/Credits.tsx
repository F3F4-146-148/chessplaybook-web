import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";
import SeoHead from '@/components/SeoHead';
import { HOME_PORTRAIT_OVERRIDES, PLAYER_PORTRAIT_CREDITS, PORTRAIT_CREDITS } from '@/config/championPortraits';
import { CARLSEN_PHOTO_CREDITS } from '@/features/champions/zone/content/carlsen/photoCredits';
import { SINDAROV_PHOTO_CREDITS } from '@/features/champions/zone/content/sindarov/photoCredits';
import { TATA_STEEL_PHOTO_CREDITS } from '@/features/tata-steel/photoCredits';
import { TATA_STEEL_CHESS_INDIA } from '@/features/events/data/tata-steel-chess-india';
import { HOME_V2_LIVE } from '@/design/designFlags';

const Credits = () => {
  return (
    <>
      <SeoHead routeKey="credits">
        {/* Open Graph */}

        {/* Twitter */}
      </SeoHead>

      <div className="bg-background flex flex-col">
        <div className="flex-1">
          <div className="container max-w-4xl mx-auto px-4 py-12">
            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="font-playfair text-4xl md:text-5xl font-bold mb-4">
                Credits & Attribution
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Chess Playbook is made possible by the incredible work of organizations,
                open-source projects, and the global chess community.
              </p>
            </div>

            {/* Credits Cards */}
            <div className="space-y-6">
              {/* Lichess */}
              <Card>
                <CardHeader>
                  <CardTitle as="h2" className="flex items-center gap-2">
                    <img
                      src="https://lichess.org/assets/logo/lichess-favicon-512.png"
                      alt="Lichess"
                      className="w-6 h-6"
                    />
                    Lichess.org
                  </CardTitle>
                  <CardDescription>
                    Free, Open-Source Chess Platform
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    Lichess is a free, open-source chess server powered entirely by donations and volunteers.
                    Much of this site is built on what Lichess shares.
                  </p>

                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm">What we use from Lichess:</h3>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      <li>Our puzzles, from the Lichess puzzle database (public domain, CC0)</li>
                      <li>Chessground, the chessboard, and chessops, the chess rules (GPL-3.0)</li>
                      <li>Live tournament broadcasts and game streams</li>
                      <li>Game import on the analysis page</li>
                    </ul>
                  </div>

                  <div className="pt-2">
                    <a
                      href="https://lichess.org"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-link hover:underline"
                    >
                      Visit Lichess.org
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </CardContent>
              </Card>

              {/* Our own source (#48). Chessground and chessops are GPL, so the
                  site's code is published under the GPL too. */}
              <Card id="source">
                <CardHeader>
                  <CardTitle as="h2">This Website's Code</CardTitle>
                  <CardDescription>
                    Free Software Under the GPL
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    The code of this website is free software under the GNU General Public License, version 3.
                    You can read it, copy it and change it.
                  </p>
                  <div className="pt-2">
                    <a
                      href="https://github.com/F3F4-146-148/chessplaybook-web"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-link hover:underline"
                    >
                      Read the source on GitHub
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </CardContent>
              </Card>

              {/* FIDE */}
              <Card>
                <CardHeader>
                  <CardTitle as="h2">FIDE</CardTitle>
                  <CardDescription>
                    World Chess Federation
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    The Fédération Internationale des Échecs (FIDE) is the international governing body
                    of chess. We source official tournament data, world championship information, and
                    player rankings from FIDE.
                  </p>
                  <p className="text-muted-foreground">
                    The photo of the World Cup 2025 trophy, shown when the FIDE World Cup 2025 page is shared, is by
                    Michal Walusza for FIDE (FIDE World Cup Goa 2025, the opening ceremony,{' '}
                    <a
                      href="https://www.flickr.com/photo.gne?id=54891491437"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link hover:underline"
                    >
                      on FIDE's Flickr
                    </a>
                    ). We cropped and resized it.
                  </p>
                  <p className="text-muted-foreground">
                    The photo of the Howrah Bridge on the Tata Steel Chess India page is by Avikguru (<a href="https://commons.wikimedia.org/wiki/File:Howrah_Bridge_at_night.jpg" target="_blank" rel="noopener noreferrer" className="text-link hover:underline">Wikimedia Commons</a>,{' '}
                    <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer" className="text-link hover:underline">CC BY 3.0</a>). We cropped and resized it.
                  </p>
                  <p className="text-muted-foreground">
                    The photos of the players on the same page are from Wikimedia Commons. We resized them, and those made from a CC BY-SA photo are shared under the same licence.
                  </p>
                  <ul className="space-y-2 text-sm">
                    {(TATA_STEEL_CHESS_INDIA.story ?? []).flatMap((part) => part.photo ?? []).map((photo) => (
                      <li key={photo.src} className="flex flex-wrap gap-x-2 gap-y-0.5 text-muted-foreground">
                        <span className="font-semibold text-foreground">{photo.alt}</span>
                        <span>Photo: {photo.credit}</span>
                        <a href={photo.licenceUrl} target="_blank" rel="noopener noreferrer" className="text-link hover:underline">{photo.licence}</a>
                        <a href={photo.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-link hover:underline">Source<ExternalLink className="w-3 h-3" aria-hidden="true" /></a>
                      </li>
                    ))}
                  </ul>
                  <p className="text-muted-foreground">
                    The photo of the Bosphorus on the World Rapid and Blitz Championship 2026 page is by SegLig (
                    <a
                      href="https://commons.wikimedia.org/wiki/File:Istanbul_skyline_01.jpg"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link hover:underline"
                    >
                      Wikimedia Commons
                    </a>
                    ,{' '}
                    <a
                      href="https://creativecommons.org/licenses/by/4.0/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link hover:underline"
                    >
                      CC BY 4.0
                    </a>
                    ). We cropped and resized it.
                  </p>

                  <div className="pt-2">
                    <a
                      href="https://www.fide.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-link hover:underline"
                    >
                      Visit FIDE.com
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </CardContent>
              </Card>

              {/* Stockfish */}
              <Card>
                <CardHeader>
                  <CardTitle as="h2">Stockfish</CardTitle>
                  <CardDescription>
                    Open-Source Chess Engine
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    Stockfish is a free, open-source chess engine and one of the strongest in the world.
                    We use Stockfish 18 to provide real-time game analysis, position evaluation,
                    and suggested moves for desktop users.
                  </p>

                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm">Analysis Features:</h3>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      <li>Real-time position evaluation</li>
                      <li>Multi-PV analysis (multiple best moves)</li>
                      <li>Mate detection and move counting</li>
                      <li>Win-Draw-Loss probability calculations</li>
                    </ul>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    Stockfish is licensed under the GNU General Public License, version 3. The engine your browser
                    runs is Stockfish.js 18 (npm package stockfish 18.0.7), shipped with{' '}
                    <a href="/stockfish/Copying.txt" className="text-link hover:underline">its licence</a>.
                  </p>

                  <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2">
                    <a
                      href="https://stockfishchess.org"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-link hover:underline"
                    >
                      Visit Stockfishchess.org
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <a
                      href="https://github.com/nmrugg/stockfish.js"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-link hover:underline"
                    >
                      Stockfish.js source
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </CardContent>
              </Card>

              {/* Leela Chess Zero */}
              <Card>
                <CardHeader>
                  <CardTitle as="h2">Leela Chess Zero (Lc0)</CardTitle>
                  <CardDescription>
                    Neural Network Chess Engine
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    Leela Chess Zero is a free, open-source neural network chess engine inspired by
                    AlphaZero. We use the Lc0 engine to analyze and evaluate the quality of games played
                    by World Chess Champions, enabling us to identify and feature the top 100 highest-quality
                    games in history.
                  </p>

                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm">What we use Lc0 for:</h3>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      <li>Game quality analysis and scoring</li>
                      <li>Identifying the most brilliant games by World Champions</li>
                      <li>Curating the top 100 games by objective quality metrics</li>
                      <li>Deep neural network-based position evaluation</li>
                    </ul>
                  </div>

                  <div className="pt-2">
                    <a
                      href="https://lczero.org"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-link hover:underline"
                    >
                      Visit Lczero.org
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </CardContent>
              </Card>

              {/* PGN Format */}
              <Card>
                <CardHeader>
                  <CardTitle as="h2">PGN Format</CardTitle>
                  <CardDescription>
                    Portable Game Notation
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    The Portable Game Notation (PGN) is a standard plain text format for recording
                    chess games, developed by Steven J. Edwards. All games on Chess Playbook are
                    stored and processed using the PGN standard.
                  </p>

                  <div className="pt-2">
                    <a
                      href="https://en.wikipedia.org/wiki/Portable_Game_Notation"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-link hover:underline"
                    >
                      Learn about PGN Format
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </CardContent>
              </Card>

              {/* Historical Game Data */}
              <Card>
                <CardHeader>
                  <CardTitle as="h2">Historical Game Data</CardTitle>
                  <CardDescription>
                    World Chess Champions' Games
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    The champions' games come from the free player collections at{' '}
                    <a
                      href="https://www.pgnmentor.com/files.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link hover:underline"
                    >
                      PGN Mentor
                    </a>
                    . We are grateful to the chess community for preserving and sharing these legendary games.
                  </p>
                  <p className="text-muted-foreground">
                    Javokhir Sindarov's games come from{' '}
                    <a
                      href="https://theweekinchess.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link hover:underline"
                    >
                      The Week in Chess (TWIC)
                    </a>
                    , by Mark Crowther.
                  </p>

                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm">Featured Champions:</h3>
                    <p className="text-sm text-muted-foreground">
                      19 World Chess Champions from Wilhelm Steinitz (1886) to Javokhir Sindarov (2026)
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Champion portraits (#68). CC BY and CC BY-SA require the author
                  and the licence to be shown, and the changes to be stated. */}
              <Card id="portraits">
                <CardHeader>
                  <CardTitle as="h2">Player Portraits</CardTitle>
                  <CardDescription>
                    Photos from Wikimedia Commons
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    We cropped each photo, removed the background and turned it black and white.
                    Portraits made from a CC BY-SA photo are shared under the same licence.
                  </p>
                  {/* The design v2 homepage's portraits (redesign plan C7): the changes stated, and the one
                      different photo credited, while that homepage is on. */}
                  {HOME_V2_LIVE && (
                    <p className="text-muted-foreground">
                      On the homepage we crop the same photos as rectangles, put them on a dark backdrop and tone them
                      sepia. The homepage photo of Viswanathan Anand is a different one, from 2016.
                    </p>
                  )}
                  <ul className="space-y-2 text-sm">
                    {[...PORTRAIT_CREDITS, ...PLAYER_PORTRAIT_CREDITS, ...(HOME_V2_LIVE ? HOME_PORTRAIT_OVERRIDES.map((c) => ({ ...c, champion: `${c.champion} (homepage)` })) : [])].map((credit) => (
                      <li key={credit.champion} className="flex flex-wrap gap-x-2 gap-y-0.5 text-muted-foreground">
                        <span className="font-semibold text-foreground">
                          {credit.champion}{credit.year ? `, ${credit.year}` : ''}
                        </span>
                        <span>Photo: {credit.author}</span>
                        <span>
                          {credit.licenceUrl ? (
                            <a href={credit.licenceUrl} target="_blank" rel="noopener noreferrer" className="text-link hover:underline">
                              {credit.licence}
                            </a>
                          ) : credit.licence}
                        </span>
                        <a href={credit.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-link hover:underline">
                          Source
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Magnus Carlsen's page (#654 D8): its photos, cropped, credited here and under each story photo. */}
              <Card id="carlsen-photos">
                <CardHeader>
                  <CardTitle as="h2">Magnus Carlsen's Page</CardTitle>
                  <CardDescription>
                    Photos from Wikimedia Commons
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    We cropped and resized these photos, and darkened the Dubai 2021 photo behind the match score. Those made from a CC BY-SA photo are shared under the same licence.
                  </p>
                  <ul className="space-y-2 text-sm">
                    {CARLSEN_PHOTO_CREDITS.map((credit) => (
                      <li key={credit.champion} className="flex flex-wrap gap-x-2 gap-y-0.5 text-muted-foreground">
                        <span className="font-semibold text-foreground">{credit.champion}</span>
                        <span>Photo: {credit.author}</span>
                        <span>
                          {credit.licenceUrl ? (
                            <a href={credit.licenceUrl} target="_blank" rel="noopener noreferrer" className="text-link hover:underline">
                              {credit.licence}
                            </a>
                          ) : credit.licence}
                        </span>
                        <a href={credit.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-link hover:underline">
                          Source
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* The Tata Steel history page (#991): archive photos from Commons and the tournament's press photos. */}
              <Card id="tata-steel-photos">
                <CardHeader>
                  <CardTitle as="h2">The Tata Steel History Page</CardTitle>
                  <CardDescription>
                    Photos from Wikimedia Commons and the Tata Steel Chess Tournament
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    We resized these photos. The archive photos are mostly from the Dutch National Archive (Anefo). The tournament's own photos are its press photos, used with the photographer's credit as the tournament asks.
                  </p>
                  <ul className="space-y-2 text-sm">
                    {TATA_STEEL_PHOTO_CREDITS.map((credit) => (
                      <li key={credit.champion} className="flex flex-wrap gap-x-2 gap-y-0.5 text-muted-foreground">
                        <span className="font-semibold text-foreground">{credit.champion}</span>
                        <span>Photo: {credit.author}</span>
                        <span>
                          {credit.licenceUrl ? (
                            <a href={credit.licenceUrl} target="_blank" rel="noopener noreferrer" className="text-link hover:underline">
                              {credit.licence}
                            </a>
                          ) : credit.licence}
                        </span>
                        <a href={credit.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-link hover:underline">
                          Source
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Javokhir Sindarov's page (W4 D7): FIDE's press photos and Commons photos, credited here and under each episode. */}
              <Card id="sindarov-photos">
                <CardHeader>
                  <CardTitle as="h2">Javokhir Sindarov's Page</CardTitle>
                  <CardDescription>
                    Photos from FIDE and Wikimedia Commons
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    We cropped and resized these photos, and darkened the game 12 photo behind the match score. Those made from a CC BY-SA photo are shared under the same licence.
                  </p>
                  <ul className="space-y-2 text-sm">
                    {SINDAROV_PHOTO_CREDITS.map((credit) => (
                      <li key={credit.champion} className="flex flex-wrap gap-x-2 gap-y-0.5 text-muted-foreground">
                        <span className="font-semibold text-foreground">{credit.champion}</span>
                        <span>Photo: {credit.author}</span>
                        <span>
                          {credit.licenceUrl ? (
                            <a href={credit.licenceUrl} target="_blank" rel="noopener noreferrer" className="text-link hover:underline">
                              {credit.licence}
                            </a>
                          ) : credit.licence}
                        </span>
                        <a href={credit.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-link hover:underline">
                          Source
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Game 6's recap title (owner, 2026-11-30): OpenMoji's dragon, CC BY-SA 4.0, used unchanged. */}
              <Card id="icons">
                <CardHeader>
                  <CardTitle as="h2">Icons</CardTitle>
                  <CardDescription>OpenMoji</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    The dragon in the title of the World Championship game 6 recap is the "dragon" emoji from{' '}
                    <a href="https://openmoji.org/" target="_blank" rel="noopener noreferrer" className="text-link hover:underline">OpenMoji</a>,
                    the open-source emoji project, used unchanged under the{' '}
                    <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer" className="text-link hover:underline">CC BY-SA 4.0</a>{' '}
                    licence.
                  </p>
                </CardContent>
              </Card>

              {/* The design v2 homepage's photo (redesign plan C7), while that homepage is on. */}
              {HOME_V2_LIVE && (
                <Card id="homepage-image">
                  <CardHeader>
                    <CardTitle as="h2">Homepage Image</CardTitle>
                    <CardDescription>Made for Chess Playbook</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      The homepage picture is an AI image that our co-founder made with ChatGPT.
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Technology Stack */}
              <Card>
                <CardHeader>
                  <CardTitle as="h2">Technology Stack</CardTitle>
                  <CardDescription>
                    Open-Source Technologies
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground">
                    Chess Playbook is built with modern open-source technologies:
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <h3 className="font-semibold text-sm mb-2">Frontend</h3>
                      <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                        <li>React + TypeScript</li>
                        <li>Vite</li>
                        <li>Tailwind CSS</li>
                        <li>shadcn/ui</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm mb-2">Infrastructure</h3>
                      <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                        <li>AWS S3 + CloudFront</li>
                        <li>AWS SES (Email)</li>
                        <li>Google Analytics 4</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Thank You */}
              <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                <CardHeader>
                  <CardTitle as="h2">Thank You</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    We extend our deepest gratitude to all the organizations, developers, and chess
                    enthusiasts who make projects like Chess Playbook possible. The open-source
                    community and the spirit of sharing knowledge continue to inspire us.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

      </div>
    </>
  );
};

export default Credits;
