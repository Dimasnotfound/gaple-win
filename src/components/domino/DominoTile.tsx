'use client';
import { memo } from 'react';
import { Tile } from '@/domain/domino/types';
import { isBalak } from '@/domain/domino/tiles';
import { cn } from '@/lib/utils';

type DominoTileProps = {
  tile: Tile;
  orientation?: 'horizontal' | 'vertical';
  selected?: boolean;
  disabled?: boolean;
  recommended?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  showNumericLabel?: boolean;
};

const DOT_POSITIONS: Record<number, [number, number][]> = {
  0: [],
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [0, 2], [2, 0], [2, 2]],
  5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
  6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]],
};

// All sizes >= 48px min dimension for tap targets
const SIZES = {
  sm: { w: 52, h: 32, dot: 4 },
  md: { w: 74, h: 44, dot: 5 },
  lg: { w: 92, h: 54, dot: 6 },
};

function DotGrid({ value, size }: { value: number; size: 'sm' | 'md' | 'lg' }) {
  const s = SIZES[size];
  const dots = DOT_POSITIONS[value] || [];
  const gridSize = s.h - 6;

  return (
    <div
      className="grid grid-cols-3 grid-rows-3 items-center justify-items-center shrink-0"
      style={{ width: gridSize, height: gridSize }}
    >
      {Array.from({ length: 9 }, (_, i) => {
        const row = Math.floor(i / 3);
        const col = i % 3;
        const hasDot = dots.some(([r, c]) => r === row && c === col);
        return (
          <div
            key={i}
            className="rounded-full"
            style={{
              width: s.dot,
              height: s.dot,
              backgroundColor: hasDot ? 'var(--tile-text)' : 'transparent',
            }}
          />
        );
      })}
    </div>
  );
}

function DominoTileComponent({
  tile,
  orientation = 'horizontal',
  selected,
  disabled,
  recommended,
  size = 'md',
  onClick,
  showNumericLabel = true,
}: DominoTileProps) {
  const s = SIZES[size];
  const balak = isBalak(tile);

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled && !selected}
      aria-label={`Kartu ${tile.a}-${tile.b}${balak ? ' balak' : ''}`}
      className={cn(
        'relative flex items-center justify-center border-2 transition-all duration-100 shrink-0',
        'rounded-[var(--r-tile)]',
        orientation === 'horizontal' ? 'flex-row' : 'flex-col',
        selected
          ? 'border-[var(--accent)] bg-[var(--tile-bg)] shadow-md scale-105'
          : recommended
          ? 'border-[var(--accent)] border-dashed bg-[var(--tile-bg)]'
          : 'border-[var(--tile-border)] bg-[var(--tile-bg)] hover:border-[var(--text-muted)]',
        disabled && !selected && 'opacity-35 cursor-not-allowed',
        !disabled && !selected && 'active:scale-95 cursor-pointer',
        !onClick && 'cursor-default',
      )}
      style={{
        width: orientation === 'horizontal' ? s.w : s.h,
        height: orientation === 'horizontal' ? s.h : s.w,
        minWidth: orientation === 'horizontal' ? s.w : s.h,
        minHeight: orientation === 'horizontal' ? s.h : s.w,
      }}
    >
      <DotGrid value={tile.a} size={size} />

      {/* Center divider */}
      <div
        className="shrink-0"
        style={{
          backgroundColor: 'var(--tile-border)',
          [orientation === 'horizontal' ? 'width' : 'height']: '2px',
          [orientation === 'horizontal' ? 'height' : 'width']: '60%',
        }}
      />

      <DotGrid value={tile.b} size={size} />

      {/* BALAK badge — prominent */}
      {balak && (
        <span className="absolute -top-1.5 -left-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold leading-none bg-[var(--danger)] text-white tracking-wide">
          BALAK
        </span>
      )}

      {/* Numeric label */}
      {showNumericLabel && (
        <span className="absolute -bottom-1 right-1 text-[9px] text-[var(--tile-text)] opacity-40 font-mono leading-none select-none">
          {tile.a}·{tile.b}
        </span>
      )}

      {/* Selected check */}
      {selected && (
        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[var(--accent)] flex items-center justify-center text-[10px] text-[var(--bg)] font-extrabold shadow-md">
          ✓
        </span>
      )}
    </button>
  );
}

export const DominoTile = memo(DominoTileComponent);
