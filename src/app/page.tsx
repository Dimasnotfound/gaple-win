'use client';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/store/gameStore';
import { Button } from '@/components/ui/Button';

export default function LandingPage() {
  const router = useRouter();
  const phase = useGameStore((s) => s.phase);
  const reset = useGameStore((s) => s.reset);

  const hasSaved = phase === 'game' || phase === 'result';

  return (
    <div className="flex flex-col items-center justify-center min-h-[100dvh] px-6 gap-6">
      <div className="text-center space-y-3">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Gaple Assist
        </h1>
        <p className="text-lg text-[var(--text-secondary)] leading-snug max-w-xs">
          Baca permainan.<br />Pilih langkah terbaik.
        </p>
        <p className="text-sm text-[var(--text-muted)] max-w-xs">
          Estimasi peluang berdasarkan kartu yang terlihat dan pola permainan.
        </p>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <Button
          fullWidth
          onClick={() => {
            reset();
            router.push('/setup/players');
          }}
        >
          Mulai permainan
        </Button>

        {hasSaved && (
          <Button
            variant="secondary"
            fullWidth
            onClick={() => router.push(phase === 'game' ? '/game' : '/result')}
          >
            Lanjutkan permainan
          </Button>
        )}
      </div>
    </div>
  );
}
