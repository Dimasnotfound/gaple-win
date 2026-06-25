export type Tile = {
  a: number; // 0-6
  b: number; // 0-6
};

export type TileId = string; // "0-1", "3-6", etc.

export type LegalPlacement = {
  tile: Tile;
  side: "LEFT" | "RIGHT" | "OPENING";
  resultingEnds: [number, number];
};

export type GameAction =
  | {
      id: string;
      type: "PLAY";
      playerId: string;
      tile: Tile;
      side: "LEFT" | "RIGHT" | "OPENING";
      timestamp: number;
    }
  | {
      id: string;
      type: "PASS";
      playerId: string;
      observedEnds: [number, number];
      timestamp: number;
    };

export type Player = {
  id: string;
  name: string;
  seatIndex: number;
  isUser: boolean;
  startingCardCount: number;
};

export type PassConstraint = {
  playerId: string;
  ends: number[];
  actionIndex: number;
};

export type GameConfig = {
  playerCount: 2 | 3 | 4;
  cardsPerPlayer: number;
  direction: "CLOCKWISE" | "COUNTER_CLOCKWISE";
  drawRule: "NO_DRAW";
};

export type MoveMetrics = {
  directWinRate: number;
  blockedWinRate: number;
  lossRate: number;
  nextPlayerPassRate: number;
  selfLockRisk: number;
  averageRemainingPips: number;
  sampleCount: number;
};

export type RecommendationResult = {
  moves: Array<{
    placement: LegalPlacement;
    metrics: MoveMetrics;
    utility: number;
    reasons: string[];
    confidence: "rendah" | "sedang" | "tinggi";
  }>;
  status: "HEURISTIC" | "SIMULATED";
  totalSamples: number;
};

export type GameState = {
  config: GameConfig;
  players: Player[];
  myHand: Tile[];
  initialMyHand: Tile[];
  actions: GameAction[];
  currentPlayerId: string;
  recommendation: RecommendationResult | null;
  simulationStatus: "IDLE" | "RUNNING" | "READY" | "ERROR";
};
