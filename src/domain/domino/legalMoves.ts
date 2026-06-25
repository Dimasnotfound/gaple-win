import { Tile, LegalPlacement } from "./types";
import { BoardState } from "./board";
import { tileContains, tileId } from "./tiles";

export function getLegalPlacements(
  hand: Tile[],
  board: BoardState
): LegalPlacement[] {
  // Opening move — board empty
  if (board.leftEnd === null || board.rightEnd === null) {
    return hand.map((tile) => ({
      tile,
      side: "OPENING" as const,
      resultingEnds: [tile.a, tile.b] as [number, number],
    }));
  }

  const placements: LegalPlacement[] = [];
  const left = board.leftEnd;
  const right = board.rightEnd;

  for (const tile of hand) {
    // Left side
    if (tileContains(tile, left)) {
      const newEnd = tile.a === left ? tile.b : tile.a;
      placements.push({
        tile,
        side: "LEFT",
        resultingEnds: [newEnd, right],
      });
    }

    // Right side
    if (tileContains(tile, right)) {
      // Avoid duplicate if left === right and tile matches both with same result
      const newEnd = tile.a === right ? tile.b : tile.a;
      const isDuplicate =
        left === right &&
        placements.some(
          (p) => tileId(p.tile) === tileId(tile) && p.side === "LEFT"
            && p.resultingEnds[0] === newEnd
        );
      if (!isDuplicate) {
        placements.push({
          tile,
          side: "RIGHT",
          resultingEnds: [board.leftEnd, newEnd],
        });
      }
    }
  }

  return placements;
}

export function hasLegalMove(hand: Tile[], board: BoardState): boolean {
  if (board.leftEnd === null) return hand.length > 0;
  return hand.some(
    (t) => tileContains(t, board.leftEnd!) || tileContains(t, board.rightEnd!)
  );
}
