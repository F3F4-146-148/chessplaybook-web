/**
 * Save a game (#898), an icon beside Copy and Download. One press saves it into the collection used last (the first
 * one, "Saved games", made by the server); the menu that opens then says where it is and moves it, makes a new
 * collection, or removes it. Free up to 20 games: past them the menu says so and offers Premium (owner, 2026-12-13).
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Loader2, Plus, Trash2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { logGA4Event } from '@/services/analytics';
import {
  createCollection, deleteSavedGame, lastCollectionId, loadSavedGames, onSavedGamesChange, rememberCollection,
  saveGame, updateSavedGame, type SaveSource, type SavedGamesList,
} from './savedGamesApi';

export function SaveGameButton({ pgn, source, savedId: initialId = null, lastPly, onSaved, surface }: {
  pgn: () => string;
  source: SaveSource;
  /** The game's saved id when it was opened from Saved games. */
  savedId?: string | null;
  /** Half-moves played now, kept as the move left. */
  lastPly?: () => number;
  onSaved?: (id: string | null) => void;
  surface: 'game_review' | 'analysis';
}) {
  const [savedId, setSavedId] = useState<string | null>(initialId);
  const [collectionId, setCollectionId] = useState<string | null>(null);
  const [list, setList] = useState<SavedGamesList | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [limitHit, setLimitHit] = useState(false);
  const [failed, setFailed] = useState(false);
  const [newName, setNewName] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => onSavedGamesChange(setList), []);
  useEffect(() => { setSavedId(initialId); }, [initialId]);
  /* A game opened from Saved games: which collection it is in, for the menu. */
  useEffect(() => {
    if (!savedId) return;
    void loadSavedGames().then((l) => {
      if (!l) return;
      setList(l);
      setCollectionId(l.games.find((g) => g.id === savedId)?.collectionId ?? null);
    });
  }, [savedId]);

  const setSaved = (id: string | null) => { setSavedId(id); onSaved?.(id); };

  const press = async () => {
    if (savedId) { setOpen(true); return; }
    setBusy(true); setFailed(false); setLimitHit(false);
    const known = await loadSavedGames();
    const last = lastCollectionId();
    const into = known?.collections.some((c) => c.id === last) ? last! : undefined;
    const r = await saveGame({ pgn: pgn(), source, collectionId: into, lastPly: lastPly?.() });
    /* The list with the collection's name before the menu opens, so it says where the game went. */
    const fresh = await loadSavedGames(true);
    if (fresh) setList(fresh);
    setBusy(false);
    setOpen(true);
    if (r.ok) {
      setSaved(r.data.id);
      setCollectionId(r.data.collectionId);
      rememberCollection(r.data.collectionId);
      if (!r.data.existing) logGA4Event({ name: 'game_saved', params: { surface } });
    } else if (r.ok === false && r.status === 402) {
      setLimitHit(true);
      logGA4Event({ name: 'game_save_limit', params: { surface } });
    } else {
      setFailed(true);
    }
  };

  const moveTo = async (id: string) => {
    if (!savedId || id === collectionId) return;
    setBusy(true);
    const r = await updateSavedGame(savedId, { collectionId: id });
    setBusy(false);
    if (r.ok) { setCollectionId(id); rememberCollection(id); } else setFailed(true);
  };

  const addCollection = async () => {
    const name = newName.trim();
    if (!name) return;
    setBusy(true);
    const r = await createCollection(name);
    setBusy(false);
    if (!r.ok) { setFailed(true); return; }
    setNewName('');
    await moveTo(r.data.id);
  };

  const remove = async () => {
    if (!savedId) return;
    setBusy(true);
    const r = await deleteSavedGame(savedId);
    setBusy(false);
    if (r.ok) { setSaved(null); setCollectionId(null); setOpen(false); } else setFailed(true);
  };

  const btn = 'inline-flex items-center justify-center rounded p-[0.25em] -m-[0.25em] text-link hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  const icon = 'h-[1.25em] w-[1.25em]';
  const collections = list?.collections ?? [];
  const here = collections.find((c) => c.id === collectionId);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className={btn} onClick={(e) => { e.preventDefault(); void press(); }} disabled={busy}
          title={savedId ? 'Saved' : 'Save game'} aria-label={savedId ? 'Saved: change or remove' : 'Save game'} data-save-game>
          {busy ? <Loader2 aria-hidden className={`${icon} animate-spin`} />
            : savedId ? <BookmarkCheck aria-hidden className={icon} /> : <Bookmark aria-hidden className={icon} />}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 text-sm normal-case tracking-normal" data-save-menu>
        {limitHit ? (
          <div className="flex flex-col gap-2">
            <p>Your free plan keeps 20 saved games. Premium keeps all of them.</p>
            <p className="text-muted-foreground">Or remove a game you no longer need from Saved games.</p>
            <Link to="/premium" className="font-medium text-link underline-offset-2 hover:underline" onClick={() => setOpen(false)}>See Premium</Link>
          </div>
        ) : failed && !savedId ? (
          <p>The game could not be saved. Try again.</p>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="font-medium">{here ? `Saved in ${here.name}` : 'Saved'}</p>
            {collections.length > 1 && (
              <div className="flex flex-col gap-1" role="group" aria-label="Move to">
                <span className="text-xs text-muted-foreground">Move to</span>
                {collections.filter((c) => c.id !== collectionId).map((c) => (
                  <button key={c.id} type="button" onClick={() => void moveTo(c.id)} disabled={busy}
                    className="rounded px-2 py-1 text-left hover:bg-muted">{c.name}</button>
                ))}
              </div>
            )}
            <form className="flex gap-1" onSubmit={(e) => { e.preventDefault(); void addCollection(); }}>
              <label htmlFor="save-new-collection" className="sr-only">New collection</label>
              <input id="save-new-collection" ref={nameRef} value={newName} maxLength={60} onChange={(e) => setNewName(e.target.value)}
                placeholder="New collection" className="min-w-0 flex-1 rounded border border-border bg-background px-2 py-1" />
              <button type="submit" disabled={busy || !newName.trim()} aria-label="Make the collection and move the game there"
                className="inline-flex items-center rounded border border-border px-2 disabled:opacity-50"><Plus className="h-4 w-4" aria-hidden /></button>
            </form>
            {failed && <p className="text-destructive">That did not work. Try again.</p>}
            <button type="button" onClick={() => void remove()} disabled={busy}
              className="inline-flex items-center gap-1 self-start text-muted-foreground hover:text-foreground">
              <Trash2 className="h-4 w-4" aria-hidden />Remove from saved games
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
