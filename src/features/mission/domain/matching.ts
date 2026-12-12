export interface LexicalEntry {
  id: string;
  canonical: string;
  fr: string;
  variants: string[];
  separability?: string;
}
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function findCandidates(text: string, units: LexicalEntry[]) {
  const normalized = text.normalize("NFKC").replace(/[’‘]/g, "'");
  return units.flatMap<{
    unit: LexicalEntry;
    quote: string;
    kind: "literal" | "separable";
  }>((u) => {
    const variants = [...new Set([u.canonical, ...u.variants])].sort(
      (a, b) => b.length - a.length,
    );
    for (const v of variants) {
      const pattern = escape(v.replace(/[’‘]/g, "'")).replace(/\s+/g, "\\s+");
      const direct = new RegExp(`\\b${pattern}\\b`, "i").exec(normalized);
      if (direct) {
        if (
          u.canonical === "used to" &&
          /\b(?:am|is|are|was|were|be|get|got|getting)\s*$/i.test(
            normalized.slice(Math.max(0, direct.index - 15), direct.index),
          )
        )
          continue;
        return [{ unit: u, quote: direct[0], kind: "literal" as const }];
      }
      if (u.separability === "separable" && v.split(" ").length === 2) {
        const [verb, particle] = v.split(" ");
        const separated = new RegExp(
          `\\b${escape(verb)}\\s+(?:it|them|him|her|me|us|you)\\s+${escape(particle)}\\b`,
          "i",
        ).exec(normalized);
        if (separated)
          return [{ unit: u, quote: separated[0], kind: "separable" as const }];
      }
    }
    return [];
  });
}
