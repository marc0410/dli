import { senseRules } from "./polysemy";
import { batch0201 } from "./batch-0201";
import { batch0177 } from "./batch-0177";
import { batch0127 } from "./batch-0127";
import { batch0101 } from "./batch-0101";
import { batch0051 } from "./batch-0051";
import { additional } from "./additional";
import type { Category, Cycle, Example, Unit } from "../domain/types";

// Original editorial content. Each row has six distinct bilingual contexts,
// allocated in pairs to the same stable unit across the three cycles.
type Row = [string, Category, string, string, string, string, ...string[]];
const rows: Row[] = [
  [
    "get",
    "Verbes",
    "obtenir ; recevoir ; devenir",
    "get + nom / adjectif",
    "Le sens dépend du complément : get tired = se fatiguer. get–got–got (UK) / gotten (US pour certains sens).",
    "get|gets|got|getting",
    "I got your message this morning.|J’ai reçu ton message ce matin.|got",
    "It gets cold after sunset.|Il fait froid après le coucher du soleil.|gets",
    "Can you get some bread on your way home?|Peux-tu acheter du pain en rentrant ?|get",
    "She got a job near the station.|Elle a trouvé un emploi près de la gare.|got",
    "We are getting tired of waiting.|Nous commençons à en avoir assez d’attendre.|getting",
    "He got a letter from his sister yesterday.|Il a reçu une lettre de sa sœur hier.|got",
  ],
  [
    "figure out",
    "Phrasal verbs",
    "comprendre ; trouver la solution",
    "figure out + nom / proposition ; figure it out",
    "Transitif séparable : figure it out, pas figure out it. Peut désigner une solution trouvée par réflexion.",
    "figure out|figured out|figures out|figure it out",
    "I cannot figure out this question.|Je n’arrive pas à comprendre cette question.|figure out",
    "We figured out why the door would not close.|Nous avons compris pourquoi la porte ne fermait pas.|figured out",
    "She figured out how to save the file.|Elle a trouvé comment enregistrer le fichier.|figured out",
    "Give me a minute; I will figure it out.|Laisse-moi une minute ; je vais trouver la solution.|figure it out",
    "They could not figure out where the noise came from.|Ils n’arrivaient pas à comprendre d’où venait le bruit.|figure out",
    "He finally figured out what she meant.|Il a enfin compris ce qu’elle voulait dire.|figured out",
  ],
  [
    "never mind",
    "Expressions quotidiennes",
    "ce n’est pas grave ; laisse tomber",
    "Never mind (+ nom / proposition)",
    "Peut rassurer ou abandonner une demande ; le ton change la nuance.",
    "never mind",
    "Never mind, we can take the next bus.|Ce n’est pas grave, nous pouvons prendre le bus suivant.|Never mind",
    "Never mind the price; do you like it?|Ne t’occupe pas du prix ; est-ce que cela te plaît ?|Never mind",
    "I found my keys. Never mind!|J’ai retrouvé mes clés. Laisse tomber !|Never mind",
    "Never mind, everyone makes mistakes.|Ce n’est pas grave, tout le monde fait des erreurs.|Never mind",
    "Never mind the rain; the garden needs it.|Tant pis pour la pluie ; le jardin en a besoin.|Never mind",
    "Never mind, I will ask someone else.|Laisse tomber, je vais demander à quelqu’un d’autre.|Never mind",
  ],
  [
    "used to",
    "Structures grammaticales",
    "avoir l’habitude de dans le passé",
    "sujet + used to + base verbale",
    "Habitude ou état passé généralement révolu. Ne pas confondre avec be used to + nom/-ing (être habitué à).",
    "used to|use to",
    "I used to read every evening.|Autrefois, je lisais tous les soirs.|used to",
    "She used to live above a shop.|Elle habitait autrefois au-dessus d’un magasin.|used to",
    "We used to walk to school together.|Nous allions à l’école à pied ensemble autrefois.|used to",
    "Did you use to work here?|Est-ce que tu travaillais ici avant ?|use to",
    "He used to be afraid of dogs.|Avant, il avait peur des chiens.|used to",
    "There used to be a cinema on this street.|Il y avait autrefois un cinéma dans cette rue.|used to",
  ],
  [
    "make a decision",
    "Collocations",
    "prendre une décision",
    "make + a decision (about / to + verbe)",
    "En anglais on utilise make dans cette collocation ; ne pas traduire mot à mot prendre.",
    "make a decision|made a decision",
    "We need to make a decision today.|Nous devons prendre une décision aujourd’hui.|make a decision",
    "She made a decision to stay.|Elle a décidé de rester.|made a decision",
    "Have you made a decision about the flat?|As-tu pris une décision au sujet de l’appartement ?|made a decision",
    "I cannot make a decision without more information.|Je ne peux pas prendre de décision sans plus d’informations.|make a decision",
    "They made a decision after a long discussion.|Ils ont pris une décision après une longue discussion.|made a decision",
    "Let us make a decision before Friday.|Prenons une décision avant vendredi.|make a decision",
  ],
  [
    "a piece of cake",
    "Idiomes",
    "un jeu d’enfant",
    "be + a piece of cake",
    "Familier, sens figuré : très facile. Peut aussi être littéralement une part de gâteau.",
    "a piece of cake",
    "The first exercise was a piece of cake.|Le premier exercice était un jeu d’enfant.|a piece of cake",
    "For her, fixing a bike is a piece of cake.|Pour elle, réparer un vélo est un jeu d’enfant.|a piece of cake",
    "This test is not a piece of cake for everyone.|Ce test n’est pas un jeu d’enfant pour tout le monde.|a piece of cake",
    "After all that practice, the interview was a piece of cake.|Après tout cet entraînement, l’entretien a été un jeu d’enfant.|a piece of cake",
    "You said this puzzle would be a piece of cake!|Tu avais dit que ce casse-tête serait un jeu d’enfant !|a piece of cake",
    "Compared with yesterday, today’s work is a piece of cake.|Par rapport à hier, le travail d’aujourd’hui est un jeu d’enfant.|a piece of cake",
  ],
  [
    "although",
    "Connecteurs",
    "bien que ; même si",
    "although + sujet + verbe",
    "Introduit une concession ; éviter although … but dans une même construction. Despite est suivi d’un nom ou de -ing.",
    "although",
    "Although it was late, she called me.|Bien qu’il soit tard, elle m’a appelé.|Although",
    "I enjoyed the book although it was long.|J’ai aimé le livre même s’il était long.|although",
    "Although he is young, he knows the city well.|Bien qu’il soit jeune, il connaît bien la ville.|Although",
    "We went outside although it was raining.|Nous sommes sortis même s’il pleuvait.|although",
    "Although I had read the message, I did not understand it.|Même si j’avais lu le message, je ne l’avais pas compris.|Although",
    "She smiled although she felt worried.|Elle a souri même si elle était inquiète.|although",
  ],
  [
    "since",
    "Prépositions et combinaisons",
    "depuis un point de départ",
    "present perfect + since + date / événement",
    "Since repère le début ; for exprime la durée. Since peut aussi signifier puisque dans d’autres contextes.",
    "since",
    "I have lived here since March.|J’habite ici depuis mars.|since",
    "She has known him since school.|Elle le connaît depuis l’école.|since",
    "We have not spoken since Monday.|Nous ne nous sommes pas parlé depuis lundi.|since",
    "He has worked here since he left university.|Il travaille ici depuis qu’il a quitté l’université.|since",
    "Nothing has changed since your last visit.|Rien n’a changé depuis ta dernière visite.|since",
    "I have been waiting since eight o’clock.|J’attends depuis huit heures.|since",
  ],
  [
    "likely",
    "Adjectifs",
    "probable ; susceptible de",
    "be likely to + verbe ; it is likely that",
    "Évalue une probabilité, pas une certitude. Unlikely exprime l’inverse.",
    "likely",
    "She is likely to arrive late.|Elle risque d’arriver en retard.|likely",
    "It is likely that the shop is closed.|Il est probable que le magasin soit fermé.|likely",
    "Rain is likely this afternoon.|Il va probablement pleuvoir cet après-midi.|likely",
    "They are likely to accept your offer.|Ils vont probablement accepter ton offre.|likely",
    "Which answer is more likely to be right?|Quelle réponse a le plus de chances d’être juste ?|likely",
    "He is not likely to forget that day.|Il n’est pas près d’oublier ce jour-là.|likely",
  ],
  [
    "already",
    "Adverbes",
    "déjà",
    "already + verbe lexical ; auxiliaire + already + participe",
    "Souvent avant le verbe lexical ou après le premier auxiliaire. Peut suggérer plus tôt que prévu.",
    "already",
    "I have already read this page.|J’ai déjà lu cette page.|already",
    "She already knows the answer.|Elle connaît déjà la réponse.|already",
    "Are you leaving already?|Tu pars déjà ?|already",
    "The train had already left when we arrived.|Le train était déjà parti quand nous sommes arrivés.|already",
    "We have already paid for the tickets.|Nous avons déjà payé les billets.|already",
    "He was already asleep at nine.|Il dormait déjà à neuf heures.|already",
  ],
  [
    "reason",
    "Noms",
    "raison ; motif",
    "reason for + nom/-ing ; reason why + proposition",
    "Distinguer a reason (un motif) de reason comme faculté de raisonner.",
    "reason|reasons",
    "What is the reason for your visit?|Quelle est la raison de ta visite ?|reason",
    "There are two reasons why I stayed.|Il y a deux raisons pour lesquelles je suis resté.|reasons",
    "She gave no reason for leaving.|Elle n’a donné aucune raison pour son départ.|reason",
    "I see no reason to wait.|Je ne vois aucune raison d’attendre.|reason",
    "The main reason was the cost.|La principale raison était le coût.|reason",
    "Do you know the reason why he called?|Sais-tu pourquoi il a appelé ?|reason",
  ],
  [
    "I'd",
    "Pronoms, auxiliaires, contractions",
    "I would ou I had selon la suite",
    "I'd + base verbale = I would ; I'd + participe passé = I had",
    "I’d like = je voudrais ; I’d left = j’étais parti. I’d better = I had better, construction particulière. Ne pas décider avec la contraction seule.",
    "I'd|I’d",
    "I'd like a quiet room.|Je voudrais une chambre calme.|I'd",
    "I'd already eaten when she arrived.|J’avais déjà mangé quand elle est arrivée.|I'd",
    "I'd help you if I could.|Je t’aiderais si je le pouvais.|I'd",
    "I'd never seen that house before.|Je n’avais jamais vu cette maison auparavant.|I'd",
    "I'd rather stay here tonight.|Je préférerais rester ici ce soir.|I'd",
    "I'd forgotten to bring my keys.|J’avais oublié d’apporter mes clés.|I'd",
  ],
  [
    "take",
    "Verbes",
    "prendre ; emmener ; nécessiter",
    "take + objet ; take + durée",
    "take–took–taken. It takes me an hour = cela me prend une heure.",
    "take|takes|took|taken",
    "Take your coat; it is cold outside.|Prends ton manteau ; il fait froid dehors.|Take",
    "The journey takes an hour.|Le trajet dure une heure.|takes",
    "She took her brother to the station.|Elle a emmené son frère à la gare.|took",
    "I have taken the wrong bus.|J’ai pris le mauvais bus.|taken",
    "Take a moment to read the question.|Prends un instant pour lire la question.|Take",
    "It took us a week to finish the work.|Il nous a fallu une semaine pour terminer le travail.|took",
  ],
  [
    "find out",
    "Phrasal verbs",
    "découvrir ; apprendre une information",
    "find out + nom / question indirecte ; find it out",
    "Transitif séparable avec objet nominal, souvent suivi de that / why / how. find–found–found.",
    "find out|found out",
    "I want to find out why she left.|Je veux savoir pourquoi elle est partie.|find out",
    "We found out that the shop was closed.|Nous avons appris que le magasin était fermé.|found out",
    "Can you find out when the train leaves?|Peux-tu te renseigner sur l’heure de départ du train ?|find out",
    "He found out the truth yesterday.|Il a découvert la vérité hier.|found out",
    "They will find out soon enough.|Ils le découvriront bien assez tôt.|find out",
    "She found out how much the repairs would cost.|Elle a appris combien coûteraient les réparations.|found out",
  ],
  [
    "it depends",
    "Expressions quotidiennes",
    "ça dépend",
    "it depends on + nom / question indirecte",
    "Pas de of après depends ; utiliser on.",
    "it depends",
    "It depends on the weather.|Ça dépend du temps.|It depends",
    "Will you come? It depends.|Tu viendras ? Ça dépend.|It depends",
    "It depends on how much it costs.|Ça dépend de combien cela coûte.|It depends",
    "It depends on what you want to read.|Ça dépend de ce que tu veux lire.|It depends",
    "It depends on whether she is free.|Ça dépend de sa disponibilité.|It depends",
    "It depends on the time we have.|Ça dépend du temps dont nous disposons.|It depends",
  ],
  [
    "be about to",
    "Structures grammaticales",
    "être sur le point de",
    "be conjugué + about to + base verbale",
    "Action imminente ; was about to peut annoncer une action interrompue.",
    "am about to|is about to|are about to|was about to|were about to",
    "I was about to leave when you called.|J’étais sur le point de partir quand tu as appelé.|was about to",
    "The film is about to start.|Le film est sur le point de commencer.|is about to",
    "We are about to have dinner.|Nous allons passer à table.|are about to",
    "She was about to tell me the truth.|Elle était sur le point de me dire la vérité.|was about to",
    "I am about to send the report.|Je suis sur le point d’envoyer le rapport.|am about to",
    "They were about to close the door when we arrived.|Ils allaient fermer la porte quand nous sommes arrivés.|were about to",
  ],
  [
    "keep",
    "Verbes",
    "garder ; continuer à",
    "keep + objet ; keep + V-ing",
    "keep–kept–kept. Keep doing, pas keep to do pour continuer.",
    "keep|keeps|kept",
    "Keep the letter in a safe place.|Garde la lettre dans un endroit sûr.|Keep",
    "She keeps asking the same question.|Elle n’arrête pas de poser la même question.|keeps",
    "We kept walking until sunset.|Nous avons continué à marcher jusqu’au coucher du soleil.|kept",
    "You can keep this book.|Tu peux garder ce livre.|keep",
    "He kept his promise.|Il a tenu sa promesse.|kept",
    "Keep trying; the answer will come.|Continue à essayer ; la réponse viendra.|Keep",
  ],
  [
    "end up",
    "Phrasal verbs",
    "finir par ; se retrouver finalement",
    "end up + V-ing / adjectif / lieu",
    "Intransitif dans ces usages. Pas end up to do. Le résultat peut être imprévu.",
    "end up|ended up",
    "I ended up staying home.|Finalement, je suis resté chez moi.|ended up",
    "We ended up at a small café.|Nous nous sommes finalement retrouvés dans un petit café.|ended up",
    "She ended up buying the blue coat.|Elle a fini par acheter le manteau bleu.|ended up",
    "How did we end up here?|Comment en sommes-nous arrivés là ?|end up",
    "They ended up talking until midnight.|Ils ont fini par discuter jusqu’à minuit.|ended up",
    "If you rush, you may end up disappointed.|Si tu te précipites, tu risques de finir déçu.|end up",
  ],
  [
    "even though",
    "Connecteurs",
    "même si ; bien que",
    "even though + sujet + verbe",
    "Concession portant souvent sur un fait ; even if peut poser une hypothèse.",
    "even though",
    "Even though I was tired, I finished the chapter.|Même si j’étais fatigué, j’ai terminé le chapitre.|Even though",
    "She came even though it was raining.|Elle est venue malgré la pluie.|even though",
    "Even though he apologised, I was still upset.|Même s’il s’était excusé, j’étais encore contrarié.|Even though",
    "I kept the letter even though it hurt to read it.|J’ai gardé la lettre même si sa lecture me faisait mal.|even though",
    "Even though they live nearby, we rarely meet.|Même s’ils habitent près d’ici, nous nous voyons rarement.|Even though",
    "We enjoyed the walk even though we got lost.|Nous avons aimé la promenade même si nous nous sommes perdus.|even though",
  ],
  [
    "be supposed to",
    "Structures grammaticales",
    "être censé ; devoir selon une attente",
    "be conjugué + supposed to + base verbale",
    "Décrit une règle, une attente ou une intention ; ne garantit pas sa réalisation.",
    "am supposed to|is supposed to|are supposed to|was supposed to|were supposed to",
    "I am supposed to call her today.|Je suis censé l’appeler aujourd’hui.|am supposed to",
    "We are supposed to meet at six.|Nous sommes censés nous retrouver à six heures.|are supposed to",
    "This key is supposed to open the door.|Cette clé est censée ouvrir la porte.|is supposed to",
    "He was supposed to bring the tickets.|Il devait apporter les billets.|was supposed to",
    "You are supposed to read the instructions first.|Tu es censé lire les consignes d’abord.|are supposed to",
    "They were supposed to arrive yesterday.|Ils étaient censés arriver hier.|were supposed to",
  ],
];

