import type {
  Attempt,
  Example,
  Exercise,
  MissionState,
  Outcome,
  Session,
  Step,
  Unit,
} from "../domain/types";
import { localDate, dayPlan, makeQueue } from "./scheduler";
export function initialState(now = new Date()): MissionState {
  return {
    version: 1,
    contentVersion: 1,
    revision: 0,
    enrollment: {
      startDate: localDate(now),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      day: 1,
      paused: false,
      settings: {
        minutes: 25,
        block: 25,
        dailyLimit: 50,
        full: false,
        theme: "light",
        fontSize: 32,
        lineHeight: 1.55,
        translation: true,
        reducedMotion: false,
        recognizedContexts: 2,
        automaticContexts: 3,
        shortcuts: true,
      },
    },
    attempts: [],
    exposures: [],
    saved: [],
    assessments: [],
    session: null,
    completedDays: [],
    netMs: 0,
  };
}
export function createSession(
  state: MissionState,
  units: Unit[],
  mode: "learn" | "review",
  id: string,
  now = new Date(),
): Session {
  return {
    id,
    queue: makeQueue(state, units, mode, now.getTime()),
    cursor: 0,
    cycle: dayPlan(state.enrollment.day).cycle,
    day: state.enrollment.day,
    mode,
    step: "probe",
    exercise: "probe",
    exampleId: "",
    draft: "",
    submitted: false,
    hints: 0,
    promptMs: 0,
    typingMs: 0,
    elapsedMs: 0,
    paused: false,
    full: state.enrollment.settings.full,
    completed: [],
    startedAt: now.toISOString(),
    fresh: true,
  };
}
export function chooseExample(
  state: MissionState,
  examples: Example[],
  transfer = false,
): Example {
  const s = state.session!;
  const unseen = (e: Example) =>
    !state.exposures.some((x) => x.exampleId === e.id) &&
    !state.attempts.some((a) => a.exampleId === e.id);
  const cycle = examples.filter((e) => e.cycle === s.cycle);
  return (
    (transfer
      ? cycle.filter((e) => e.id !== s.exampleId).find(unseen)
      : cycle.find(unseen)) ??
    cycle[transfer ? 1 : 0] ??
    examples[0]
  );
}
export function activateExample(
  state: MissionState,
  example: Example,
  step: Step,
): MissionState {
  const fresh =
    !state.exposures.some((e) => e.exampleId === example.id) &&
    !state.attempts.some((a) => a.exampleId === example.id);
  return {
    ...state,
    session: {
      ...state.session!,
      exampleId: example.id,
      step,
      exercise: step === "discovery" ? "recall" : (step as Exercise),
      draft: "",
      submitted: false,
      hints: step === "discovery" ? 1 : 0,
      recognitionMs: undefined,
      promptMs: 0,
      typingMs: 0,
      fresh,
    },
  };
}
export function expose(
  state: MissionState,
  example: Example,
  now = new Date(),
): MissionState {
  return {
    ...state,
    exposures: state.exposures.some((e) => e.exampleId === example.id)
      ? state.exposures
      : [
          ...state.exposures,
          {
            unitId: example.unitId,
            exampleId: example.id,
            createdAt: now.toISOString(),
          },
        ],
  };
}
export function recordAttempt(
  state: MissionState,
  example: Example,
  outcome: Outcome,
  id: string,
  source: "self" | "deterministic",
  now = new Date(),
): MissionState {
  const s = state.session!;
  if (s.step === "feedback" || state.attempts.some((a) => a.id === id))
    return state;
  const a: Attempt = {
    id,
    unitId: example.unitId,
    senseId: example.senseId,
    exampleId: example.id,
    cycle: s.cycle,
    exercise: s.exercise,
    answer: s.draft,
    outcome,
    hints: s.hints,
    independent: s.fresh,
    recognitionMs: s.recognitionMs,
    typingMs: s.typingMs,
    createdAt: now.toISOString(),
    contentVersion: example.version,
    source,
  };
  let next: Step = "summary";
  if (outcome !== "skipped") {
    if (s.step === "probe")
      next = outcome === "correct" && !s.full ? "transfer" : "discovery";
    else if (s.step === "recall") next = "transfer";
    else if (s.step === "transfer" && s.full) next = "typing";
    else if (s.step === "typing") next = "personal";
  }
  return {
    ...expose(state, example, now),
    attempts: [...state.attempts, a],
    session: {
      ...s,
      step: "feedback",
      lastOutcome: outcome,
      nextStep: next,
      submitted: true,
    },
  };
}
export function advanceUnit(state: MissionState): MissionState {
  const s = state.session!;
  const completed = [...new Set([...s.completed, s.queue[s.cursor]])];
  const cursor = s.cursor + 1;
  return {
    ...state,
    session: {
      ...s,
      completed,
      cursor,
      step: cursor >= s.queue.length ? "summary" : "probe",
      exercise: "probe",
      exampleId: "",
      draft: "",
      submitted: false,
      hints: 0,
      recognitionMs: undefined,
      promptMs: 0,
      typingMs: 0,
      fresh: true,
      nextStep: undefined,
    },
  };
}
