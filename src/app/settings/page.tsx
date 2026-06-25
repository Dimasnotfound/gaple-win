'use client';
import { useRouter } from 'next/navigation';
import { useSettingsStore } from '@/store/settingsStore';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { ArrowLeft } from 'lucide-react';

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="flex items-center justify-between w-full px-4 py-3 bg-[var(--surface-1)] rounded-[var(--r-panel)]"
    >
      <span className="text-sm">{label}</span>
      <div className={cn(
        'w-10 h-6 rounded-full transition-colors relative',
        value ? 'bg-[var(--accent)]' : 'bg-[var(--surface-3)]'
      )}>
        <div className={cn(
          'w-4 h-4 rounded-full bg-white absolute top-1 transition-transform',
          value ? 'translate-x-5' : 'translate-x-1'
        )} />
      </div>
    </button>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const s = useSettingsStore();

  return (
    <div className="flex flex-col min-h-[100dvh]">
      <div className="p-4 flex items-center gap-3">
        <button onClick={() => router.back()} className="p-2 text-[var(--text-muted)]" aria-label="Kembali">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-bold">Pengaturan</h2>
      </div>

      <div className="px-4 space-y-2 flex-1">
        <Toggle label="Haptic feedback" value={s.haptic} onChange={s.setHaptic} />
        <Toggle label="Suara" value={s.sound} onChange={s.setSound} />
        <Toggle label="Mode input satu tap" value={s.oneTapMode} onChange={s.setOneTapMode} />
        <Toggle label="Angka kecil pada domino" value={s.showNumericLabel} onChange={s.setShowNumericLabel} />

        <div className="px-4 py-3 bg-[var(--surface-1)] rounded-[var(--r-panel)]">
          <p className="text-sm mb-2">Kualitas simulasi</p>
          <div className="flex gap-2">
            {(['cepat', 'normal', 'analisis'] as const).map((q) => (
              <button
                key={q}
                onClick={() => s.setSimulationQuality(q)}
                className={cn(
                  'flex-1 py-2 rounded-[var(--r-button)] text-xs font-medium border',
                  s.simulationQuality === q
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--divider)] text-[var(--text-muted)]',
                )}
              >
                {q.charAt(0).toUpperCase() + q.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4" style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}>
        <Button variant="danger" fullWidth onClick={() => {
          if (confirm('Reset semua data?')) {
            s.resetAll();
            localStorage.removeItem('gaple-game-state');
          }
        }}>
          Reset semua data
        </Button>
      </div>
    </div>
  );
}
