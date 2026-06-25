'use client';
import { Tile } from '@/domain/domino/types';
import { tileId } from '@/domain/domino/tiles';
import { DominoTile } from './DominoTile';
import { useSettingsStore } from '@/store/settingsStore';

type Props = {
  tiles: Tile[];
  legalIds?: Set<string>;
  recommendedId?: string;
  selectedId?: string;
  onSelect: (tile: Tile) => void;
};

export function DominoHand({ tiles, legalIds, recommendedId, selectedId, onSelect }: Props) {
  const showLabel = useSettingsStore((s) => s.showNumericLabel);

  return (
    <div className="flex gap-2 overflow-x-auto px-3 py-2 scrollbar-none">
      {tiles.map((tile) => {
        const id = tileId(tile);
        const isLegal = !legalIds || legalIds.has(id);
        return (
          <DominoTile
            key={id}
            tile={tile}
            selected={selectedId === id}
            disabled={!isLegal}
            recommended={recommendedId === id}
            size="md"
            showNumericLabel={showLabel}
            onClick={() => onSelect(tile)}
          />
        );
      })}
    </div>
  );
}
