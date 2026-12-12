import { senseRules } from "../content/polysemy";
import type {
  Attempt,
  MissionState,
  Settings,
  UnitProgress,
} from "../domain/types";
export const intervals = [
  10 * 60_000,
  86400_000,
  3 * 86400_000,
  7 * 86400_000,
  14 * 86400_000,
];
export const normalize = (s: string) =>
  s
    .normalize("NFKC")
    .toLocaleLowerCase("en")
    .replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
export const typingMatches = (answer: string, expected: string) =>
  normalize(answer) === normalize(expected);
export function project(
  attempts: Attempt[],
  exposed: boolean,
  settings: Pick<Settings, "recognizedContexts" | "automaticContexts">,
): UnitProgress {
  const p: UnitProgress = {
    stage: exposed ? "exposed" : "unseen",
    confidence: 0,
    successfulContextIds: [],
    interval: 0,
  };
  const times: number[] = [];
  for (const a of attempts) {
    p.lastSeen = a.createdAt;
    // Production and assisted answers never promote receptive mastery.
    if (
      ["typing", "personal", "contrast"].includes(a.exercise) ||
      a.outcome === "uncertain" ||
      a.outcome === "skipped"
    )
      continue;
    const correct = a.outcome === "correct" && a.hints === 0;
    if (correct) {
      if (!p.firstCorrect) p.firstCorrect = a.createdAt;
      if (a.independent && !p.successfulContextIds.includes(a.exampleId)) {
        p.successfulContextIds.push(a.exampleId);
        if (a.recognitionMs !== undefined) times.push(a.recognitionMs);
      }
      p.confidence = Math.min(1, p.confidence + 0.2);
      p.dueAt = new Date(
        Date.parse(a.createdAt) +
          intervals[Math.min(p.interval, intervals.length - 1)],
      ).toISOString();
      p.interval = Math.min(p.interval + 1, intervals.length - 1);
      const n = p.successfulContextIds.length;
      if (n >= settings.recognizedContexts) p.stage = "recognized";
      if (
        n >= settings.automaticContexts &&
        times.length >= 3 &&
        times.at(-1)! < times[0]
      )
        p.stage = "automatic";
      if (
        n >= settings.recognizedContexts &&
        Date.parse(a.createdAt) - Date.parse(p.firstCorrect) >= 7 * 86400_000
      )
        p.stage = "retained";
    } else if (a.outcome !== "correct") {
      p.confidence = Math.max(0, p.confidence - 0.25);
      p.interval = 0;
      p.dueAt = new Date(Date.parse(a.createdAt) + intervals[0]).toISOString();
      if (p.stage === "automatic" || p.stage === "retained")
        p.stage = "recognized";
    }
  }
  return p;
}
export function unitProgress(
  state: MissionState,
  unitId: string,
  senseId?: string,
) {
  const attempts = state.attempts.filter(
    (a) => a.unitId === unitId && (!senseId || a.senseId === senseId),
  );
  const result = project(
    attempts,
    state.exposures.some((e) => e.unitId === unitId),
    state.enrollment.settings,
  );
  if (!senseId && senseRules[unitId]) {
    const levels = [
      "unseen",
      "exposed",
      "recognized",
      "automatic",
      "retained",
    ] as const;
    const senses = Object.keys(senseRules[unitId].labels).map((id) =>
      project(
        attempts.filter((a) => a.senseId === `${unitId}-${id}`),
        state.exposures.some((e) => e.unitId === unitId),
        state.enrollment.settings,
      ),
    );
    result.stage =
      levels[Math.min(...senses.map((p) => levels.indexOf(p.stage)))];
  }
  return result;
}
export function dueUnits(state: MissionState, ids: string[], now = Date.now()) {
  return ids
    .filter((id) => {
      const p = unitProgress(state, id);
      return p.dueAt && Date.parse(p.dueAt) <= now;
    })
    .sort((a, b) =>
      unitProgress(state, a).dueAt!.localeCompare(
        unitProgress(state, b).dueAt!,
      ),
    );
}
export function errorMemory(state: MissionState) {
  const errors = new Map<
    string,
    { unitId: string; count: number; last: Attempt }
  >();
  for (const a of state.attempts)
    if (a.outcome === "incorrect" || a.outcome === "partial") {
      const key = `${a.unitId}:${a.senseId}`;
      errors.set(key, {
        unitId: a.unitId,
        count: (errors.get(key)?.count ?? 0) + 1,
        last: a,
      });
    }
  return [...errors.values()].sort((a, b) => b.count - a.count);
}
export function median(values: number[]) {
  const s = [...values].sort((a, b) => a - b);
  return s.length
    ? (s[Math.floor((s.length - 1) / 2)] + s[Math.floor(s.length / 2)]) / 2
    : null;
}
