'use client';
import { ToastProvider } from '@/components/ui/Toast';

export function ClientShell({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <main className="min-h-[100dvh] max-w-lg mx-auto relative">
        {children}
      </main>
    </ToastProvider>
  );
}
