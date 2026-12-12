import { categories, type Example, type Unit } from "./types";
import { normalize } from "../engine/progress";
export const quotas = {
  400: [50, 50, 60, 60, 30, 20, 25, 20, 25, 20, 25, 15],
  1000: [100, 100, 150, 120, 80, 50, 50, 40, 80, 60, 140, 30],
  2000: [200, 150, 250, 200, 150, 100, 80, 70, 180, 120, 450, 50],
} as const;
export function validateContent(
  units: Unit[],
  examples: Example[],
  target?: 400 | 1000 | 2000,
) {
  const errors: string[] = [],
    warnings: string[] = [],
    ids = new Set<string>(),
    forms = new Set<string>(),
    exampleIds = new Set<string>(),
    sentences = new Set<string>();
  for (const [i, u] of units.entries()) {
    if (ids.has(u.id)) errors.push(`Duplicate ID ${u.id}`);
    ids.add(u.id);
    if (u.rank !== i + 1) errors.push(`Non-contiguous rank ${u.id}`);
    if (forms.has(normalize(u.canonical)))
      errors.push(`Duplicate canonical ${u.canonical}`);
    forms.add(normalize(u.canonical));
    if (
      !categories.includes(u.category) ||
      !u.fr.trim() ||
      !u.construction.trim() ||
      !u.notes.trim() ||
      u.provenance !== "dli-original-2026-12"
    )
      errors.push(`Incomplete unit ${u.id}`);
    if (u.category === "Phrasal verbs" && !u.separability)
      errors.push(`Missing separability ${u.id}`);
    const own = examples.filter((e) => e.unitId === u.id);
    if (own.length < 6) errors.push(`Fewer than 6 examples ${u.id}`);
    for (const c of [1, 2, 3])
      if (own.filter((e) => e.cycle === c).length < 2)
        errors.push(`Missing cycle ${c} ${u.id}`);
    if (
      !u.senses.length ||
      new Set(u.senses.map((s) => s.id)).size !== u.senses.length
    )
      errors.push(`Invalid senses ${u.id}`);
    for (const sense of u.senses)
      if (!own.some((e) => e.senseId === sense.id))
        errors.push(`Sense without examples ${sense.id}`);
    if (!u.reviewed) warnings.push(`Human review pending ${u.id}`);
  }
  for (const e of examples) {
    const u = units.find((u) => u.id === e.unitId);
    if (exampleIds.has(e.id)) errors.push(`Duplicate example ${e.id}`);
    exampleIds.add(e.id);
    if (!u || !u.senses.some((s) => s.id === e.senseId))
      errors.push(`Broken sense reference ${e.id}`);
    if (
      !e.en?.trim() ||
      !e.fr?.trim() ||
      !e.target?.trim() ||
      !e.context?.trim()
    )
      errors.push(`Empty content ${e.id}`);
    if (!normalize(e.en).includes(normalize(e.target)))
      errors.push(`Missing target ${e.id}`);
    const n = normalize(e.en);
    if (sentences.has(n)) errors.push(`Duplicate sentence ${e.id}`);
    sentences.add(n);
    if (
      /placeholder|lorem ipsum|\bTODO\b|example sentence/i.test(
        `${e.en} ${e.fr}`,
      )
    )
      errors.push(`Placeholder ${e.id}`);
    if (/\b(?:ended? up to \w+|despite of|look forward to see)\b/i.test(e.en))
      errors.push(`Known grammar trap ${e.id}`);
    for (const id of e.recycledUnitIds) {
      const r = units.find((u) => u.id === id);
      if (
        !r ||
        !u ||
        r.rank >= u.rank ||
        ![r.canonical, ...r.variants].some((v) =>
          new RegExp(`(?:^| )${normalize(v)}(?: |$)`, "i").test(n),
        )
      )
        errors.push(`Invalid recycling ${e.id} -> ${id}`);
    }
  }
  for (const u of units)
    for (const id of [...u.related, ...u.prerequisites])
      if (!ids.has(id)) errors.push(`Broken unit reference ${u.id} -> ${id}`);
  for (const tier of [400, 1000, 2000] as const)
    for (const [index, category] of categories.entries())
      if (
        units.filter((u) => u.rank <= tier && u.category === category).length >
        quotas[tier][index]
      )
        errors.push(`Quota exceeded ${tier}: ${category}`);
  if (target) {
    if (units.length < target)
      errors.push(`Only ${units.length}/${target} units published`);
    for (const [i, c] of categories.entries()) {
      const n = units.filter(
        (u) => u.rank <= target && u.category === c,
      ).length;
      if (n !== quotas[target][i])
        errors.push(`Quota ${c}: ${n}/${quotas[target][i]}`);
    }
  }
  const nearDuplicates: string[] = [];
  const tokenSets = examples.map((e) => new Set(normalize(e.en).split(" ")));
  for (let i = 0; i < examples.length; i++)
    for (let j = i + 1; j < examples.length; j++) {
      const a = tokenSets[i],
        b = tokenSets[j];
      if (Math.min(a.size, b.size) / Math.max(a.size, b.size) <= 0.85) continue;
      let common = 0;
      for (const token of a) if (b.has(token)) common++;
      if (common / (a.size + b.size - common) > 0.85)
        nearDuplicates.push(`${examples[i].id} / ${examples[j].id}`);
    }
  return {
    units: units.length,
    examples: examples.length,
    senses: units.reduce((n, u) => n + u.senses.length, 0),
    errors,
    warnings,
    nearDuplicates,
    linguisticReview:
      "Automated structural checks only; naturalness, semantic duplicates and translation accuracy still require human review",
    categories: categories.map((category, i) => ({
      category,
      available: units.filter((u) => u.category === category).length,
      target400: quotas[400][i],
      target1000: quotas[1000][i],
      target2000: quotas[2000][i],
    })),
  };
}
