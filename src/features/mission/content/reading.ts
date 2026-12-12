import { passages100 } from "./reading-0100";
export const passages = [
  {
    id: "letter-01",
    title: "The letter in the drawer",
    kind: "Lettre",
    tier: 50,
    targets: ["m0004", "m0018", "m0019", "m0034"],
    blocks: [
      {
        en: "I used to write to you every Sunday,",
        fr: "Autrefois, je t’écrivais tous les dimanches,",
        unitId: "m0004",
      },
      {
        en: "but I stopped when you moved away.",
        fr: "mais j’ai arrêté quand tu as déménagé.",
        unitId: "m0043",
      },
      {
        en: "Even though we have not met for years,",
        fr: "Même si nous ne nous sommes pas vus depuis des années,",
        unitId: "m0019",
      },
      {
        en: "I still keep your letters in my desk.",
        fr: "je garde encore tes lettres dans mon bureau.",
        unitId: "m0017",
      },
      {
        en: "Yesterday, I looked for a pen and found the first one you sent.",
        fr: "Hier, j’ai cherché un stylo et retrouvé la première lettre que tu m’avais envoyée.",
        unitId: "m0045",
      },
      {
        en: "I ended up reading it twice.",
        fr: "J’ai fini par la lire deux fois.",
        unitId: "m0018",
      },
      {
        en: "I wish I had replied sooner.",
        fr: "Je regrette de ne pas avoir répondu plus tôt.",
        unitId: "m0034",
      },
      {
        en: "Would you like to meet next Sunday?",
        fr: "Aimerais-tu que nous nous retrouvions dimanche prochain ?",
        unitId: "m0012",
      },
    ],
    question: "Pourquoi la personne écrit-elle cette lettre ?",
    choices: [
      "Pour renouer une relation après avoir retrouvé une ancienne lettre.",
      "Pour demander le remboursement d’un bureau.",
      "Pour annoncer qu’elle ne veut plus recevoir de lettres.",
    ],
    correct: 0,
    why: "La découverte de la lettre ravive le lien ; la dernière question propose des retrouvailles.",
  },
  {
    id: "work-01",
    title: "A different plan",
    kind: "Histoire professionnelle",
    tier: 50,
    targets: ["m0002", "m0029", "m0031", "m0037"],
    blocks: [
      {
        en: "We were about to send the report",
        fr: "Nous étions sur le point d’envoyer le rapport",
        unitId: "m0016",
      },
      {
        en: "when Mina brought up a missing page.",
        fr: "quand Mina a évoqué une page manquante.",
        unitId: "m0029",
      },
      {
        en: "We could not figure out where it was.",
        fr: "Nous n’arrivions pas à comprendre où elle était.",
        unitId: "m0002",
      },
      {
        en: "Although we were running out of time,",
        fr: "Même si le temps nous manquait,",
        unitId: "m0031",
      },
      {
        en: "we stopped to check the figures together.",
        fr: "nous nous sommes arrêtés pour vérifier les chiffres ensemble.",
        unitId: "m0044",
      },
      {
        en: "The missing page was in an older file.",
        fr: "La page manquante se trouvait dans un ancien fichier.",
      },
      {
        en: "Unless someone finds another mistake, we can send the report now.",
        fr: "À moins que quelqu’un ne trouve une autre erreur, nous pouvons envoyer le rapport maintenant.",
        unitId: "m0037",
      },
    ],
    question: "Pourquoi l’équipe retarde-t-elle l’envoi ?",
    choices: [
      "Elle ne veut plus rédiger de rapport.",
      "Une page manque et les chiffres doivent être vérifiés.",
      "Mina part en vacances.",
    ],
    correct: 1,
    why: "L’équipe vérifie le document malgré le manque de temps ; elle retrouve la page avant d’envoyer le rapport.",
  },
  {
    id: "dialogue-01",
    title: "Saturday, perhaps",
    kind: "Dialogue écrit",
    tier: 50,
    targets: ["m0015", "m0030", "m0033", "m0046"],
    blocks: [
      {
        en: "“Are you coming on Saturday? I am looking forward to seeing you.”",
        fr: "« Tu viens samedi ? J’ai hâte de te voir. »",
        unitId: "m0030",
      },
      {
        en: "“It depends. I am supposed to look after my brother.”",
        fr: "« Ça dépend. Je suis censé m’occuper de mon frère. »",
        unitId: "m0046",
      },
      {
        en: "“As far as I know, he is going to stay with your aunt.”",
        fr: "« À ma connaissance, il va rester chez ta tante. »",
        unitId: "m0033",
      },
      {
        en: "“I will find out tonight. I did not mean to keep you waiting.”",
        fr: "« Je vais me renseigner ce soir. Je ne voulais pas te faire attendre. »",
        unitId: "m0014",
      },
      {
        en: "“Never mind. We can make a decision tomorrow.”",
        fr: "« Ce n’est pas grave. Nous pouvons décider demain. »",
        unitId: "m0003",
      },
    ],
    question: "La rencontre du samedi est-elle confirmée ?",
    choices: [
      "Oui, les deux personnes ont déjà confirmé.",
      "Non, elle est définitivement annulée.",
      "Pas encore : une obligation familiale reste à vérifier.",
    ],
    correct: 2,
    why: "It depends et I will find out indiquent une décision encore en attente.",
  },
  ...passages100,
];
