/**
 * The player's saved games (#898), to reopen one on the move left. A row per game, newest first, filtered by
 * collection; a game can be removed from here (the free plan keeps 20, so making room must be easy).
 *
 * Collections are managed here too (owner, 2026-12-13): a new one, and the chosen one renamed or deleted. Deleting a
 * collection always asks first (owner, 2026-12-13), naming its games' count when it holds any; they go with it.
 */
import { useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { logGA4Event } from '@/services/analytics';
import {
  createCollection, deleteCollection, deleteSavedGame, loadSavedGames, onSavedGamesChange, openSavedGame, renameCollection,
  type SavedCollection, type SavedGameSummary, type SavedGamesList as List,
} from './savedGamesApi';

export interface OpenedSavedGame { id: string; pgn: string; lastPly: number; source: string }

export function SavedGamesList({ onOpen, surface }: { onOpen: (game: OpenedSavedGame) => void; surface: 'game_review' | 'analysis' }) {
  const [list, setList] = useState<List | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<string | null>(null);
  const [opening, setOpening] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  useEffect(() => {
    let live = true;
    const off = onSavedGamesChange((l) => { if (live) setList(l); });
    void loadSavedGames(true).then((l) => { if (!live) return; if (l) setList(l); else setFailed(true); });
    return () => { live = false; off(); };
  }, []);

  const open = async (g: SavedGameSummary) => {
    setOpening(g.id);
    const r = await openSavedGame(g.id);
    setOpening(null);
    if (!r.ok) { setFailed(true); return; }
    logGA4Event({ name: 'saved_game_opened', params: { surface } });
    onOpen({ id: g.id, pgn: r.data.game.pgn, lastPly: r.data.game.lastPly, source: r.data.game.source });
  };

  if (failed && !list) return <p className="game-review-text">Your saved games could not be loaded. Try again in a moment.</p>;
  if (!list) return <p className="game-review-text inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Loading your saved games</p>;
  if (!list.games.length) {
    return <p className="game-review-text">No saved games yet. Open a game and press the bookmark beside Copy and Download to keep it here.</p>;
  }

  const names = new Map(list.collections.map((c) => [c.id, c.name]));
  const shown = filter ? list.games.filter((g) => g.collectionId === filter) : list.games;

  return (
    <div className="player-games">
      <div className="player-games-sites saved-games-collections" role="radiogroup" aria-label="Collection">
        {[{ id: null as string | null, name: 'All' }, ...list.collections].map((c) => (
          <button key={c.id ?? 'all'} type="button" role="radio" aria-checked={filter === c.id}
            className={`player-games-site${filter === c.id ? ' is-on' : ''}`} onClick={() => setFilter(c.id)}>{c.name}</button>
        ))}
        <NewCollection onMade={setFilter} />
      </div>
      {filter && (() => {
        const chosen = list.collections.find((c) => c.id === filter);
        return chosen ? <CollectionTools key={chosen.id} collection={chosen} onDeleted={() => setFilter(null)} /> : null;
      })()}
      <ul className="player-games-list">
        {shown.map((g) => (
          confirming === g.id ? (
            <li key={g.id} className="saved-games-confirm" role="alert">
              <p className="game-review-text">Remove {g.white ?? '?'} vs {g.black ?? '?'} from saved games?</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="home-btn saved-games-danger" disabled={removing}
                  onClick={() => { setRemoving(true); void deleteSavedGame(g.id).finally(() => { setRemoving(false); setConfirming(null); }); }}>
                  Remove
                </button>
                <button type="button" className="home-btn home-btn-gold-line" onClick={() => setConfirming(null)} disabled={removing}>Keep it</button>
              </div>
            </li>
          ) : (
          <li key={g.id} className="saved-games-item">
            <button type="button" className="player-games-row" onClick={() => void open(g)} disabled={opening !== null}>
              <span className="player-games-line">
                <span className="player-games-opponent">{g.white ?? '?'} vs {g.black ?? '?'}</span>
                {g.result && <span className="player-games-date">{g.result}</span>}
              </span>
              <span className="player-games-detail">
                {[names.get(g.collectionId), g.playedOn?.replace(/\./g, '-'), g.lastPly ? `left at move ${Math.ceil(g.lastPly / 2)}` : null]
                  .filter(Boolean).join(' · ')}
              </span>
            </button>
            <button type="button" className="saved-games-remove" aria-label={`Remove ${g.white ?? '?'} vs ${g.black ?? '?'} from saved games`}
              onClick={() => setConfirming(g.id)} disabled={opening !== null}>
              {opening === g.id ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Trash2 className="h-4 w-4" aria-hidden />}
            </button>
          </li>
          )
        ))}
      </ul>
    </div>
  );
}

/** A new collection, from a chip at the end of the row. */
function NewCollection({ onMade }: { onMade: (id: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!editing) {
    return (
      <button type="button" className="player-games-site inline-flex items-center gap-1" onClick={() => setEditing(true)}>
        <Plus className="h-4 w-4" aria-hidden />New collection
      </button>
    );
  }
  const make = async () => {
    if (!name.trim()) return;
    setBusy(true);
    const r = await createCollection(name.trim());
    setBusy(false);
    if (r.ok) { setEditing(false); setName(''); setError(null); onMade(r.data.id); } else setError('That did not work. Try again.');
  };
  return (
    <form className="saved-games-name" onSubmit={(e) => { e.preventDefault(); void make(); }}>
      <label htmlFor="saved-new-collection" className="sr-only">New collection's name</label>
      <input id="saved-new-collection" autoFocus value={name} maxLength={60} onChange={(e) => setName(e.target.value)}
        placeholder="Collection name" className="game-review-input player-games-username" />
      <button type="submit" className="home-btn home-btn-gold" disabled={busy || !name.trim()}>Make it</button>
      <button type="button" className="home-btn home-btn-gold-line" onClick={() => { setEditing(false); setError(null); }}>Cancel</button>
      {error && <p role="alert" className="game-review-error">{error}</p>}
    </form>
  );
}

/** The chosen collection: rename it, or delete it (always asking first). */
function CollectionTools({ collection, onDeleted }: { collection: SavedCollection; onDeleted: () => void }) {
  const [mode, setMode] = useState<'idle' | 'rename' | 'confirm'>('idle');
  const [name, setName] = useState(collection.name);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const rename = async () => {
    const next = name.trim();
    if (!next || next === collection.name) { setMode('idle'); return; }
    setBusy(true);
    const r = await renameCollection(collection.id, next);
    setBusy(false);
    if (r.ok) { setMode('idle'); setError(null); }
    else setError(r.ok === false && r.status === 409 ? 'You already have a collection with that name.' : 'That did not work. Try again.');
  };
  const remove = async () => {
    setBusy(true);
    const r = await deleteCollection(collection.id, collection.games > 0);
    setBusy(false);
    if (r.ok) onDeleted(); else setError('That did not work. Try again.');
  };

  if (mode === 'rename') {
    return (
      <form className="saved-games-name" onSubmit={(e) => { e.preventDefault(); void rename(); }}>
        <label htmlFor="saved-rename-collection" className="sr-only">New name for {collection.name}</label>
        <input id="saved-rename-collection" autoFocus value={name} maxLength={60} onChange={(e) => { setName(e.target.value); setError(null); }}
          className="game-review-input player-games-username" />
        <button type="submit" className="home-btn home-btn-gold" disabled={busy || !name.trim()}>Save</button>
        <button type="button" className="home-btn home-btn-gold-line" onClick={() => { setMode('idle'); setName(collection.name); setError(null); }}>Cancel</button>
        {error && <p role="alert" className="game-review-error">{error}</p>}
      </form>
    );
  }
  if (mode === 'confirm') {
    return (
      <div className="saved-games-confirm" role="alert">
        <p className="game-review-text">
          {collection.games > 0
            ? `Delete ${collection.name} and its ${collection.games} ${collection.games === 1 ? 'game' : 'games'}?`
            : `Delete ${collection.name}?`}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="home-btn saved-games-danger" onClick={() => void remove()} disabled={busy}>Delete</button>
          <button type="button" className="home-btn home-btn-gold-line" onClick={() => setMode('idle')} disabled={busy}>Keep it</button>
        </div>
        {error && <p className="game-review-error">{error}</p>}
      </div>
    );
  }
  return (
    <div className="saved-games-tools">
      <button type="button" onClick={() => setMode('rename')}><Pencil className="h-4 w-4" aria-hidden />Rename</button>
      <button type="button" onClick={() => setMode('confirm')} disabled={busy}>
        <Trash2 className="h-4 w-4" aria-hidden />Delete
      </button>
      {error && <p role="alert" className="game-review-error">{error}</p>}
    </div>
  );
}
