import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[100dvh] px-6 gap-4">
      <h1 className="text-4xl font-bold text-[var(--text-muted)]">404</h1>
      <p className="text-sm text-[var(--text-muted)]">Halaman tidak ditemukan.</p>
      <Link href="/" className="px-6 py-3 rounded-[var(--r-button)] bg-[var(--accent)] text-[var(--bg)] font-semibold text-sm">
        Kembali ke awal
      </Link>
    </div>
  );
}
