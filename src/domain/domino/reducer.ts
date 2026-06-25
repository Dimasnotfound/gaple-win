import { GameAction, GameConfig, GameState, Player, Tile } from "./types";
import { deriveBoard } from "./board";
import { tileId, ALL_TILES } from "./tiles";

export function deriveRemainingTiles(
  myHand: Tile[],
  actions: GameAction[]
): Tile[] {
  const seen = new Set<string>();
  for (const t of myHand) seen.add(tileId(t));
  for (const a of actions) {
    if (a.type === "PLAY") seen.add(tileId(a.tile));
  }
  return ALL_TILES.filter((t) => !seen.has(tileId(t)));
}

export function derivePlayerCardCounts(
  players: Player[],
  actions: GameAction[]
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const p of players) {
    counts.set(p.id, p.startingCardCount);
  }
  for (const a of actions) {
    if (a.type === "PLAY") {
      counts.set(a.playerId, (counts.get(a.playerId) || 0) - 1);
    }
  }
  return counts;
}

export function getNextPlayerId(
  currentId: string,
  players: Player[],
  direction: GameConfig["direction"]
): string {
  const idx = players.findIndex((p) => p.id === currentId);
  const step = direction === "CLOCKWISE" ? 1 : -1;
  const next = (idx + step + players.length) % players.length;
  return players[next].id;
}

export function isGameBlocked(
  remaining: Tile[],
  myHand: Tile[],
  board: ReturnType<typeof deriveBoard>,
  playerCounts: Map<string, number>
): boolean {
  if (board.leftEnd === null) return false;
  // Game is blocked if no remaining tile (incl. hands) can match either end
  const left = board.leftEnd;
  const right = board.rightEnd!;
  // Check all unseen tiles plus my hand
  const allInPlay = [...remaining, ...myHand];
  return !allInPlay.some((t) => t.a === left || t.b === left || t.a === right || t.b === right);
}

export function reduceActions(
  config: GameConfig,
  players: Player[],
  initialHand: Tile[],
  actions: GameAction[]
): {
  board: ReturnType<typeof deriveBoard>;
  myHand: Tile[];
  currentPlayerId: string;
  playerCounts: Map<string, number>;
} {
  const board = deriveBoard(actions);
  const playedByMe = new Set<string>();
  let currentPlayerId = players[0].id; // will be overridden

  for (const a of actions) {
    if (a.type === "PLAY" && a.playerId === players.find((p) => p.isUser)?.id) {
      playedByMe.add(tileId(a.tile));
    }
    currentPlayerId = getNextPlayerId(a.playerId, players, config.direction);
  }

  // If no actions, first player is current
  if (actions.length === 0) {
    currentPlayerId = players[0].id;
  }

  const myHand = initialHand.filter((t) => !playedByMe.has(tileId(t)));
  const playerCounts = derivePlayerCardCounts(players, actions);

  return { board, myHand, currentPlayerId, playerCounts };
}
