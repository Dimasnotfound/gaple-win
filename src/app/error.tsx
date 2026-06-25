'use client';
import { useEffect } from 'react';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="flex flex-col items-center justify-center min-h-[100dvh] px-6 gap-4">
      <p className="text-lg text-[var(--danger)]">Terjadi kesalahan</p>
      <p className="text-sm text-[var(--text-muted)] text-center">{error.message || 'Silakan coba lagi.'}</p>
      <button onClick={reset} className="px-6 py-3 rounded-[var(--r-button)] bg-[var(--accent)] text-[var(--bg)] font-semibold text-sm">
        Coba lagi
      </button>
    </div>
  );
}
