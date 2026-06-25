'use client';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/store/gameStore';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

// 4p: 7/ea stock=0; 3p: 9/ea stock=1; 2p: 7/ea stock=14
const OPTIONS = [
  { count: 2, cards: 7, stock: 14 },
  { count: 3, cards: 9, stock: 1 },
  { count: 4, cards: 7, stock: 0 },
] as const;

export default function PlayersPage() {
  const router = useRouter();
  const config = useGameStore((s) => s.config);
  const setPlayerCount = useGameStore((s) => s.setPlayerCount);

  return (
    <div className="flex flex-col min-h-[100dvh]">
      <div className="p-4">
        <h2 className="text-xl font-bold">Jumlah Pemain</h2>
        <p className="text-sm text-[var(--text-muted)] mt-1">Pilih jumlah pemain untuk permainan ini.</p>
      </div>

      <div className="flex-1 px-4 space-y-3">
        {OPTIONS.map(({ count, cards, stock }) => {
          const selected = config.playerCount === count;
          return (
            <button
              key={count}
              onClick={() => setPlayerCount(count as 2 | 3 | 4)}
              className={cn(
                'w-full p-4 rounded-[var(--r-panel)] text-left transition-all duration-100',
                'border-2',
                selected
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--divider)] bg-[var(--surface-1)]',
              )}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-semibold">{count} pemain</p>
                  <p className="text-sm text-[var(--text-muted)]">
                    {cards} kartu per pemain · {stock} kartu stock
                  </p>
                </div>
                {selected && (
                  <div className="w-6 h-6 rounded-full bg-[var(--accent)] flex items-center justify-center">
                    <Check size={14} className="text-[var(--bg)]" />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="sticky bottom-0 p-4 bg-[var(--bg)]" style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}>
        <Button fullWidth onClick={() => router.push('/setup/hand')}>
          Lanjut
        </Button>
      </div>
    </div>
  );
}
