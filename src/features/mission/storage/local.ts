import type { Example, MissionState, Unit } from "../domain/types";
let connection: Promise<IDBDatabase> | undefined;
function database() {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("dli-mission-v1", 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore("state");
      r.result.createObjectStore("examples");
    };
    r.onsuccess = () => {
      r.result.onversionchange = () => {
        r.result.close();
        connection = undefined;
      };
      resolve(r.result);
    };
    r.onerror = () => {
      connection = undefined;
      reject(
        new Error(
          "Stockage local indisponible. Exportez votre progression avant de fermer.",
        ),
      );
    };
    r.onblocked = () =>
      reject(
        new Error("Fermez les autres onglets DLI pour ouvrir le stockage."),
      );
  });
  return connection;
}
export async function loadMission(): Promise<MissionState | null> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const r = db.transaction("state").objectStore("state").get("current");
    r.onsuccess = () => {
      try {
        resolve(r.result ? validateImport(r.result) : null);
      } catch (e) {
        reject(e);
      }
    };
    r.onerror = () => reject(r.error);
  });
}
export async function saveMission(state: MissionState): Promise<void> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("state", "readwrite"),
      store = tx.objectStore("state"),
      r = store.get("current");
    let conflict = false;
    r.onsuccess = () => {
      const before = r.result as MissionState | undefined;
      if ((before?.revision ?? 0) !== state.revision - 1) {
        conflict = true;
        tx.abort();
        return;
      }
      if (before) store.put(before, "backup");
      store.put(state, "current");
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () =>
      reject(
        new Error(
          conflict
            ? "La progression a changé dans un autre onglet. Exportez cette version puis rechargez avant de continuer."
            : "Sauvegarde interrompue. Exportez votre progression.",
        ),
      );
  });
}
export async function readExamples(id: string): Promise<Example[] | null> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const r = db.transaction("examples").objectStore("examples").get(id);
    r.onsuccess = () => resolve(r.result ?? null);
    r.onerror = () => reject(r.error);
  });
}
export async function cacheExamples(
  id: string,
  examples: Example[],
): Promise<void> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const t = db.transaction("examples", "readwrite");
    t.objectStore("examples").put(examples, id);
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error);
  });
}
export async function recoveryExport(): Promise<unknown> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const r = db.transaction("state").objectStore("state").get("backup");
    r.onsuccess = () => resolve(r.result ?? null);
    r.onerror = () => reject(r.error);
  });
}
const object = (x: unknown): x is Record<string, unknown> =>
  !!x && typeof x === "object" && !Array.isArray(x);
const integer = (x: unknown, min: number, max: number) =>
  typeof x === "number" && Number.isInteger(x) && x >= min && x <= max;
const str = (x: unknown, max = 10000) =>
  typeof x === "string" && x.length <= max;
const date = (x: unknown) =>
  str(x, 50) && Number.isFinite(Date.parse(x as string));
