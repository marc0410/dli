import "fake-indexeddb/auto";
import test from "node:test";
import assert from "node:assert/strict";
import {
  loadMission,
  saveMission,
  cacheExamples,
  readExamples,
  recoveryExport,
} from "../storage/local";
import { initialState } from "../engine/session";
import { examples } from "../content/catalogue";
test("atomic persistence, stale tab rejection, previous snapshot and example cache", async () => {
  assert.equal(await loadMission(), null);
  const s = initialState();
  s.revision = 1;
  await saveMission(s);
  assert.deepEqual(await loadMission(), s);
  const next = { ...s, revision: 2, netMs: 1000 };
  await saveMission(next);
  await assert.rejects(() => saveMission({ ...s, netMs: 800 }));
  assert.deepEqual(await loadMission(), next);
  assert.deepEqual(await recoveryExport(), s);
  await cacheExamples(
    "m0001",
    examples.filter((e) => e.unitId === "m0001"),
  );
  assert.equal((await readExamples("m0001"))?.length, 6);
});
