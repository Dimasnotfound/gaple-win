'use client';
import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  fullWidth?: boolean;
}

const styles: Record<Variant, string> = {
  primary: 'bg-[var(--accent)] text-[var(--bg)] font-semibold active:bg-[var(--accent-strong)]',
  secondary: 'bg-[var(--surface-2)] text-[var(--text-primary)] active:bg-[var(--surface-3)]',
  danger: 'bg-[var(--danger)] text-white active:opacity-80',
  ghost: 'bg-transparent text-[var(--text-secondary)] active:bg-[var(--surface-2)]',
};

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ variant = 'primary', fullWidth, className, disabled, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled}
      className={cn(
        'h-[52px] px-5 rounded-[var(--r-button)] text-base transition-colors duration-100',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        'min-w-[44px] min-h-[44px]',
        styles[variant],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    />
  )
);
Button.displayName = 'Button';
