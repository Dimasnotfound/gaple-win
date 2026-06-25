'use client';
import { GameAction, Tile } from '@/domain/domino/types';
import { DominoTile } from '@/components/domino/DominoTile';
import { Button } from '@/components/ui/Button';

type Props = {
  actions: GameAction[];
  onUndo: () => void;
};

function actionLabel(action: GameAction): string {
  if (action.type === 'PLAY') {
    const side = action.side === 'LEFT' ? 'kiri' : action.side === 'RIGHT' ? 'kanan' : 'pembuka';
    return `${action.playerId === 'user' ? 'Anda' : action.playerId} main ${action.tile.a}|${action.tile.b} → ${side}`;
  }
  return `${action.playerId === 'user' ? 'Anda' : action.playerId} PASS (${action.observedEnds.join(', ')})`;
}

export function HistoryContent({ actions, onUndo }: Props) {
  if (actions.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)] text-center py-8">
        Belum ada aksi tercatat.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        {[...actions].reverse().map((action, i) => (
          <div key={action.id} className="flex items-center gap-2 px-3 py-2 bg-[var(--surface-1)] rounded-[var(--r-tile)] text-sm">
            <span className="text-xs text-[var(--text-muted)] w-6 shrink-0">
              {actions.length - i}.
            </span>
            <span className="flex-1 text-[var(--text-secondary)] truncate">
              {actionLabel(action)}
            </span>
            {action.type === 'PLAY' && (
              <DominoTile tile={action.tile} size="sm" />
            )}
          </div>
        ))}
      </div>

      <div className="pt-2">
        <Button variant="secondary" fullWidth onClick={onUndo} disabled={actions.length === 0}>
          Undo aksi terakhir
        </Button>
        <p className="text-[10px] text-[var(--text-muted)] text-center mt-2">
          Undo membatalkan satu aksi dan menghitung ulang seluruh state.
        </p>
      </div>
    </div>
  );
}
