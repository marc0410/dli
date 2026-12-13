import test from "node:test";
import assert from "node:assert/strict";
import { units, examples } from "../content/catalogue";
import {
  initialState,
  createSession,
  activateExample,
  recordAttempt,
  advanceUnit,
  chooseExample,
} from "../engine/session";
import { dayPlan, calendarDay, makeQueue } from "../engine/scheduler";
import {
  project,
  unitProgress,
  dueUnits,
  typingMatches,
  intervals,
} from "../engine/progress";
import { validateContent, quotas } from "../domain/content-validation";
import { validateImport } from "../storage/local";
import { pedagogicalPriority } from "../domain/priority";
import type { Attempt } from "../domain/types";
const start = new Date("2026-01-01T12:00:00Z");
const settings = initialState(start).enrollment.settings;
function attempt(overrides: Partial<Attempt> = {}): Attempt {
  return {
    id: "a",
    unitId: "m0002",
    senseId: "m0002-main",
    exampleId: "e1",
    cycle: 1,
    exercise: "probe",
    answer: "comprendre",
    outcome: "correct",
    hints: 0,
    independent: true,
    recognitionMs: 2000,
    createdAt: start.toISOString(),
    contentVersion: 1,
    source: "self",
    ...overrides,
  };
}
test("calendar has 2000 ranks each cycle, identical IDs, 6000 planned passages", () => {
  assert.equal(
    Array.from({ length: 21 }, (_, i) => dayPlan(i + 1).volume).reduce(
      (a, b) => a + b,
    ),
    6000,
  );
  for (let d = 1; d <= 7; d++) {
    assert.equal(dayPlan(d).from, dayPlan(d + 7).from);
    assert.equal(dayPlan(d).to, dayPlan(d + 14).to);
  }
  assert.equal(calendarDay("2026-03-28", "2026-03-30"), 3);
});
test("new quota totals and cumulative content contracts", () => {
  for (const t of [400, 1000, 2000] as const)
    assert.equal(
      quotas[t].reduce((a, b) => a + b, 0),
      t,
    );
  assert.deepEqual(validateContent(units, examples).errors, []);
  assert.deepEqual(validateContent(units, examples, 400).errors, []);
  const incomplete = units.filter((unit) => unit.rank < 400);
  const incompleteExamples = examples.filter((example) =>
    incomplete.some((unit) => unit.id === example.unitId),
  );
  assert.ok(validateContent(incomplete, incompleteExamples, 400).errors.length);
});
test("exposure is not recognition, repeats/hints/skips/uncertain never promote", () => {
  assert.equal(project([], true, settings).stage, "exposed");
  for (const changes of [
    { hints: 1 },
    { independent: false },
    { outcome: "skipped" as const },
    { outcome: "uncertain" as const },
  ])
    assert.notEqual(
      project(
        [attempt(changes), attempt({ ...changes, id: "b", exampleId: "e2" })],
        true,
        settings,
      ).stage,
      "recognized",
    );
});
test("independent recognition, faster three-context automatic, delayed retention and downgrade", () => {
  const a = attempt(),
    b = attempt({ id: "b", exampleId: "e2", recognitionMs: 1800 }),
    c = attempt({ id: "c", exampleId: "e3", recognitionMs: 1000 });
  assert.equal(project([a, b], true, settings).stage, "recognized");
  assert.equal(project([a, b, c], true, settings).stage, "automatic");
  const d = attempt({
    id: "d",
    createdAt: "2026-01-08T12:00:00Z",
    exampleId: "e4",
  });
  assert.equal(project([a, b, c, d], true, settings).stage, "retained");
  assert.equal(
    project([a, b, c, d, attempt({ outcome: "incorrect" })], true, settings)
      .stage,
    "recognized",
  );
});
test("polysemy cannot validate other senses", () => {
  const state = initialState(start);
  state.attempts = [
    attempt({ unitId: "m0012", senseId: "m0012-would" }),
    attempt({
      unitId: "m0012",
      senseId: "m0012-would",
      id: "b",
      exampleId: "e2",
    }),
  ];
  assert.equal(unitProgress(state, "m0012", "m0012-would").stage, "recognized");
  assert.notEqual(unitProgress(state, "m0012").stage, "recognized");
});
test("one due date per unit and no review before deadline", () => {
  const s = initialState(start);
  s.attempts = [attempt()];
  assert.deepEqual(
    dueUnits(s, ["m0002"], start.getTime() + intervals[0] - 1),
    [],
  );
  assert.deepEqual(dueUnits(s, ["m0002"], start.getTime() + intervals[0]), [
    "m0002",
  ]);
});
test("uncertain correction does not penalize confidence", () => {
  const a = attempt(),
    p = project([a], true, settings);
  assert.equal(
    project([a, attempt({ outcome: "uncertain" })], true, settings).confidence,
    p.confidence,
  );
});
test("typing handles French accents, curly apostrophes and punctuation without accepting wrong words", () => {
  assert.ok(typingMatches("I’m ready!", "I'm ready."));
  assert.ok(typingMatches("Voilà, déjà.", "Voilà déjà"));
  assert.ok(!typingMatches("I was ready", "I am ready"));
});
test("fast track and exact snapshot restoration preserve cursor/draft/feedback", () => {
  let s = initialState(start);
  s.session = createSession(s, units, "learn", "session", start);
  const e = examples.find((e) => e.unitId === "m0002")!;
  s = activateExample(s, e, "probe");
  s.session!.draft = "comprendre";
  s = recordAttempt(s, e, "correct", "a", "self", start);
  assert.equal(s.session!.nextStep, "transfer");
  assert.deepEqual(
    validateImport(
      JSON.parse(JSON.stringify(s)),
      units.map((u) => u.id),
    ),
    JSON.parse(JSON.stringify(s)),
  );
  const again = recordAttempt(s, e, "correct", "a", "self", start);
  assert.equal(again.attempts.length, 1);
  s = advanceUnit(s);
  assert.equal(s.session!.cursor, 1);
});
test("mistake routes through discovery; fresh transfer has another ID", () => {
  let s = initialState(start);
  s.session = createSession(s, units, "learn", "s", start);
  const own = examples.filter((e) => e.unitId === "m0001");
  s = activateExample(s, own[0], "probe");
  s = recordAttempt(s, own[0], "incorrect", "a", "self", start);
  assert.equal(s.session!.nextStep, "discovery");
  assert.notEqual(chooseExample(s, own, true).id, own[0].id);
});
test("pause/day changes keep missed work and enforce load limit", () => {
  const s = initialState(start);
  s.enrollment.day = 8;
  s.enrollment.settings.dailyLimit = 10;
  assert.equal(makeQueue(s, units, "learn", start.getTime()).length, 10);
  assert.equal(makeQueue(s, units, "learn", start.getTime())[0], "m0001");
  s.enrollment.day = 2;
  assert.equal(makeQueue(s, units, "learn", start.getTime())[0], "m0001");
});
test("untrusted imports reject future versions, invalid enum, duplicate IDs and negative time", () => {
  const s = initialState(start);
  assert.throws(() => validateImport({ ...s, version: 2 }));
  assert.throws(() => validateImport({ ...s, netMs: -1 }));
  assert.throws(() =>
    validateImport({ ...s, attempts: [attempt({ outcome: "bad" as never })] }),
  );
  assert.throws(() =>
    validateImport({ ...s, attempts: [attempt(), attempt()] }),
  );
});
test("missing frequency stays missing", () => {
  assert.equal(
    pedagogicalPriority({
      frequency: null,
      versatility: 0.5,
      productivity: 0.5,
      readingUtility: 0.5,
      frenchDifficulty: 0.5,
    }).score,
    null,
  );
  assert.equal(
    pedagogicalPriority({
      frequency: 1,
      versatility: 1,
      productivity: 1,
      readingUtility: 1,
      frenchDifficulty: 1,
    }).score,
    1,
  );
});

