'use client';
import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/store/gameStore';
import { ALL_TILES, tileId, isBalak } from '@/domain/domino/tiles';
import { Tile } from '@/domain/domino/types';
import { DominoGrid } from '@/components/domino/DominoGrid';
import { DominoTile } from '@/components/domino/DominoTile';
import { Button } from '@/components/ui/Button';
import { triggerHaptic } from '@/lib/haptics';
import { Shuffle } from 'lucide-react';

function pipTotal(tiles: Tile[]): number {
  return tiles.reduce((s, t) => s + t.a + t.b, 0);
}

function countBalak(tiles: Tile[]): number {
  return tiles.filter(isBalak).length;
}

function generateGoodHand(maxTries: number = 500): Tile[] {
  for (let i = 0; i < maxTries; i++) {
    const shuffled = [...ALL_TILES].sort(() => Math.random() - 0.5);
    const hand = shuffled.slice(0, 7);
    if (countBalak(hand) < 3 && pipTotal(hand) < 28) {
      return hand;
    }
  }
  // fallback: any random
  const shuffled = [...ALL_TILES].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 7);
}

export default function HandPage() {
  const router = useRouter();
  const config = useGameStore((s) => s.config);
  const setMyHand = useGameStore((s) => s.setMyHand);
  const [selected, setSelected] = useState<Tile[]>([]);

  const max = config.cardsPerPlayer;
  const selectedIds = new Set(selected.map(tileId));

  // Is current selection bad?
  const handStats = useMemo(() => {
    if (selected.length < max) return null;
    return {
      balaks: countBalak(selected),
      pip: pipTotal(selected),
      isBad: countBalak(selected) >= 3 || pipTotal(selected) >= 28,
    };
  }, [selected, max]);

  const toggle = useCallback((tile: Tile) => {
    const id = tileId(tile);
    triggerHaptic();
    setSelected((prev) => {
      if (prev.some((t) => tileId(t) === id)) {
        return prev.filter((t) => tileId(t) !== id);
      }
      if (prev.length >= max) return prev;
      return [...prev, tile];
    });
  }, [max]);

  const undoLast = () => setSelected((prev) => prev.slice(0, -1));
  const clearAll = () => {
    if (selected.length >= 3 && !confirm('Hapus semua kartu yang dipilih?')) return;
    setSelected([]);
  };

  const randomPick = () => {
    const hand = generateGoodHand();
    setSelected(hand);
  };

  const proceed = () => {
    setMyHand(selected);
    router.push('/setup/turn');
  };

  return (
    <div className="flex flex-col min-h-[100dvh]">
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-[var(--bg)] p-4 border-b border-[var(--divider)]">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold">Pilih kartu Anda</h2>
          <span className="text-sm font-semibold text-[var(--accent)]">{selected.length} / {max}</span>
        </div>
        {/* Progress bar */}
        <div className="h-1 bg-[var(--surface-2)] rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-150"
            style={{ width: `${(selected.length / max) * 100}%` }}
          />
        </div>
        {/* Random pick button */}
        <button
          onClick={randomPick}
          className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded-[var(--r-button)] bg-[var(--surface-2)] text-sm text-[var(--text-secondary)] active:bg-[var(--surface-3)] transition-colors"
        >
          <Shuffle size={14} />
          Acak kartu (hindari kartu buruk)
        </button>
      </div>

      {/* Bad hand warning */}
      {handStats?.isBad && (
        <div className="mx-4 mt-3 px-3 py-2 rounded-[var(--r-tile)] bg-yellow-950/30 border border-[var(--warning)] text-xs text-[var(--warning)]">
          ⚠ Kartu berat — {handStats.balaks} balak, {handStats.pip} pip total.
          Disarankan untuk mengacak ulang.
        </div>
      )}

      {/* Grid */}
      <div className="flex-1 overflow-y-auto pb-44">
        <DominoGrid
          tiles={ALL_TILES}
          selected={selectedIds}
          maxSelect={max}
          onToggle={toggle}
        />
      </div>

      {/* Selected tray + footer */}
      <div className="sticky bottom-0 bg-[var(--bg)] border-t border-[var(--divider)]" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
        {selected.length > 0 && (
          <div className="px-3 py-2 border-b border-[var(--divider)]">
            <p className="text-xs text-[var(--text-muted)] mb-1">Kartu dipilih</p>
            <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
              {selected.map((tile) => (
                <DominoTile key={tileId(tile)} tile={tile} size="sm" selected onClick={() => toggle(tile)} />
              ))}
            </div>
          </div>
        )}
        <div className="p-3 flex flex-col gap-2">
          <div className="flex gap-2">
            <Button variant="ghost" className="flex-1 !h-10 text-sm" onClick={undoLast} disabled={selected.length === 0}>
              Batalkan terakhir
            </Button>
            <Button variant="ghost" className="flex-1 !h-10 text-sm" onClick={clearAll} disabled={selected.length === 0}>
              Hapus semua
            </Button>
          </div>
          <Button fullWidth onClick={proceed} disabled={selected.length !== max}>
            Lanjut
          </Button>
        </div>
      </div>
    </div>
  );
}
