'use client';
import { useMemo } from 'react';
import { Tile } from '@/domain/domino/types';
import { tileId, tileContains } from '@/domain/domino/tiles';
import { DominoTile } from '@/components/domino/DominoTile';
import { isBalak } from '@/domain/domino/tiles';

type Props = {
  unseenTiles: Tile[];
  boardEnds: [number, number] | null;
  excludedNumbers: Set<number>;
  onSelect: (tile: Tile, side: 'LEFT' | 'RIGHT' | 'OPENING') => void;
  onPass: () => void;
};

export function OpponentMoveContent({ unseenTiles, boardEnds, excludedNumbers, onSelect, onPass }: Props) {
  const candidates = useMemo(() => {
    if (!boardEnds) {
      // Opening — show all unseen
      return unseenTiles.filter((t) => {
        return !excludedNumbers.has(t.a) || !excludedNumbers.has(t.b);
      }).map((t) => ({ tile: t, matchesBoth: false, matchesLeft: true, matchesRight: true }));
    }

    const [left, right] = boardEnds;
    return unseenTiles
      .filter((t) => {
        const matchesAny = tileContains(t, left) || tileContains(t, right);
        // Must not violate exclusion
        const valid = !(excludedNumbers.has(t.a) && excludedNumbers.has(t.b));
        return matchesAny && valid;
      })
      .map((t) => ({
        tile: t,
        matchesBoth: tileContains(t, left) && tileContains(t, right),
        matchesLeft: tileContains(t, left),
        matchesRight: tileContains(t, right),
      }))
      .sort((a, b) => {
        if (a.matchesBoth !== b.matchesBoth) return a.matchesBoth ? -1 : 1;
        if (isBalak(a.tile) !== isBalak(b.tile)) return isBalak(a.tile) ? -1 : 1;
        return (b.tile.a + b.tile.b) - (a.tile.a + a.tile.b);
      });
  }, [unseenTiles, boardEnds, excludedNumbers]);

  return (
    <div className="space-y-3">
      {boardEnds && (
        <p className="text-sm text-[var(--text-muted)]">
          Ujung papan: <span className="text-[var(--text-primary)] font-semibold">{boardEnds[0]}</span> • <span className="text-[var(--text-primary)] font-semibold">{boardEnds[1]}</span>
        </p>
      )}

      <div className="grid grid-cols-4 gap-2">
        {candidates.map(({ tile, matchesBoth, matchesLeft, matchesRight }) => (
          <DominoTile
            key={tileId(tile)}
            tile={tile}
            size="md"
            onClick={() => {
              if (!boardEnds) {
                onSelect(tile, 'OPENING');
              } else if (matchesBoth && boardEnds[0] !== boardEnds[1]) {
                // Need side selection — handled by parent
                // For simplicity, we let the parent show a mini picker
                onSelect(tile, 'LEFT'); // parent will detect ambiguous
              } else if (matchesLeft) {
                onSelect(tile, 'LEFT');
              } else {
                onSelect(tile, 'RIGHT');
              }
            }}
          />
        ))}
      </div>

      {candidates.length === 0 && (
        <p className="text-sm text-[var(--text-muted)] text-center py-4">
          Tidak ada kartu kandidat.
        </p>
      )}

      <button
        onClick={onPass}
        className="w-full h-12 rounded-[var(--r-button)] bg-[var(--surface-3)] text-[var(--warning)] font-semibold text-sm active:bg-[var(--surface-2)]"
      >
        PASS
      </button>
    </div>
  );
}
