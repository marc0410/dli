export interface PriorityEvidence {
  frequency: number | null;
  versatility: number;
  productivity: number;
  readingUtility: number;
  frenchDifficulty: number;
}
export const priorityWeights = {
  frequency: 0.35,
  versatility: 0.2,
  productivity: 0.2,
  readingUtility: 0.15,
  frenchDifficulty: 0.1,
} as const;
export function pedagogicalPriority(e: PriorityEvidence) {
  for (const value of Object.values(e))
    if (value !== null && (!Number.isFinite(value) || value < 0 || value > 1))
      throw new Error("Priority criteria must be normalized in [0,1]");
  if (e.frequency === null)
    return {
      score: null,
      reason: "Measured frequency missing; do not invent a complete score",
    };
  return {
    score: Object.entries(priorityWeights).reduce(
      (sum, [key, weight]) => sum + e[key as keyof PriorityEvidence]! * weight,
      0,
    ),
    reason: "Editorial heuristic; not a validated learning predictor",
  };
}
