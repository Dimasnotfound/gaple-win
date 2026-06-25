'use client';
import { Tile } from '@/domain/domino/types';
import { tileId } from '@/domain/domino/tiles';
import { DominoTile } from './DominoTile';
import { useSettingsStore } from '@/store/settingsStore';

type Props = {
  tiles: Tile[];
  selected: Set<string>;
  disabled?: Set<string>;
  recommended?: Set<string>;
  maxSelect?: number;
  onToggle: (tile: Tile) => void;
};

export function DominoGrid({ tiles, selected, disabled, recommended, maxSelect, onToggle }: Props) {
  const showLabel = useSettingsStore((s) => s.showNumericLabel);
  const atLimit = maxSelect !== undefined && selected.size >= maxSelect;

  return (
    <div className="grid grid-cols-4 gap-2 p-2 justify-items-center">
      {tiles.map((tile) => {
        const id = tileId(tile);
        const isSel = selected.has(id);
        const isDis = (disabled?.has(id) ?? false) || (atLimit && !isSel);
        const isRec = recommended?.has(id) ?? false;
        return (
          <DominoTile
            key={id}
            tile={tile}
            selected={isSel}
            disabled={isDis}
            recommended={isRec}
            size="md"
            showNumericLabel={showLabel}
            onClick={() => onToggle(tile)}
          />
        );
      })}
    </div>
  );
}