rows.push(
  ...(additional as Row[]),
  ...(batch0051 as Row[]),
  ...(batch0101 as Row[]),
  ...(batch0127 as Row[]),
  ...(batch0177 as Row[]),
  ...(batch0201 as Row[]),
);

export const units: Unit[] = rows.map((r, i) => ({
  id: `m${String(i + 1).padStart(4, "0")}`,
  rank: i + 1,
  senses: [
    {
      id: `m${String(i + 1).padStart(4, "0")}-main`,
      fr: r[2],
      construction: r[3],
      notes: r[4],
    },
  ],
  canonical: r[0],
  category: r[1],
  fr: r[2],
  construction: r[3],
  notes: r[4],
  variants: r[5].split("|"),
  tags: ["lecture", "quotidien"],
  prerequisites: [],
  related: [],
  level:
    r[1] === "Structures grammaticales" ||
    r[1] === "Phrasal verbs" ||
    r[1] === "Idiomes"
      ? "B1"
      : "A2",
  register: r[1] === "Idiomes" ? "familier" : "courant",
  version: 1,
  provenance: "dli-original-2026-12",
  reviewed: false,
  ...(r[1] === "Phrasal verbs"
    ? {
        separability: [
          "end up",
          "carry on",
          "go on",
          "come back",
          "go away",
          "get up",
          "break down",
        ].includes(r[0])
          ? ("intransitive" as const)
          : [
                "look forward to",
                "run out of",
                "look for",
                "look after",
              ].includes(r[0])
            ? ("inseparable" as const)
            : ("separable" as const),
      }
    : {}),
}));
export const examples: Example[] = rows.flatMap((r, i) =>
  r.slice(6).map((line, j) => {
    const [en, fr, target] = line.split("|");
    return {
      id: `${units[i].id}-c${Math.floor(j / 2) + 1}-${(j % 2) + 1}`,
      unitId: units[i].id,
      senseId: `${units[i].id}-main`,
      cycle: (Math.floor(j / 2) + 1) as Cycle,
      en,
      fr,
      target,
      context: `Lecture guidée · cycle ${Math.floor(j / 2) + 1}`,
      recycledUnitIds: [],
      difficulty: Math.floor(j / 2) + 1,
      version: 1,
    };
  }),
);

