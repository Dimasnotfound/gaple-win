'use client';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/store/gameStore';
import { pipTotal } from '@/domain/domino/tiles';
import { Button } from '@/components/ui/Button';

export default function ResultPage() {
  const router = useRouter();
  const store = useGameStore();
  const { players, actions, config, reset } = store;
  const playerCounts = store.getPlayerCounts();
  const myHand = store.getCurrentHand();
  const userId = players.find((p) => p.isUser)?.id || '';

  const playCount = actions.filter((a) => a.type === 'PLAY').length;
  const passCount = actions.filter((a) => a.type === 'PASS').length;

  // Determine winner
  let winnerId = '';
  let method = '';
  for (const p of players) {
    if ((playerCounts.get(p.id) || 0) <= 0) {
      winnerId = p.id;
      method = 'Menghabiskan kartu';
      break;
    }
  }

  if (!winnerId) {
    // Blocked or manual end — lowest pip
    let lowest = Infinity;
    // We only know user's pip count
    const userPip = pipTotal(myHand);
    winnerId = userId; // assume user for display
    method = 'Permainan diakhiri';
  }

  const winner = players.find((p) => p.id === winnerId);

  return (
    <div className="flex flex-col items-center justify-center min-h-[100dvh] px-6 gap-6">
      <div className="text-center space-y-3">
        <h1 className="text-2xl font-bold">Permainan Selesai</h1>
        {winner && (
          <p className="text-lg text-[var(--accent)] font-semibold">
            {winner.isUser ? '🎉 Anda menang!' : `${winner.name} menang`}
          </p>
        )}
        <p className="text-sm text-[var(--text-muted)]">{method}</p>
      </div>

      <div className="bg-[var(--surface-1)] rounded-[var(--r-panel)] p-4 w-full max-w-xs space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-[var(--text-muted)]">Total giliran</span>
          <span className="font-mono">{playCount + passCount}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-[var(--text-muted)]">Kartu dimainkan</span>
          <span className="font-mono">{playCount}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-[var(--text-muted)]">Total pass</span>
          <span className="font-mono">{passCount}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-[var(--text-muted)]">Kartu tersisa Anda</span>
          <span className="font-mono">{myHand.length}</span>
        </div>
        {myHand.length > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-[var(--text-muted)]">Pip tersisa Anda</span>
            <span className="font-mono">{pipTotal(myHand)}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <Button fullWidth onClick={() => { reset(); router.push('/setup/players'); }}>
          Main lagi
        </Button>
        <Button variant="secondary" fullWidth onClick={() => { reset(); router.push('/'); }}>
          Kembali ke awal
        </Button>
      </div>
    </div>
  );
}
