'use client';
import { RecommendationResult } from '@/domain/domino/types';
import { DominoTile } from '@/components/domino/DominoTile';

type Props = {
  recommendation: RecommendationResult | null;
  onOpenDetail: () => void;
};

export function RecommendationStrip({ recommendation, onOpenDetail }: Props) {
  if (!recommendation || recommendation.moves.length === 0) return null;

  const best = recommendation.moves[0];

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpenDetail}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onOpenDetail(); }}
      className="w-full px-3 py-2.5 bg-[var(--surface-3)] rounded-[var(--r-panel)] flex items-center gap-3 active:bg-[var(--surface-2)] transition-colors cursor-pointer select-none"
    >
      <div className="shrink-0 pointer-events-none">
        <DominoTile tile={best.placement.tile} size="md" recommended />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
          Langkah terbaik → ujung{' '}
          {best.placement.side === 'LEFT' ? 'kiri' : best.placement.side === 'RIGHT' ? 'kanan' : 'pembuka'}
        </p>
        <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
          {best.reasons[0]}
        </p>
      </div>
      <span className={[
        'text-xs font-semibold px-2.5 py-1 rounded-full shrink-0',
        best.confidence === 'tinggi' ? 'bg-[var(--accent-soft)] text-[var(--accent)]' :
        best.confidence === 'sedang' ? 'bg-yellow-900/30 text-[var(--warning)]' :
        'bg-red-900/30 text-[var(--danger)]'
      ].join(' ')}>
        {best.confidence}
      </span>
    </div>
  );
}