function assert(test: unknown, message: string): asserts test {
  if (!test)
    throw new Error(
      `Sauvegarde invalide : ${message}. Aucune donnée remplacée.`,
    );
}
export function validateImport(
  value: unknown,
  known?: string[] | Unit[],
): MissionState {
  assert(object(value), "objet attendu");
  const knownIds = known?.map((u) => (typeof u === "string" ? u : u.id));
  const knownUnits = known?.filter((u): u is Unit => typeof u !== "string");
  const v = value;
  assert(
    v.version === 1 && v.contentVersion === 1,
    "version non prise en charge",
  );
  assert(integer(v.revision, 0, 1e9), "révision");
  assert(object(v.enrollment), "inscription");
  const en = v.enrollment;
  assert(
    date(en.startDate) &&
      str(en.timezone, 100) &&
      integer(en.day, 1, 21) &&
      typeof en.paused === "boolean",
    "calendrier",
  );
  assert(object(en.settings), "réglages");
  const s = en.settings;
  assert(
    integer(s.minutes, 5, 480) &&
      [25, 50].includes(s.block as number) &&
      integer(s.dailyLimit, 1, 2000) &&
      ["light", "dark"].includes(s.theme as string) &&
      integer(s.fontSize, 20, 44) &&
      typeof s.lineHeight === "number" &&
      s.lineHeight >= 1.2 &&
      s.lineHeight <= 2.2,
    "réglages bornés",
  );
  assert(
    ["full", "translation", "reducedMotion", "shortcuts"].every(
      (k) => typeof s[k] === "boolean",
    ) &&
      integer(s.recognizedContexts, 2, 6) &&
      integer(s.automaticContexts, 3, 6),
    "seuils",
  );
  for (const key of [
    "attempts",
    "exposures",
    "saved",
    "assessments",
    "completedDays",
  ])
    assert(
      Array.isArray(v[key]) && (v[key] as unknown[]).length <= 100000,
      `liste ${key}`,
    );
  const idOk = (id: unknown) =>
    str(id, 80) &&
    /^m\d{4}$/.test(id as string) &&
    (!knownIds || knownIds.includes(id as string));
  const ids = new Set<string>();
  for (const raw of v.attempts as unknown[]) {
    assert(object(raw), "tentative");
    const a = raw;
    assert(
      str(a.id, 100) && !ids.has(a.id as string),
      "identifiant tentative unique",
    );
    ids.add(a.id as string);
    assert(
      idOk(a.unitId) &&
        str(a.senseId, 100) &&
        str(a.exampleId, 100) &&
        integer(a.cycle, 1, 3) &&
        date(a.createdAt),
      "références tentative",
    );
    if (knownUnits?.length) {
      const unit = knownUnits.find((u) => u.id === a.unitId);
      assert(
        unit?.senses.some((s) => s.id === a.senseId),
        "sens inconnu",
      );
      const prefix =
        a.exercise === "assessment"
          ? `blind-${a.unitId}-`
          : a.exercise === "contrast"
            ? "contrast-"
            : `${a.unitId}-c`;
      assert(
        (a.exampleId as string).startsWith(prefix),
        "contexte incompatible",
      );
    }
    assert(
      [
        "probe",
        "recall",
        "transfer",
        "typing",
        "personal",
        "assessment",
        "contrast",
      ].includes(a.exercise as string) &&
        ["correct", "partial", "incorrect", "uncertain", "skipped"].includes(
          a.outcome as string,
        ) &&
        ["self", "deterministic"].includes(a.source as string),
      "résultat",
    );
    assert(
      str(a.answer) &&
        integer(a.hints, 0, 100) &&
        typeof a.independent === "boolean" &&
        integer(a.contentVersion, 1, 100),
      "réponse",
    );
    for (const k of ["recognitionMs", "typingMs"])
      assert(
        a[k] === undefined ||
          (typeof a[k] === "number" &&
            Number.isFinite(a[k]) &&
            (a[k] as number) >= 0),
        "durée tentative",
      );
  }
  for (const e of v.exposures as unknown[])
    assert(
      object(e) && idOk(e.unitId) && str(e.exampleId, 100) && date(e.createdAt),
      "exposition",
    );
  for (const e of v.saved as unknown[])
    assert(
      object(e) &&
        idOk(e.unitId) &&
        str(e.note, 2000) &&
        typeof e.favorite === "boolean",
      "carnet",
    );
  for (const a of v.assessments as unknown[])
    assert(
      object(a) &&
        str(a.id, 100) &&
        integer(a.cycle, 1, 3) &&
        date(a.createdAt) &&
        str(a.kind, 100) &&
        (a.score === undefined ||
          (integer(a.score, 0, 1000) &&
            integer(a.total, 1, 1000) &&
            (a.score as number) <= (a.total as number))) &&
        Array.isArray(a.attemptIds) &&
        a.attemptIds.every((id) => typeof id === "string" && ids.has(id)),
      "évaluation",
    );
  assert(
    (v.completedDays as unknown[]).every((d) => integer(d, 1, 21)) &&
      typeof v.netMs === "number" &&
      Number.isFinite(v.netMs) &&
      v.netMs >= 0,
    "progression",
  );
  if (v.session !== null) {
    assert(object(v.session), "session");
    const q = v.session;
    assert(
      str(q.id, 100) &&
        Array.isArray(q.queue) &&
        q.queue.length <= 2000 &&
        q.queue.every(idOk) &&
        integer(q.cursor, 0, q.queue.length) &&
        integer(q.cycle, 1, 3) &&
        integer(q.day, 1, 21),
      "file",
    );
    assert(
      ["learn", "review", "assessment"].includes(q.mode as string) &&
        [
          "probe",
          "discovery",
          "recall",
          "transfer",
          "typing",
          "personal",
          "feedback",
          "summary",
        ].includes(q.step as string) &&
        [
          "probe",
          "recall",
          "transfer",
          "typing",
          "personal",
          "assessment",
          "contrast",
        ].includes(q.exercise as string),
      "étape",
    );
    assert(
      str(q.exampleId, 100) &&
        str(q.draft) &&
        ["submitted", "paused", "full", "fresh"].every(
          (k) => typeof q[k] === "boolean",
        ) &&
        integer(q.hints, 0, 100) &&
        date(q.startedAt),
      "session détaillée",
    );
    assert(
      Array.isArray(q.completed) && q.completed.every(idOk),
      "unités terminées",
    );
    if (q.mode === "assessment")
      assert(
        Array.isArray(q.assessmentQuestionIds) &&
          q.assessmentQuestionIds.length === q.queue.length &&
          q.assessmentQuestionIds.every(
            (id) => typeof id === "string" && /^blind-m\d{4}-[abcd]$/.test(id),
          ),
        "questions du test",
      );
    for (const k of ["promptMs", "typingMs", "elapsedMs"])
      assert(
        typeof q[k] === "number" &&
          Number.isFinite(q[k]) &&
          (q[k] as number) >= 0,
        "chronomètre",
      );
    assert(
      q.recognitionMs === undefined ||
        (typeof q.recognitionMs === "number" &&
          Number.isFinite(q.recognitionMs) &&
          q.recognitionMs >= 0),
      "reconnaissance",
    );
    assert(
      q.nextStep === undefined ||
        [
          "discovery",
          "recall",
          "transfer",
          "typing",
          "personal",
          "summary",
        ].includes(q.nextStep as string),
      "prochaine étape",
    );
    assert(
      q.lastOutcome === undefined ||
        ["correct", "partial", "incorrect", "uncertain", "skipped"].includes(
          q.lastOutcome as string,
        ),
      "dernier résultat",
    );
  }
  return structuredClone(v) as unknown as MissionState;
}
export function downloadJSON(value: unknown, name = "dli-mission-backup.json") {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