test("literary matching respects word boundaries, pronouns and used-to ambiguity", async () => {
  const { findCandidates } = await import("../domain/matching");
  assert.ok(
    findCandidates("I figured it out.", units).some(
      (m) => m.unit.id === "m0002" && m.kind === "separable",
    ),
  );
  assert.ok(
    !findCandidates("Forget the signal.", units).some(
      (m) => m.unit.canonical === "get",
    ),
  );
  const candidates = findCandidates("I am used to working here.", units);
  assert.ok(candidates.some((m) => m.unit.id === "m0041"));
  assert.ok(!candidates.some((m) => m.unit.id === "m0004"));
  const genericWords = findCandidates(
    "I have a map and I want it. What is it for?",
    units,
  );
  assert.ok(
    !genericWords.some((m) =>
      ["m0322", "m0324", "m0333", "m0340"].includes(m.unit.id),
    ),
  );
  const conditional = findCandidates(
    "If it rains, we will stay inside.",
    units,
  );
  assert.ok(conditional.some((m) => m.unit.id === "m0308"));
  assert.ok(!conditional.some((m) => ["m0309", "m0310"].includes(m.unit.id)));
});

test("recurrent errors return within the next four units while respecting the block limit", () => {
  const s = initialState(start);
  s.attempts = [
    attempt({ unitId: "m0020", senseId: "m0020-main", outcome: "incorrect" }),
  ];
  const queue = makeQueue(s, units, "learn", start.getTime());
  assert.equal(queue[3], "m0020");
  assert.equal(queue.length, 25);
  assert.equal(new Set(queue).size, queue.length);
});
test("import validates the unit sense and context association", () => {
  const s = initialState(start);
  s.attempts = [attempt({ exampleId: "m0002-c1-1" })];
  assert.equal(validateImport(s, units).attempts.length, 1);
  assert.throws(() =>
    validateImport(
      {
        ...s,
        attempts: [attempt({ senseId: "m0001-main", exampleId: "m0002-c1-1" })],
      },
      units,
    ),
  );
  assert.throws(() =>
    validateImport(
      { ...s, attempts: [attempt({ exampleId: "m0001-c1-1" })] },
      units,
    ),
  );
});
