'use client';
import { cn } from '@/lib/utils';

type Props = {
  name: string;
  cardCount: number;
  isCurrentTurn: boolean;
  excluded?: number[];
  isUser?: boolean;
};

export function PlayerBadge({ name, cardCount, isCurrentTurn, excluded, isUser }: Props) {
  return (
    <div className={cn(
      'px-3 py-2 rounded-[var(--r-panel)] border transition-all',
      isCurrentTurn
        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
        : 'border-[var(--divider)] bg-[var(--surface-1)]',
      isUser && 'hidden',
    )}>
      <div className="flex items-center gap-2">
        {isCurrentTurn && <div className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />}
        <span className="text-sm font-semibold truncate">{name}</span>
        <span className="text-xs text-[var(--text-muted)] ml-auto font-mono">{cardCount} kartu</span>
      </div>
      {excluded && excluded.length > 0 && (
        <p className="text-xs text-[var(--text-muted)] mt-1">
          Tidak punya: {excluded.join(', ')}
        </p>
      )}
    </div>
  );
}
