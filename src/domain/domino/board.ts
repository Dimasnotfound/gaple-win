import { GameAction, Tile } from "./types";

export type BoardState = {
  tiles: Array<{ tile: Tile; side: "LEFT" | "RIGHT" | "OPENING" }>;
  leftEnd: number | null;
  rightEnd: number | null;
};

export function emptyBoard(): BoardState {
  return { tiles: [], leftEnd: null, rightEnd: null };
}

export function placeTile(
  board: BoardState,
  tile: Tile,
  side: "LEFT" | "RIGHT" | "OPENING"
): BoardState {
  const newTiles = [...board.tiles, { tile, side }];

  if (side === "OPENING") {
    return { tiles: newTiles, leftEnd: tile.a, rightEnd: tile.b };
  }

  if (side === "LEFT") {
    const matchEnd = board.leftEnd!;
    const newEnd = tile.a === matchEnd ? tile.b : tile.a;
    return { tiles: newTiles, leftEnd: newEnd, rightEnd: board.rightEnd };
  }

  // RIGHT
  const matchEnd = board.rightEnd!;
  const newEnd = tile.a === matchEnd ? tile.b : tile.a;
  return { tiles: newTiles, leftEnd: board.leftEnd, rightEnd: newEnd };
}

export function deriveBoard(actions: GameAction[]): BoardState {
  let board = emptyBoard();
  for (const action of actions) {
    if (action.type === "PLAY") {
      board = placeTile(board, action.tile, action.side);
    }
  }
  return board;
}

export function getBoardEnds(board: BoardState): [number, number] | null {
  if (board.leftEnd === null || board.rightEnd === null) return null;
  return [board.leftEnd, board.rightEnd];
}
