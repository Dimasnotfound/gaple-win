import { Tile, PassConstraint, LegalPlacement, MoveMetrics, RecommendationResult } from "./types";
import { tileId, tileContains, pipTotal, ALL_TILES } from "./tiles";
import { BoardState, placeTile } from "./board";
import { getLegalPlacements, hasLegalMove } from "./legalMoves";
import { getPlayerExcludedNumbers } from "./constraints";

type SimInput = {
  myHand: Tile[];
  board: BoardState;
  actions: Array<{ type: string; playerId: string; tile?: Tile }>;
  players: Array<{ id: string; isUser: boolean }>;
  playerCounts: Map<string, number>;
  constraints: PassConstraint[];
  currentPlayerId: string;
  direction: "CLOCKWISE" | "COUNTER_CLOCKWISE";
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getNextIdx(idx: number, count: number, dir: "CLOCKWISE" | "COUNTER_CLOCKWISE"): number {
  return dir === "CLOCKWISE" ? (idx + 1) % count : (idx - 1 + count) % count;
}

/** Generate one valid sample distribution of unseen tiles */
function generateSample(
  unseenTiles: Tile[],
  opponents: Array<{ id: string; count: number }>,
  stockCount: number,
  excludedNumbers: Map<string, Set<number>>
): Map<string, Tile[]> | null {
  const shuffled = shuffle(unseenTiles);
  const result = new Map<string, Tile[]>();
  let offset = 0;

  for (const opp of opponents) {
    const hand = shuffled.slice(offset, offset + opp.count);
    offset += opp.count;

    // Check constraints
    const excluded = excludedNumbers.get(opp.id);
    if (excluded) {
      for (const tile of hand) {
        if (excluded.has(tile.a) && excluded.has(tile.b)) continue;
        if (excluded.has(tile.a) || excluded.has(tile.b)) {
          // This tile has an excluded number — invalid sample
          // Actually: constraint says player does NOT have tiles with that number
          // So if the tile contains an excluded number, it's invalid for this player
        }
        for (const n of excluded) {
          if (tileContains(tile, n)) return null;
        }
      }
    }

    result.set(opp.id, hand);
  }

  // Remaining go to stock
  result.set("stock", shuffled.slice(offset));
  return result;
}

/** Heuristic opponent move selection */
function pickOpponentMove(hand: Tile[], board: BoardState): LegalPlacement | null {
  const moves = getLegalPlacements(hand, board);
  if (moves.length === 0) return null;

  // Prefer: reduce pip total, play balak, play high pip tiles
  moves.sort((a, b) => {
    const pipA = a.tile.a + a.tile.b;
    const pipB = b.tile.a + b.tile.b;
    return pipB - pipA; // highest pip first
  });

  return moves[0];
}

/** Run a single simulated game from current state to completion or max depth */
function simulateGame(
  board: BoardState,
  playerHands: Map<string, Tile[]>,
  playerOrder: string[],
  startIdx: number,
  userId: string,
  direction: "CLOCKWISE" | "COUNTER_CLOCKWISE",
  maxDepth: number = 40
): { winner: string | null; method: "EMPTY" | "BLOCKED"; userPips: number } {
  let b = board;
  let hands = new Map<string, Tile[]>();
  for (const [k, v] of playerHands) hands.set(k, [...v]);

  let currentIdx = startIdx;
  let consecutivePasses = 0;
  const totalPlayers = playerOrder.length;

  for (let depth = 0; depth < maxDepth; depth++) {
    const pid = playerOrder[currentIdx];
    const hand = hands.get(pid) || [];

    if (hand.length === 0) {
      return { winner: pid, method: "EMPTY", userPips: pipTotal(hands.get(userId) || []) };
    }

    const move = pickOpponentMove(hand, b);
    if (move) {
      consecutivePasses = 0;
      b = placeTile(b, move.tile, move.side);
      hands.set(pid, hand.filter((t) => tileId(t) !== tileId(move.tile)));

      if (hand.length - 1 === 0) {
        return { winner: pid, method: "EMPTY", userPips: pipTotal(hands.get(userId) || []) };
      }
    } else {
      consecutivePasses++;
      if (consecutivePasses >= totalPlayers) {
        // Blocked — lowest pip wins
        let lowest = Infinity;
        let winner = "";
        for (const id of playerOrder) {
          const p = pipTotal(hands.get(id) || []);
          if (p < lowest) { lowest = p; winner = id; }
        }
        return { winner, method: "BLOCKED", userPips: pipTotal(hands.get(userId) || []) };
      }
    }

    currentIdx = getNextIdx(currentIdx, totalPlayers, direction);
  }

  // Max depth — count as blocked
  let lowest = Infinity;
  let winner = "";
  for (const id of playerOrder) {
    const p = pipTotal(hands.get(id) || []);
    if (p < lowest) { lowest = p; winner = id; }
  }
  return { winner, method: "BLOCKED", userPips: pipTotal(hands.get(userId) || []) };
}

export function runHeuristicRecommendation(input: SimInput): RecommendationResult {
  const userId = input.players.find((p) => p.isUser)!.id;
  const myPlacements = getLegalPlacements(input.myHand, input.board);

  if (myPlacements.length === 0) {
    return { moves: [], status: "HEURISTIC", totalSamples: 0 };
  }

  const excludedNumbers = new Map<string, Set<number>>();
  for (const p of input.players) {
    if (!p.isUser) {
      excludedNumbers.set(p.id, getPlayerExcludedNumbers(p.id, input.constraints));
    }
  }

  const moves = myPlacements.map((placement) => {
    const newBoard = placeTile(input.board, placement.tile, placement.side);
    const newHand = input.myHand.filter((t) => tileId(t) !== tileId(placement.tile));

    // Heuristic scoring
    const pipReduction = (placement.tile.a + placement.tile.b) / 12;
    const futureMoves = getLegalPlacements(newHand, newBoard);
    const futureMobility = Math.min(futureMoves.length / Math.max(newHand.length, 1), 1);

    // Check if next player likely passes
    let nextPlayerPassChance = 0;
    const nextIdx = getNextIdx(
      input.players.findIndex((p) => p.id === userId),
      input.players.length,
      input.direction
    );
    const nextPlayer = input.players[nextIdx];
    if (!nextPlayer.isUser) {
      const excluded = excludedNumbers.get(nextPlayer.id) || new Set();
      const [leftEnd, rightEnd] = [newBoard.leftEnd!, newBoard.rightEnd!];
      if (excluded.has(leftEnd) && excluded.has(rightEnd)) {
        nextPlayerPassChance = 0.9;
      } else if (excluded.has(leftEnd) || excluded.has(rightEnd)) {
        nextPlayerPassChance = 0.4;
      }
    }

    // Self-lock risk: if we have few future moves
    const selfLockRisk = futureMoves.length === 0 ? 0.8 : futureMoves.length === 1 ? 0.3 : 0.05;

    // Controlled number strength
    const numberCounts = new Map<number, number>();
    for (const t of newHand) {
      numberCounts.set(t.a, (numberCounts.get(t.a) || 0) + 1);
      numberCounts.set(t.b, (numberCounts.get(t.b) || 0) + 1);
    }
    const maxCount = Math.max(...numberCounts.values(), 0);
    const controlledStrength = Math.min(maxCount / 4, 1);

    const utility =
      3.0 * nextPlayerPassChance +
      2.2 * futureMobility +
      1.7 * controlledStrength +
      1.5 * pipReduction +
      -2.8 * selfLockRisk;

    const reasons: string[] = [];
    if (nextPlayerPassChance > 0.5) reasons.push("Pemain berikutnya diperkirakan lemah pada angka ini.");
    if (futureMobility > 0.6) reasons.push("Langkah ini mempertahankan lebih banyak jalur lanjutan.");
    if (selfLockRisk < 0.1) reasons.push("Risiko kartu Anda terkunci lebih rendah.");
    if (pipReduction > 0.5) reasons.push("Nilai titik yang tersisa menjadi lebih kecil.");
    if (reasons.length === 0) reasons.push("Data masih terbatas; rekomendasi memakai strategi dasar.");

    return {
      placement,
      metrics: {
        directWinRate: 0,
        blockedWinRate: 0,
        lossRate: 0,
        nextPlayerPassRate: nextPlayerPassChance,
        selfLockRisk,
        averageRemainingPips: pipTotal(newHand),
        sampleCount: 0,
      },
      utility,
      reasons,
      confidence: "rendah" as const,
    };
  });

  moves.sort((a, b) => b.utility - a.utility);
  return { moves: moves.slice(0, 3), status: "HEURISTIC", totalSamples: 0 };
}

export type { SimInput };

export function runSimulation(
  input: SimInput,
  maxSamples: number = 800,
  maxAttempts: number = 5000,
  onProgress?: (done: number, total: number) => void
): RecommendationResult {
  const userId = input.players.find((p) => p.isUser)!.id;
  const myPlacements = getLegalPlacements(input.myHand, input.board);

  if (myPlacements.length === 0) {
    return { moves: [], status: "SIMULATED", totalSamples: 0 };
  }

  // Compute unseen tiles
  const seen = new Set<string>();
  for (const t of input.myHand) seen.add(tileId(t));
  for (const a of input.actions) {
    if (a.type === "PLAY" && a.tile) seen.add(tileId(a.tile));
  }
  const unseenTiles = ALL_TILES.filter((t) => !seen.has(tileId(t)));

  const opponents = input.players
    .filter((p) => !p.isUser)
    .map((p) => ({ id: p.id, count: input.playerCounts.get(p.id) || 0 }));

  const stockCount = unseenTiles.length - opponents.reduce((s, o) => s + o.count, 0);

  const excludedNumbers = new Map<string, Set<number>>();
  for (const p of input.players) {
    if (!p.isUser) {
      excludedNumbers.set(p.id, getPlayerExcludedNumbers(p.id, input.constraints));
    }
  }

  // Collect metrics per placement
  const metricsMap = new Map<string, {
    directWin: number; blockedWin: number; loss: number;
    nextPass: number; selfLock: number; totalPips: number; count: number;
  }>();

  for (const p of myPlacements) {
    metricsMap.set(`${tileId(p.tile)}-${p.side}`, {
      directWin: 0, blockedWin: 0, loss: 0,
      nextPass: 0, selfLock: 0, totalPips: 0, count: 0,
    });
  }

  const playerOrder = input.players.map((p) => p.id);
  const userIdx = playerOrder.indexOf(userId);
  let validSamples = 0;

  for (let attempt = 0; attempt < maxAttempts && validSamples < maxSamples; attempt++) {
    const sample = generateSample(unseenTiles, opponents, stockCount, excludedNumbers);
    if (!sample) continue;
    validSamples++;

    if (onProgress && validSamples % 50 === 0) {
      onProgress(validSamples, maxSamples);
    }

    for (const placement of myPlacements) {
      const key = `${tileId(placement.tile)}-${placement.side}`;
      const m = metricsMap.get(key)!;
      m.count++;

      const newBoard = placeTile(input.board, placement.tile, placement.side);
      const newHand = input.myHand.filter((t) => tileId(t) !== tileId(placement.tile));

      // Build player hands for simulation
      const simHands = new Map<string, Tile[]>();
      simHands.set(userId, newHand);
      for (const opp of opponents) {
        simHands.set(opp.id, [...(sample.get(opp.id) || [])]);
      }

      // Check if next player passes
      const nextIdx = getNextIdx(userIdx, playerOrder.length, input.direction);
      const nextHand = simHands.get(playerOrder[nextIdx]) || [];
      if (!hasLegalMove(nextHand, newBoard)) {
        m.nextPass++;
      }

      // Check self-lock risk
      if (!hasLegalMove(newHand, newBoard)) {
        m.selfLock++;
      }

      // Simulate game
      const result = simulateGame(
        newBoard, simHands, playerOrder, nextIdx, userId, input.direction
      );

      if (result.winner === userId) {
        if (result.method === "EMPTY") m.directWin++;
        else m.blockedWin++;
      } else {
        m.loss++;
      }

      m.totalPips += result.userPips;
    }
  }

  if (validSamples === 0) {
    return runHeuristicRecommendation(input);
  }

  const moves = myPlacements.map((placement) => {
    const key = `${tileId(placement.tile)}-${placement.side}`;
    const m = metricsMap.get(key)!;
    const n = Math.max(m.count, 1);

    const metrics: MoveMetrics = {
      directWinRate: m.directWin / n,
      blockedWinRate: m.blockedWin / n,
      lossRate: m.loss / n,
      nextPlayerPassRate: m.nextPass / n,
      selfLockRisk: m.selfLock / n,
      averageRemainingPips: m.totalPips / n,
      sampleCount: m.count,
    };

    const utility =
      metrics.directWinRate * 1.0 +
      metrics.blockedWinRate * 0.85 +
      metrics.nextPlayerPassRate * 0.15 -
      metrics.selfLockRisk * 0.25 -
      (metrics.averageRemainingPips / 42) * 0.10;

    const reasons: string[] = [];
    if (metrics.nextPlayerPassRate > 0.4) reasons.push("Pemain berikutnya diperkirakan lemah pada angka ini.");
    if (metrics.directWinRate > 0.3) reasons.push("Peluang menang langsung cukup tinggi.");
    if (metrics.selfLockRisk < 0.1) reasons.push("Risiko kartu Anda terkunci lebih rendah.");
    if (metrics.blockedWinRate > 0.2) reasons.push("Peluang permainan tertutup lebih menguntungkan.");
    if (reasons.length === 0) reasons.push("Data masih terbatas; rekomendasi memakai strategi dasar.");

    const confidence = validSamples >= 500 ? "tinggi" : validSamples >= 200 ? "sedang" : "rendah";

    return { placement, metrics, utility, reasons, confidence: confidence as "rendah" | "sedang" | "tinggi" };
  });

  moves.sort((a, b) => b.utility - a.utility);
  return { moves: moves.slice(0, 3), status: "SIMULATED", totalSamples: validSamples };
}

/** Fast Monte Carlo: 50 quick-sims per legal move, pick highest win rate */
export function runMonteCarloRecommendation(
  input: SimInput,
  simsPerMove: number = 50
): RecommendationResult {
  const userId = input.players.find((p) => p.isUser)!.id;
  const myPlacements = getLegalPlacements(input.myHand, input.board);

  if (myPlacements.length === 0) {
    return { moves: [], status: "SIMULATED", totalSamples: 0 };
  }

  // Compute unseen tiles
  const seen = new Set<string>();
  for (const t of input.myHand) seen.add(tileId(t));
  for (const a of input.actions) {
    if (a.type === "PLAY" && a.tile) seen.add(tileId(a.tile));
  }
  const unseenTiles = ALL_TILES.filter((t) => !seen.has(tileId(t)));

  const opponents = input.players
    .filter((p) => !p.isUser)
    .map((p) => ({ id: p.id, count: input.playerCounts.get(p.id) || 0 }));

  const excludedNumbers = new Map<string, Set<number>>();
  for (const p of input.players) {
    if (!p.isUser) {
      excludedNumbers.set(p.id, getPlayerExcludedNumbers(p.id, input.constraints));
    }
  }

  const playerOrder = input.players.map((p) => p.id);
  const userIdx = playerOrder.indexOf(userId);
  const totalPlayers = input.players.length;

  // Evaluate each placement via MC
  const evaluated = myPlacements.map((placement) => {
    let wins = 0;
    const samplesPer = simsPerMove;

    const newBoard = placeTile(input.board, placement.tile, placement.side);
    const newHand = input.myHand.filter((t) => tileId(t) !== tileId(placement.tile));

    for (let s = 0; s < samplesPer; s++) {
      const sample = generateSample(unseenTiles, opponents, 0, excludedNumbers);
      if (!sample) {
        // Try one more time
        const s2 = generateSample(unseenTiles, opponents, 0, excludedNumbers);
        if (!s2) continue;
        // Use s2 as fallback
        const simHands = new Map<string, Tile[]>();
        simHands.set(userId, newHand);
        for (const opp of opponents) simHands.set(opp.id, [...(s2.get(opp.id) || [])]);

        const result = simulateGame(newBoard, simHands, playerOrder, (userIdx + 1) % totalPlayers, userId, input.direction, 60);
        if (result.winner === userId) wins++;
        continue;
      }

      const simHands = new Map<string, Tile[]>();
      simHands.set(userId, newHand);
      for (const opp of opponents) simHands.set(opp.id, [...(sample.get(opp.id) || [])]);

      const result = simulateGame(newBoard, simHands, playerOrder, (userIdx + 1) % totalPlayers, userId, input.direction, 60);
      if (result.winner === userId) wins++;
    }

    const winRate = wins / samplesPer;

    // Self-lock risk
    const selfLockRisk = !hasLegalMove(newHand, newBoard) ? 1 : 0;

    const reasons: string[] = [];
    if (winRate > 0.55) reasons.push("Peluang menang estimasi tinggi berdasarkan simulasi.");
    if (selfLockRisk === 0) reasons.push("Langkah ini aman — masih ada kartu lanjutan.");
    if (winRate > 0.4) reasons.push("Estimasi Monte Carlo menunjukkan hasil positif.");
    if (winRate < 0.3) reasons.push("Data masih terbatas; rekomendasi memakai strategi dasar.");

    const confidence = simsPerMove >= 50 ? "tinggi" : simsPerMove >= 25 ? "sedang" : "rendah";

    return {
      placement,
      metrics: {
        directWinRate: winRate * 0.6,
        blockedWinRate: winRate * 0.4,
        lossRate: 1 - winRate,
        nextPlayerPassRate: 0,
        selfLockRisk,
        averageRemainingPips: pipTotal(newHand),
        sampleCount: samplesPer,
      },
      utility: winRate,
      reasons,
      confidence: confidence as "rendah" | "sedang" | "tinggi",
    };
  });

  evaluated.sort((a, b) => b.utility - a.utility);
  return {
    moves: evaluated.slice(0, 3),
    status: "SIMULATED",
    totalSamples: simsPerMove * evaluated.length,
  };
}
