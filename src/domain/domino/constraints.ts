import { GameAction, PassConstraint } from "./types";

export function derivePassConstraints(actions: GameAction[]): PassConstraint[] {
  const constraints: PassConstraint[] = [];
  actions.forEach((action, index) => {
    if (action.type === "PASS") {
      const ends = [...new Set(action.observedEnds)];
      constraints.push({
        playerId: action.playerId,
        ends,
        actionIndex: index,
      });
    }
  });
  return constraints;
}

/** Numbers a player definitely does NOT have, based on pass constraints */
export function getPlayerExcludedNumbers(
  playerId: string,
  constraints: PassConstraint[]
): Set<number> {
  const excluded = new Set<number>();
  for (const c of constraints) {
    if (c.playerId === playerId) {
      for (const n of c.ends) {
        excluded.add(n);
      }
    }
  }
  return excluded;
}
