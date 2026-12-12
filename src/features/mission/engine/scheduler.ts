import type { Cycle, MissionState, Unit } from "../domain/types";
import { dueUnits, errorMemory, unitProgress } from "./progress";
export const ranges = [
  [1, 400],
  [401, 700],
  [701, 1000],
  [1001, 1250],
  [1251, 1500],
  [1501, 1750],
  [1751, 2000],
] as const;
export function dayPlan(day: number) {
  const d = Math.max(1, Math.min(21, day));
  const [from, to] = ranges[(d - 1) % 7];
  return {
    cycle: (Math.floor((d - 1) / 7) + 1) as Cycle,
    cycleDay: ((d - 1) % 7) + 1,
    from,
    to,
    volume: to - from + 1,
  };
}
export function localDate(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
export function calendarDay(start: string, today = localDate()) {
  return Math.max(
    1,
    Math.floor(
      (Date.parse(`${today}T12:00:00Z`) - Date.parse(`${start}T12:00:00Z`)) /
        86400_000,
    ) + 1,
  );
}
export function makeQueue(
  state: MissionState,
  units: Unit[],
  mode: "learn" | "review",
  now = Date.now(),
) {
  const ids = units.map((u) => u.id),
    due = dueUnits(state, ids, now),
    plan = dayPlan(state.enrollment.day);
  const done = new Set(
    state.attempts
      .filter(
        (a) =>
          a.cycle === plan.cycle &&
          a.exercise === "transfer" &&
          a.outcome !== "skipped",
      )
      .map((a) => a.unitId),
  );
  const current = units
    .filter((u) => u.rank >= plan.from && u.rank <= plan.to && !done.has(u.id))
    .map((u) => u.id);
  const catchup = units
    .filter((u) => u.rank < plan.from && !done.has(u.id))
    .map((u) => u.id);
  const weak = errorMemory(state)
    .filter((e) => unitProgress(state, e.unitId).confidence < 0.8)
    .map((e) => e.unitId);
  // Revisit a known difficulty after every three new units, without losing missed work.
  const interleaved: string[] = [];
  const newWork = [...current, ...catchup].filter((id) => !weak.includes(id));
  const pendingErrors = [...new Set(weak)].filter((id) => ids.includes(id));
  while (newWork.length || pendingErrors.length) {
    interleaved.push(...newWork.splice(0, 3));
    const error = pendingErrors.shift();
    if (error) interleaved.push(error);
  }
  const candidates =
    mode === "review"
      ? [...pendingErrors, ...weak, ...due]
      : [...interleaved, ...due];
  const today = localDate(new Date(now));
  const alreadyToday = new Set(
    state.attempts
      .filter(
        (a) =>
          localDate(new Date(a.createdAt)) === today &&
          a.exercise === "transfer",
      )
      .map((a) => a.unitId),
  ).size;
  const remaining = Math.max(
    0,
    state.enrollment.settings.dailyLimit - alreadyToday,
  );
  return [...new Set(candidates)].slice(
    0,
    Math.min(state.enrollment.settings.block, remaining),
  );
}
