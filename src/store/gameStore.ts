import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  GameConfig, GameAction, Player, Tile, RecommendationResult,
} from "@/domain/domino/types";
import { tileId } from "@/domain/domino/tiles";
import { uid } from "@/lib/id";
import { deriveBoard, getBoardEnds } from "@/domain/domino/board";
import { derivePassConstraints } from "@/domain/domino/constraints";
import { derivePlayerCardCounts, deriveRemainingTiles, getNextPlayerId } from "@/domain/domino/reducer";
import { getLegalPlacements } from "@/domain/domino/legalMoves";
import { runMonteCarloRecommendation, SimInput } from "@/domain/domino/simulation";

type Phase = "landing" | "setup-players" | "setup-hand" | "setup-turn" | "game" | "result";

type ActionInput =
  | { type: "PLAY"; playerId: string; tile: Tile; side: "LEFT" | "RIGHT" | "OPENING" }
  | { type: "PASS"; playerId: string; observedEnds: [number, number] };

interface GameStore {
  phase: Phase;
  config: GameConfig;
  players: Player[];
  myHand: Tile[];
  initialMyHand: Tile[];
  actions: GameAction[];
  currentPlayerId: string;
  recommendation: RecommendationResult | null;
  simulationStatus: "IDLE" | "RUNNING" | "READY" | "ERROR";
  firstPlayerId: string;

  setPhase: (phase: Phase) => void;
  setPlayerCount: (count: 2 | 3 | 4) => void;
  setMyHand: (hand: Tile[]) => void;
  setPlayers: (players: Player[]) => void;
  setFirstPlayer: (id: string) => void;
  setDirection: (dir: GameConfig["direction"]) => void;
  startGame: () => void;
  addAction: (action: ActionInput) => void;
  undo: () => void;
  setRecommendation: (r: RecommendationResult | null) => void;
  setSimulationStatus: (s: GameStore["simulationStatus"]) => void;
  reset: () => void;

  // Derived
  getBoard: () => ReturnType<typeof deriveBoard>;
  getBoardEnds: () => [number, number] | null;
  getRemainingTiles: () => Tile[];
  getPlayerCounts: () => Map<string, number>;
  getConstraints: () => ReturnType<typeof derivePassConstraints>;
  getCurrentHand: () => Tile[];
  getLegalMoves: () => ReturnType<typeof getLegalPlacements>;
  computeRecommendation: () => void;
}

const defaultConfig: GameConfig = {
  playerCount: 4,
  cardsPerPlayer: 7,
  direction: "CLOCKWISE",
  drawRule: "NO_DRAW",
};

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      phase: "landing",
      config: defaultConfig,
      players: [],
      myHand: [],
      initialMyHand: [],
      actions: [],
      currentPlayerId: "",
      recommendation: null,
      simulationStatus: "IDLE",
      firstPlayerId: "",

      setPhase: (phase) => set({ phase }),
      setPlayerCount: (count) => {
        // 4p: 7/ea stock=0; 3p: 9/ea stock=1; 2p: 7/ea stock=14
        const cardsPerPlayer = count === 3 ? 9 : 7;
        set({
          config: { ...get().config, playerCount: count, cardsPerPlayer },
        });
      },
      setMyHand: (hand) => set({ myHand: hand, initialMyHand: hand }),
      setPlayers: (players) => set({ players }),
      setFirstPlayer: (id) => set({ firstPlayerId: id }),
      setDirection: (dir) => set({ config: { ...get().config, direction: dir } }),

      startGame: () => {
        const { firstPlayerId } = get();
        set({ phase: "game", currentPlayerId: firstPlayerId, actions: [], recommendation: null });
      },

      addAction: (actionData) => {
        const id = uid();
        const timestamp = Date.now();
        const action = { ...actionData, id, timestamp } as GameAction;
        const { actions, players, config } = get();
        const newActions = [...actions, action];
        const nextPlayer = getNextPlayerId(action.playerId, players, config.direction);
        set({ actions: newActions, currentPlayerId: nextPlayer, recommendation: null });
      },

      undo: () => {
        const { actions, players, config, firstPlayerId } = get();
        if (actions.length === 0) return;
        const newActions = actions.slice(0, -1);
        let currentPlayerId = firstPlayerId;
        if (newActions.length > 0) {
          const lastAction = newActions[newActions.length - 1];
          currentPlayerId = getNextPlayerId(lastAction.playerId, players, config.direction);
        }
        set({ actions: newActions, currentPlayerId, recommendation: null });
      },

      setRecommendation: (r) => set({ recommendation: r }),
      setSimulationStatus: (s) => set({ simulationStatus: s }),

      reset: () => set({
        phase: "landing",
        config: defaultConfig,
        players: [],
        myHand: [],
        initialMyHand: [],
        actions: [],
        currentPlayerId: "",
        recommendation: null,
        simulationStatus: "IDLE",
        firstPlayerId: "",
      }),

      getBoard: () => deriveBoard(get().actions),
      getBoardEnds: () => getBoardEnds(deriveBoard(get().actions)),
      getRemainingTiles: () => deriveRemainingTiles(get().initialMyHand, get().actions),
      getPlayerCounts: () => derivePlayerCardCounts(get().players, get().actions),
      getConstraints: () => derivePassConstraints(get().actions),
      getCurrentHand: () => {
        const { initialMyHand, actions } = get();
        const played = new Set<string>();
        const userId = get().players.find((p) => p.isUser)?.id;
        for (const a of actions) {
          if (a.type === "PLAY" && a.playerId === userId) {
            played.add(tileId(a.tile));
          }
        }
        return initialMyHand.filter((t) => !played.has(tileId(t)));
      },
      getLegalMoves: () => {
        const hand = get().getCurrentHand();
        const board = get().getBoard();
        return getLegalPlacements(hand, board);
      },
      computeRecommendation: () => {
        const state = get();
        const userId = state.players.find((p) => p.isUser)?.id;
        if (!userId || state.currentPlayerId !== userId) return;

        const simInput: SimInput = {
          myHand: state.getCurrentHand(),
          board: state.getBoard(),
          actions: state.actions,
          players: state.players.map((p) => ({ id: p.id, isUser: p.isUser })),
          playerCounts: state.getPlayerCounts(),
          constraints: state.getConstraints(),
          currentPlayerId: state.currentPlayerId,
          direction: state.config.direction,
        };

        const result = runMonteCarloRecommendation(simInput);
        set({ recommendation: result });
      },
    }),
    {
      name: "gaple-game-state",
      partialize: (state) => ({
        phase: state.phase,
        config: state.config,
        players: state.players,
        myHand: state.myHand,
        initialMyHand: state.initialMyHand,
        actions: state.actions,
        currentPlayerId: state.currentPlayerId,
        firstPlayerId: state.firstPlayerId,
      }),
    }
  )
);
