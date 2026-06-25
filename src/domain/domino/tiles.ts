import { Tile, TileId } from "./types";

export function tileId(tile: Tile): TileId {
  const low = Math.min(tile.a, tile.b);
  const high = Math.max(tile.a, tile.b);
  return `${low}-${high}`;
}

export function normalizeTile(tile: Tile): Tile {
  return { a: Math.min(tile.a, tile.b), b: Math.max(tile.a, tile.b) };
}

export function generateAllTiles(): Tile[] {
  const tiles: Tile[] = [];
  for (let a = 0; a <= 6; a++) {
    for (let b = a; b <= 6; b++) {
      tiles.push({ a, b });
    }
  }
  return tiles;
}

export const ALL_TILES = generateAllTiles();

export function isBalak(tile: Tile): boolean {
  return tile.a === tile.b;
}

export function pipTotal(tiles: Tile[]): number {
  return tiles.reduce((sum, t) => sum + t.a + t.b, 0);
}

export function tilesEqual(a: Tile, b: Tile): boolean {
  return tileId(a) === tileId(b);
}

export function tileContains(tile: Tile, n: number): boolean {
  return tile.a === n || tile.b === n;
}
