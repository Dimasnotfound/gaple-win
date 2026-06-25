'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/store/gameStore';
import { Player } from '@/domain/domino/types';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

function generatePlayers(count: number, cardsPerPlayer: number): Player[] {
  const players: Player[] = [
    { id: 'user', name: 'Anda', seatIndex: 0, isUser: true, startingCardCount: cardsPerPlayer },
  ];
  for (let i = 2; i <= count; i++) {
    players.push({
      id: `p${i}`,
      name: `Pemain ${i}`,
      seatIndex: i - 1,
      isUser: false,
      startingCardCount: cardsPerPlayer,
    });
  }
  return players;
}

// Simple seat positions for mobile circle
const SEAT_POSITIONS: Record<number, Array<{ top: string; left: string }>> = {
  2: [
    { top: '75%', left: '50%' },
    { top: '15%', left: '50%' },
  ],
  3: [
    { top: '75%', left: '50%' },
    { top: '25%', left: '15%' },
    { top: '25%', left: '85%' },
  ],
  4: [
    { top: '80%', left: '50%' },
    { top: '50%', left: '10%' },
    { top: '15%', left: '50%' },
    { top: '50%', left: '90%' },
  ],
};

export default function TurnPage() {
  const router = useRouter();
  const config = useGameStore((s) => s.config);
  const setPlayers = useGameStore((s) => s.setPlayers);
  const setFirstPlayer = useGameStore((s) => s.setFirstPlayer);
  const setDirection = useGameStore((s) => s.setDirection);
  const startGame = useGameStore((s) => s.startGame);

  const [players] = useState(() => generatePlayers(config.playerCount, config.cardsPerPlayer));
  const [firstId, setFirstId] = useState('user');
  const [dir, setDir] = useState<'CLOCKWISE' | 'COUNTER_CLOCKWISE'>('CLOCKWISE');

  const seats = SEAT_POSITIONS[config.playerCount] || SEAT_POSITIONS[4];

  const handleStart = () => {
    setPlayers(players);
    setFirstPlayer(firstId);
    setDirection(dir);
    startGame();
    router.push('/game');
  };

  return (
    <div className="flex flex-col min-h-[100dvh]">
      <div className="p-4">
        <h2 className="text-xl font-bold">Posisi & Giliran</h2>
        <p className="text-sm text-[var(--text-muted)] mt-1">Pilih pemain pertama, lalu mulai.</p>
      </div>

      {/* Seat diagram */}
      <div className="flex-1 px-4">
        <div className="relative w-full aspect-square max-w-xs mx-auto">
          {/* Center circle */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full border border-[var(--divider)] flex items-center justify-center">
            <span className="text-xs text-[var(--text-muted)]">{dir === 'CLOCKWISE' ? '↻' : '↺'}</span>
          </div>

          {players.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setFirstId(p.id)}
              className={cn(
                'absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full flex flex-col items-center justify-center text-xs font-medium transition-all',
                'border-2',
                firstId === p.id
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--divider)] bg-[var(--surface-1)] text-[var(--text-secondary)]',
              )}
              style={{ top: seats[i].top, left: seats[i].left }}
            >
              <span className="font-semibold">{p.name.length > 5 ? p.name.slice(0, 5) : p.name}</span>
              {firstId === p.id && <span className="text-[8px] mt-0.5">MULAI</span>}
            </button>
          ))}
        </div>

        {/* Direction toggle */}
        <div className="flex justify-center gap-3 mt-4">
          <button
            onClick={() => setDir('CLOCKWISE')}
            className={cn(
              'px-4 py-2 rounded-[var(--r-button)] text-sm border',
              dir === 'CLOCKWISE'
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--divider)] text-[var(--text-muted)]',
            )}
          >
            ↻ Searah jarum jam
          </button>
          <button
            onClick={() => setDir('COUNTER_CLOCKWISE')}
            className={cn(
              'px-4 py-2 rounded-[var(--r-button)] text-sm border',
              dir === 'COUNTER_CLOCKWISE'
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--divider)] text-[var(--text-muted)]',
            )}
          >
            ↺ Berlawanan
          </button>
        </div>
      </div>

      <div className="sticky bottom-0 p-4 bg-[var(--bg)]" style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}>
        <Button fullWidth onClick={handleStart}>
          Mulai
        </Button>
      </div>
    </div>
  );
}
