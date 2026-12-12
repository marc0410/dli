// Indexes refer to the six stable examples, not ranks of frequency.
export const senseRules: Record<
  string,
  { labels: Record<string, string>; examples: string[] }
> = {
  m0221: {
    labels: {
      person: "prendre soin d’une personne",
      task: "prendre en charge une tâche ou une chose",
    },
    examples: ["person", "task", "person", "task", "person", "task"],
  },

  m0183: {
    labels: {
      state: "I am : état ou identité",
      progressive: "I am : auxiliaire d’une action en cours",
    },
    examples: [
      "state",
      "progressive",
      "state",
      "progressive",
      "state",
      "progressive",
    ],
  },
  m0184: {
    labels: {
      state: "you are : état ou identité",
      progressive: "you are : auxiliaire d’une action en cours",
    },
    examples: [
      "state",
      "progressive",
      "state",
      "progressive",
      "state",
      "progressive",
    ],
  },
  m0185: {
    labels: {
      state: "we are : état ou situation",
      progressive: "we are : auxiliaire d’une action en cours",
    },
    examples: [
      "state",
      "progressive",
      "state",
      "progressive",
      "state",
      "progressive",
    ],
  },
  m0186: {
    labels: {
      negative: "do not : négation au présent",
      imperative: "do not : impératif négatif",
    },
    examples: [
      "negative",
      "imperative",
      "negative",
      "negative",
      "negative",
      "imperative",
    ],
  },
  m0187: {
    labels: {
      ability: "incapacité",
      inference: "impossibilité déduite",
      permission: "interdiction",
    },
    examples: [
      "ability",
      "inference",
      "permission",
      "ability",
      "inference",
      "permission",
    ],
  },
  m0188: {
    labels: {
      future: "will not : prévision négative",
      refusal: "will not : refus",
    },
    examples: ["future", "refusal", "future", "refusal", "future", "refusal"],
  },

  m0128: {
    labels: {
      person: "connaître une personne",
      fact: "savoir un fait ou une méthode",
    },
    examples: ["person", "fact", "fact", "person", "fact", "fact"],
  },
  m0129: {
    labels: {
      opinion: "penser ; avoir une opinion",
      reflection: "réfléchir ; envisager",
    },
    examples: [
      "opinion",
      "reflection",
      "opinion",
      "reflection",
      "opinion",
      "reflection",
    ],
  },
  m0130: {
    labels: { vision: "voir visuellement", understand: "comprendre" },
    examples: [
      "vision",
      "understand",
      "vision",
      "understand",
      "vision",
      "understand",
    ],
  },
  m0134: {
    labels: {
      sensation: "ressentir un état physique ou émotionnel",
      impression: "avoir l’impression",
    },
    examples: [
      "sensation",
      "sensation",
      "sensation",
      "impression",
      "sensation",
      "sensation",
    ],
  },
  m0138: {
    labels: {
      depart: "partir ; quitter un lieu",
      leave: "laisser quelque chose",
    },
    examples: ["depart", "leave", "leave", "depart", "depart", "leave"],
  },
  m0141: {
    labels: {
      discover: "trouver ; retrouver",
      opinion: "juger d’après son expérience",
    },
    examples: [
      "discover",
      "opinion",
      "discover",
      "opinion",
      "discover",
      "opinion",
    ],
  },
  m0142: {
    labels: { labour: "travailler", function: "fonctionner" },
    examples: [
      "labour",
      "function",
      "labour",
      "function",
      "labour",
      "function",
    ],
  },
  m0143: {
    labels: {
      attempt: "tenter de réussir une action",
      experiment: "essayer une solution",
    },
    examples: [
      "experiment",
      "attempt",
      "attempt",
      "experiment",
      "attempt",
      "experiment",
    ],
  },
  m0146: {
    labels: {
      telephone: "appeler au téléphone",
      name: "nommer ; appeler quelque chose",
    },
    examples: ["telephone", "name", "telephone", "name", "telephone", "name"],
  },
  m0150: {
    labels: {
      memory: "se souvenir d’un fait ou d’une action",
      prospective: "penser à accomplir une action",
    },
    examples: [
      "memory",
      "prospective",
      "memory",
      "memory",
      "memory",
      "prospective",
    ],
  },
  m0151: {
    labels: { memory: "ne plus se souvenir", omission: "omettre une action" },
    examples: [
      "memory",
      "omission",
      "omission",
      "memory",
      "omission",
      "memory",
    ],
  },
  m0153: {
    labels: {
      truth: "croire une affirmation",
      trust: "avoir confiance en quelqu’un",
    },
    examples: ["truth", "trust", "truth", "truth", "truth", "truth"],
  },
  m0162: {
    labels: {
      event: "se passer ; arriver",
      chance: "faire quelque chose par hasard",
    },
    examples: ["event", "event", "event", "chance", "event", "chance"],
  },
  m0165: {
    labels: {
      appearance: "apparaître ; paraître dans une publication",
      seem: "sembler",
    },
    examples: [
      "appearance",
      "seem",
      "appearance",
      "seem",
      "seem",
      "appearance",
    ],
  },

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