for (const unit of units) {
  const rule = senseRules[unit.id];
  if (rule) {
    unit.senses = Object.entries(rule.labels).map(([key, fr]) => ({
      id: `${unit.id}-${key}`,
      fr,
      construction: unit.construction,
      notes: unit.notes,
    }));
    examples
      .filter((e) => e.unitId === unit.id)
      .forEach((e, i) => {
        e.senseId = `${unit.id}-${rule.examples[i]}`;
      });
  }
}
// Related patterns are explicit editorial links, not automatic sense assertions.
for (const group of [
  ["m0004", "m0041", "m0042"],
  ["m0007", "m0019", "m0038"],
  ["m0008", "m0040"],
  ["m0043", "m0044"],
  ["m0045", "m0046", "m0047"],
  ["m0021", "m0022"],
  ["m0201", "m0202"],
  ["m0203", "m0204"],
  ["m0205", "m0206"],
  ["m0214", "m0215"],
  ["m0216", "m0217"],
  ["m0226", "m0227"],
  ["m0233", "m0234"],
  ["m0235", "m0236", "m0237"],
  ["m0241", "m0242", "m0243"],
  ["m0244", "m0245"],
  ["m0248", "m0249"],
])
  for (const id of group) {
    const u = units.find((u) => u.id === id);
    if (u) u.related = group.filter((x) => x !== id);
  }
