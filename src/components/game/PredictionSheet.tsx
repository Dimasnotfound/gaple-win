'use client';
import { useMemo } from 'react';
import { useGameStore } from '@/store/gameStore';
import { Tile, PassConstraint } from '@/domain/domino/types';
import { tileId, tileContains, ALL_TILES } from '@/domain/domino/tiles';
import { getPlayerExcludedNumbers } from '@/domain/domino/constraints';

type Props = {
  playerId: string;
  playerName: string;
};

function QuickProbabilityBars({
  unseenTiles, cardCount, excludedNumbers,
}: {
  unseenTiles: Tile[];
  cardCount: number;
  excludedNumbers: Set<number>;
}) {
  const perNumber = useMemo(() => {
    const result: Record<number, number> = {};
    for (let n = 0; n <= 6; n++) {
      if (cardCount <= 0) {
        result[n] = 0;
        continue;
      }
      if (excludedNumbers.has(n)) {
        result[n] = 0;
        continue;
      }

      const relevant = unseenTiles.filter((t) => tileContains(t, n));
      const relevantCount = relevant.length;
      const totalUnseen = unseenTiles.length;

      if (relevantCount === 0 || totalUnseen === 0) {
        result[n] = 0;
        continue;
      }

      let prob = 0;
      if (cardCount >= totalUnseen) {
        prob = 1;
      } else {
        prob = Math.min(1, (relevantCount / totalUnseen) * cardCount * 1.5);
      }
      result[n] = prob;
    }
    return result;
  }, [unseenTiles, cardCount, excludedNumbers]);

  return (
    <div className="space-y-1">
      {Array.from({ length: 7 }, (_, n) => {
        const ratio = perNumber[n] || 0;
        const isExcluded = excludedNumbers.has(n);
        return (
          <div key={n} className="flex items-center gap-2">
            <span className="text-xs font-mono w-3 text-[var(--text-muted)]">{n}</span>
            <div className="flex-1 h-2 bg-[var(--surface-3)] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all bg-[var(--accent)]"
                style={{
                  width: isExcluded ? '0%' : `${Math.round(ratio * 100)}%`,
                  opacity: ratio > 0 ? 1 : 0,
                }}
              />
            </div>
            <span className="text-xs font-mono w-8 text-right text-[var(--text-muted)]">
              {isExcluded ? '0%' : Math.round(ratio * 100) + '%'}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function PredictionContent({ playerId, playerName }: Props) {
  const actions = useGameStore((s) => s.actions);
  const initialMyHand = useGameStore((s) => s.initialMyHand);
  const players = useGameStore((s) => s.players);
  const playerCounts = useGameStore((s) => s.getPlayerCounts());

  const constraints = useMemo(() => {
    const cs: PassConstraint[] = [];
    actions.forEach((action, index) => {
      if (action.type === 'PASS') {
        cs.push({
          playerId: action.playerId,
          ends: [...new Set(action.observedEnds)],
          actionIndex: index,
        });
      }
    });
    return cs;
  }, [actions]);

  const unseenTiles = useMemo(() => {
    const seen = new Set<string>();
    for (const t of initialMyHand) seen.add(tileId(t));
    for (const a of actions) {
      if (a.type === 'PLAY') seen.add(tileId(a.tile));
    }
    return ALL_TILES.filter((t) => !seen.has(tileId(t)));
  }, [initialMyHand, actions]);

  const excludedNumbers = useMemo(
    () => getPlayerExcludedNumbers(playerId, constraints),
    [playerId, constraints]
  );

  const cardCount = playerCounts.get(playerId) || 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">{playerName}</p>
        <span className="text-sm font-mono text-[var(--accent)]">{cardCount} kartu</span>
      </div>

      {[...excludedNumbers].length > 0 && (
        <div className="px-3 py-2 bg-[var(--surface-1)] rounded-[var(--r-tile)]">
          <p className="text-xs text-[var(--text-muted)] mb-1">Pasti tidak memiliki</p>
          <p className="text-sm font-mono text-[var(--danger)]">
            {[...excludedNumbers].join(', ')}
          </p>
        </div>
      )}

      <div className="px-3 py-2 bg-[var(--surface-1)] rounded-[var(--r-panel)]">
        <p className="text-xs text-[var(--text-muted)] mb-2">Kemungkinan angka</p>
        <QuickProbabilityBars
          unseenTiles={unseenTiles}
          cardCount={cardCount}
          excludedNumbers={excludedNumbers}
        />
      </div>

      <p className="text-[10px] text-[var(--text-muted)] text-center">
        Prediksi dari kartu belum terlihat, jumlah kartu tersisa, dan kejadian pass.
      </p>
    </div>
  );
}
