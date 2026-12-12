import { readFileSync, writeFileSync } from "node:fs";
import { units } from "../src/features/mission/content/catalogue";
import { findCandidates } from "../src/features/mission/domain/matching";
// A lexical matching diagnostic on existing, independently authored public-domain books.
// It cannot measure comprehension or disambiguate senses.
const lexicon = new Set(
  units
    .flatMap((u) => [u.canonical, ...u.variants])
    .filter((s) => !s.includes(" "))
    .map((s) => s.toLowerCase()),
);
const books = [
  "wuthering-heights",
  "persuasion",
  "jane-eyre",
  "the-age-of-innocence",
  "the-great-gatsby",
];
const result = books.map((book) => {
  const text = readFileSync(`public/legacy/books/${book}.txt`, "utf8");
  const start = text.search(
    /\*\*\* START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK/i,
  );
  const body = (
    start >= 0 ? text.slice(text.indexOf("\n", start) + 1) : text
  ).slice(0, 50000);
  const tokens = body.toLowerCase().match(/[a-z]+(?:['’][a-z]+)?/g) ?? [];
  return {
    book,
    sampleCharacters: body.length,
    tokens: tokens.length,
    matchedSurfaceTokens: tokens.filter((t) => lexicon.has(t)).length,
    multiwordCandidates: findCandidates(
      body,
      units.filter((u) => u.canonical.includes(" ")),
    ).map((x) => ({ unitId: x.unit.id, matched: x.quote })),
    grammarComprehension: null,
  };
});
writeFileSync(
  "docs/mission-content/lexical-coverage.json",
  JSON.stringify(
    {
      method:
        "First 50000 characters after Gutenberg header; exact surface-token match plus conservative phrase candidates; no semantic or comprehension coverage inferred.",
      limitations: [
        "Only literary genre tested; independent dialogues, general articles, professional texts and written conversations remain to be benchmarked.",
        "Morphological variants are not exhaustive.",
        "Candidate expressions may have another sense.",
        "A matched word is not proof of learner comprehension.",
      ],
      samples: result,
    },
    null,
    2,
  ) + "\n",
);
console.log(
  result.map((r) => ({
    book: r.book,
    matched: r.matchedSurfaceTokens,
    tokens: r.tokens,
    phraseCandidates: r.multiwordCandidates.length,
  })),
);
