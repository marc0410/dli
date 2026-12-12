import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, unlinkSync } from "node:fs";
import { units, examples } from "../src/features/mission/content/catalogue";
import { passages } from "../src/features/mission/content/reading";
import { normalize } from "../src/features/mission/engine/progress";
import { blindQuestions } from "../src/features/mission/content/assessments";
import { validateContent } from "../src/features/mission/domain/content-validation";
const target = process.argv
  .find((a) => a.startsWith("--target="))
  ?.split("=")[1];
const report = validateContent(
  units,
  examples,
  target ? (Number(target) as 400 | 1000 | 2000) : undefined,
);
const known = new Set(examples.map((e) => normalize(e.en)));
for (const q of blindQuestions) {
  if (known.has(normalize(q.en)))
    report.errors.push(`Blind sentence already in training ${q.id}`);
  known.add(normalize(q.en));
  if (
    !units.some(
      (u) => u.id === q.unitId && u.senses.some((s) => s.id === q.senseId),
    )
  )
    report.errors.push(`Invalid blind reference ${q.id}`);
  if (q.correct < 0 || q.correct >= q.choices.length)
    report.errors.push(`Invalid answer ${q.id}`);
}
for (const p of passages) {
  if (!p.blocks.length || p.correct < 0 || p.correct >= p.choices.length)
    report.errors.push(`Invalid reading ${p.id}`);
  for (const id of [
    ...p.targets,
    ...p.blocks.flatMap((b) => (b.unitId ? [b.unitId] : [])),
  ]) {
    if (!units.some((u) => u.id === id && u.rank <= p.tier))
      report.errors.push(`Invalid reading reference ${p.id} -> ${id}`);
  }
  for (const block of p.blocks)
    if (!block.en.trim() || !block.fr.trim())
      report.errors.push(`Empty reading block ${p.id}`);
}
mkdirSync("docs/mission-content", { recursive: true });
writeFileSync(
  "docs/mission-content/coverage.json",
  JSON.stringify(
    {
      ...report,
      blindQuestions: blindQuestions.length,
      missingTo2000: 2000 - units.length,
    },
    null,
    2,
  ) + "\n",
);
if (!report.errors.length && process.argv.includes("--export")) {
  writeFileSync(
    "docs/mission-content/editorial-index.json",
    JSON.stringify(
      {
        nextRank: units.length + 1,
        existing: units.map(({ id, rank, canonical, category }) => ({
          id,
          rank,
          canonical,
          category,
        })),
        remainingQuotas: report.categories.map((c) => ({
          category: c.category,
          to400:
            c.target400 -
            units.filter((u) => u.rank <= 400 && u.category === c.category)
              .length,
          to1000:
            c.target1000 -
            units.filter((u) => u.rank <= 1000 && u.category === c.category)
              .length,
          to2000: c.target2000 - c.available,
        })),
        instructions:
          "Select and deduplicate canonical units against this index before writing examples. Read only the required existing unit when checking a possible semantic duplicate. Do not regenerate published batches.",
      },
      null,
      2,
    ) + "\n",
  );
  mkdirSync("docs/mission-content/batches", { recursive: true });
  const checkpoint = [];
  for (let start = 0; start < units.length; start += 50) {
    const subset = units.slice(start, start + 50),
      ids = new Set(subset.map((u) => u.id)),
      body =
        JSON.stringify(
          {
            version: 1,
            units: subset,
            examples: examples.filter((e) => ids.has(e.unitId)),
          },
          null,
          2,
        ) + "\n",
      hash = createHash("sha256").update(body).digest("hex"),
      path = `docs/mission-content/batches/${String(start + 1).padStart(4, "0")}-${String(start + subset.length).padStart(4, "0")}.json`;
    if (!existsSync(path) || readFileSync(path, "utf8") !== body)
      writeFileSync(path, body);
    checkpoint.push({ path, sha256: hash, units: subset.length });
  }
  const activeBatchPaths = new Set(checkpoint.map(b => b.path));
  for (const file of readdirSync("docs/mission-content/batches")) {
    const path = `docs/mission-content/batches/${file}`;
    if (/^\d{4}-\d{4}\.json$/.test(file) && !activeBatchPaths.has(path)) unlinkSync(path);
  }
  writeFileSync(
    "docs/mission-content/checkpoint.json",
    JSON.stringify({ version: 1, batches: checkpoint }, null, 2) + "\n",
  );
}
console.log(
  JSON.stringify(
    {
      units: report.units,
      examples: report.examples,
      senses: report.senses,
      blindQuestions: blindQuestions.length,
      errors: report.errors,
      unreviewed: report.warnings.length,
      nearDuplicates: report.nearDuplicates,
    },
    null,
    2,
  ),
);
if (report.errors.length) process.exitCode = 1;
