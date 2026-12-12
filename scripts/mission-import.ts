import { readFileSync, writeFileSync, renameSync } from "node:fs";
import { units, examples } from "../src/features/mission/content/catalogue";
import { validateContent } from "../src/features/mission/domain/content-validation";
import type { Unit, Example } from "../src/features/mission/domain/types";
const path = process.argv[2];
if (!path)
  throw new Error(
    "Usage: npm run content:import -- path/to/batch.json [--apply]",
  );
const raw = readFileSync(path, "utf8");
if (Buffer.byteLength(raw) > 10_000_000) throw new Error("Batch exceeds 10 MB");
const candidate = JSON.parse(raw) as {
  version: unknown;
  units: Unit[];
  examples: Example[];
};
if (
  candidate.version !== 1 ||
  !Array.isArray(candidate.units) ||
  !Array.isArray(candidate.examples) ||
  candidate.units.length < 1 ||
  candidate.units.length > 100
)
  throw new Error("Invalid batch envelope (1–100 units, version 1)");
for (const u of candidate.units) {
  if (
    !u ||
    typeof u.id !== "string" ||
    typeof u.canonical !== "string" ||
    typeof u.fr !== "string" ||
    typeof u.construction !== "string" ||
    typeof u.notes !== "string" ||
    !Array.isArray(u.senses) ||
    !Array.isArray(u.related) ||
    !Array.isArray(u.prerequisites) ||
    !Array.isArray(u.variants) ||
    typeof u.reviewed !== "boolean"
  )
    throw new Error("Malformed unit");
  if (u.reviewed)
    throw new Error(
      "Human-review claims require separate documented editorial approval; import with reviewed=false",
    );
}
for (const e of candidate.examples)
  if (
    !e ||
    typeof e.en !== "string" ||
    typeof e.fr !== "string" ||
    typeof e.target !== "string" ||
    typeof e.context !== "string" ||
    !Array.isArray(e.recycledUnitIds)
  )
    throw new Error("Malformed example");
const report = validateContent(
  [...units, ...candidate.units],
  [...examples, ...candidate.examples],
);
if (report.errors.length) throw new Error(report.errors.join("\n"));
console.log(
  `Validated ${candidate.units.length} units and ${candidate.examples.length} examples; total ${report.units}. Human linguistic review remains pending.`,
);
if (process.argv.includes("--apply")) {
  const destination = "src/features/mission/content/imported.json";
  const old = JSON.parse(readFileSync(destination, "utf8"));
  const tmp = `${destination}.tmp`;
  writeFileSync(
    tmp,
    JSON.stringify(
      {
        version: 1,
        units: [...old.units, ...candidate.units],
        examples: [...old.examples, ...candidate.examples],
      },
      null,
      2,
    ) + "\n",
  );
  renameSync(tmp, destination);
  console.log(
    "Appended atomically. Run content:export, typecheck, tests and build before publication.",
  );
}
