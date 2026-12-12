// Indexes refer to the six stable examples, not ranks of frequency.
export const senseRules: Record<
  string,
  { labels: Record<string, string>; examples: string[] }
> = {
  m0001: {
    labels: {
      receive: "recevoir",
      become: "devenir ; changement d’état",
      obtain: "obtenir ; se procurer",
    },
    examples: ["receive", "become", "obtain", "obtain", "become", "receive"],
  },
  m0012: {
    labels: {
      would: "I would : conditionnel / préférence",
      had: "I had : antériorité dans le passé",
    },
    examples: ["would", "had", "would", "had", "would", "had"],
  },
  m0013: {
    labels: {
      take: "prendre",
      duration: "nécessiter une durée",
      transport: "emmener",
    },
    examples: ["take", "duration", "transport", "take", "take", "duration"],
  },
  m0032: {
    labels: {
      problem: "le problème central",
      characteristic: "la particularité",
    },
    examples: [
      "problem",
      "problem",
      "characteristic",
      "problem",
      "characteristic",
      "problem",
    ],
  },
  m0034: {
    labels: {
      present: "regret d’un manque présent",
      past: "regret d’une action passée",
    },
    examples: ["present", "past", "present", "past", "present", "past"],
  },
  m0049: {
    labels: {
      understand: "être compréhensible ; cohérent",
      reasonable: "être raisonnable ; logique",
    },
    examples: [
      "understand",
      "understand",
      "understand",
      "reasonable",
      "understand",
      "reasonable",
    ],
  },
  m0098: {
    labels: {
      is: "it is : état ou identification",
      has: "it has : auxiliaire du present perfect",
    },
    examples: ["is", "has", "is", "has", "is", "has"],
  },
  m0099: {
    labels: {
      plural: "ils / elles : plusieurs référents",
      singular: "une personne au genre non précisé",
    },
    examples: ["plural", "plural", "singular", "plural", "singular", "plural"],
  },
  m0087: {
    labels: {
      result: "finalement : résultat contraire à l’attente",
      reason: "après tout : justification",
    },
    examples: ["result", "reason", "result", "reason", "result", "reason"],
  },
};