const recycled: Record<string, string[]> = {
  "m0201-c3-1": ["m0007"],
  "m0202-c3-2": ["m0082"],
  "m0211-c3-1": ["m0171"],
  "m0213-c3-1": ["m0102"],
  "m0218-c3-1": ["m0007"],
  "m0221-c3-1": ["m0007"],
  "m0033-c2-1": ["m0008"],
  "m0042-c2-2": ["m0013"],
  "m0046-c3-2": ["m0007"],
};
for (const e of examples) e.recycledUnitIds = recycled[e.id] ?? [];

for (const [id, prerequisites] of Object.entries({
  m0034: ["m0023"],
  m0035: ["m0025"],
  m0036: ["m0023"],
  m0041: ["m0004"],
  m0042: ["m0041"],
  m0044: ["m0043"],
  m0203: ["m0139"],
  m0204: ["m0013"],
  m0206: ["m0139"],
  m0211: ["m0149"],
  m0213: ["m0139"],
  m0215: ["m0024"],
  m0216: ["m0131"],
  m0217: ["m0024"],
  m0219: ["m0001"],
  m0228: ["m0136"],
  m0238: ["m0019"],
})) {
  units.find((u) => u.id === id)!.prerequisites = prerequisites;
}

// Imported batches must pass scripts/mission-import.ts before inclusion.
import imported from "./imported.json";
units.push(...(imported.units as Unit[]));
examples.push(...(imported.examples as Example[]));

const irregularForms: Record<string, string> = {
  be: "be–was/were–been",
  get: "get–got–got/gotten",
  take: "take–took–taken",
  keep: "keep–kept–kept",
  make: "make–made–made",
  do: "do–did–done",
  have: "have–had–had",
  go: "go–went–gone",
  mean: "mean–meant–meant",
  let: "let–let–let",
  know: "know–knew–known",
  think: "think–thought–thought",
  see: "see–saw–seen",
  come: "come–came–come",
  feel: "feel–felt–felt",
  say: "say–said–said",
  tell: "tell–told–told",
  leave: "leave–left–left",
  put: "put–put–put",
  bring: "bring–brought–brought",
  find: "find–found–found",
  read: "read–read–read",
  write: "write–wrote–written",
  forget: "forget–forgot–forgotten",
  understand: "understand–understood–understood",
  choose: "choose–chose–chosen",
  send: "send–sent–sent",
  become: "become–became–become",
};
for (const unit of units)
  if (unit.category === "Verbes" && irregularForms[unit.canonical])
    unit.irregular = irregularForms[unit.canonical];
