import { Tile } from "./types";
import { pipTotal } from "./tiles";

export function getWinner(
  playerHands: Map<string, Tile[]>
): { winnerId: string; method: "EMPTY_HAND" | "LOWEST_PIP" } | null {
  // Check if anyone has empty hand
  for (const [id, hand] of playerHands) {
    if (hand.length === 0) {
      return { winnerId: id, method: "EMPTY_HAND" };
    }
  }
  return null;
}

export function getBlockedWinner(
  playerPips: Map<string, number>
): { winnerId: string; pip: number } {
  let lowest = Infinity;
  let winnerId = "";
  for (const [id, pip] of playerPips) {
    if (pip < lowest) {
      lowest = pip;
      winnerId = id;
    }
  }
  return { winnerId, pip: lowest };
}

export function calculatePlayerPips(hand: Tile[]): number {
  return pipTotal(hand);
}
