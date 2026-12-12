export const contrasts = [
  {
    id: "love",
    title: "Aimer : temps, habitude et regret",
    unitId: "m0034",
    examples: [
      ["I love her.", "Je l’aime.", "Sentiment actuel."],
      [
        "I loved her.",
        "Je l’aimais.",
        "Sentiment passé ; cette phrase seule ne dit pas s’il existe encore.",
      ],
      [
        "I used to love her.",
        "Autrefois, je l’aimais.",
        "État passé généralement révolu.",
      ],
      [
        "I've always loved her.",
        "Je l’ai toujours aimée.",
        "Le sentiment relie le passé au présent.",
      ],
      [
        "I wish I still loved her.",
        "J’aimerais l’aimer encore.",
        "Souhait contraire à la situation présente.",
      ],
      [
        "I wish I had loved her more.",
        "Je regrette de ne pas l’avoir aimée davantage.",
        "Regret concernant le passé.",
      ],
      [
        "I could have loved her if we had spent more time together.",
        "J’aurais pu l’aimer si nous avions passé plus de temps ensemble.",
        "Possibilité passée non réalisée dans ce contexte.",
      ],
    ],
    questions: [
      {
        en: "I have always loved this town.",
        prompt: "Le sentiment est présenté comme…",
        choices: [
          "passé et terminé",
          "commencé dans le passé et toujours vrai",
          "seulement possible dans l’avenir",
        ],
        answer: 1,
        why: "Le present perfect relie ici le passé au présent.",
      },
      {
        en: "I wish I still loved this town.",
        prompt: "La personne exprime…",
        choices: [
          "un regret sur son sentiment actuel",
          "un fait actuel heureux",
          "une habitude future",
        ],
        answer: 0,
        why: "Wish + prétérit exprime ici un souhait contraire au présent.",
      },
    ],
  },
  {
    id: "used",
    title: "Habitude passée ou adaptation",
    unitId: "m0004",
    examples: [
      [
        "I used to work at night.",
        "Autrefois, je travaillais la nuit.",
        "Used to + base verbale : ancienne habitude.",
      ],
      [
        "I am used to working at night.",
        "J’ai l’habitude de travailler la nuit.",
        "Be used to + -ing : situation familière.",
      ],
      [
        "I am getting used to working at night.",
        "Je m’habitue à travailler la nuit.",
        "Get used to + -ing : adaptation en cours.",
      ],
    ],
    questions: [
      {
        en: "I am used to working at night.",
        prompt: "La situation est…",
        choices: [
          "une ancienne habitude abandonnée",
          "déjà familière",
          "une adaptation à peine commencée",
        ],
        answer: 1,
        why: "Am used to décrit une familiarité déjà acquise.",
      },
      {
        en: "I used to work at night, but now I work during the day.",
        prompt: "La personne travaille la nuit…",
        choices: [
          "actuellement",
          "parfois demain",
          "dans son ancienne habitude",
        ],
        answer: 2,
        why: "Used to + work décrit l’habitude passée, explicitement changée ici.",
      },
    ],
  },
  {
    id: "duration",
    title: "For ou since",
    unitId: "m0008",
    examples: [
      [
        "I have lived here for three years.",
        "J’habite ici depuis trois ans.",
        "For introduit une durée.",
      ],
      [
        "I have lived here since March.",
        "J’habite ici depuis mars.",
        "Since indique le point de départ.",
      ],
    ],
    questions: [
      {
        en: "She has been away ___ two weeks.",
        prompt: "Choisissez la construction correcte.",
        choices: ["since", "for"],
        answer: 1,
        why: "Two weeks mesure une durée.",
      },
      {
        en: "She has been away ___ Monday.",
        prompt: "Choisissez la construction correcte.",
        choices: ["since", "for"],
        answer: 0,
        why: "Monday indique le point de départ.",
      },
    ],
  },
  {
    id: "concession",
    title: "Although ou despite",
    unitId: "m0038",
    examples: [
      [
        "Although it was raining, we went out.",
        "Bien qu’il pleuve, nous sommes sortis.",
        "Although + sujet + verbe.",
      ],
      [
        "Despite the rain, we went out.",
        "Malgré la pluie, nous sommes sortis.",
        "Despite + nom ; pas despite of.",
      ],
      [
        "Despite feeling tired, she kept reading.",
        "Bien qu’elle se sente fatiguée, elle a continué à lire.",
        "Despite accepte aussi -ing.",
      ],
    ],
    questions: [
      {
        en: "___ he was tired, he finished the letter.",
        prompt: "Quel mot convient avant cette proposition ?",
        choices: ["Despite", "Although"],
        answer: 1,
        why: "He was tired est une proposition complète.",
      },
      {
        en: "___ the noise, she understood the message.",
        prompt: "Quel mot convient avant ce groupe nominal ?",
        choices: ["Although", "Despite"],
        answer: 1,
        why: "The noise est un groupe nominal, donc despite.",
      },
    ],
  },
  {
    id: "stop",
    title: "Arrêter ou s’arrêter pour agir",
    unitId: "m0043",
    examples: [
      [
        "He stopped reading.",
        "Il a arrêté de lire.",
        "La lecture est interrompue.",
      ],
      [
        "He stopped to read the notice.",
        "Il s’est arrêté pour lire l’avis.",
        "La lecture est le but de l’arrêt.",
      ],
    ],
    questions: [
      {
        en: "She stopped to read the letter.",
        prompt: "Que fait-elle ?",
        choices: [
          "Elle commence à lire après s’être arrêtée.",
          "Elle interrompt sa lecture.",
        ],
        answer: 0,
        why: "To read exprime le but de l’arrêt.",
      },
      {
        en: "She stopped reading the letter.",
        prompt: "Que fait-elle ?",
        choices: ["Elle cherche une lettre.", "Elle interrompt sa lecture."],
        answer: 1,
        why: "Reading est l’activité qui cesse.",
      },
    ],
  },
  {
    id: "look",
    title: "Look for, look after, look up",
    unitId: "m0047",
    examples: [
      [
        "I am looking for my keys.",
        "Je cherche mes clés.",
        "Look for : essayer de trouver.",
      ],
      [
        "I look after my younger brother.",
        "Je m’occupe de mon petit frère.",
        "Look after : prendre soin.",
      ],
      [
        "I look up the word in a dictionary.",
        "Je cherche le mot dans un dictionnaire.",
        "Look up : consulter une source. Avec pronom : look it up.",
      ],
    ],
    questions: [
      {
        en: "Can you look after my daughter this afternoon?",
        prompt: "Que demande la personne ?",
        choices: [
          "De chercher sa fille.",
          "De s’occuper de sa fille.",
          "De chercher le nom de sa fille.",
        ],
        answer: 1,
        why: "Look after signifie s’occuper de dans ce contexte.",
      },
      {
        en: "I need to look up this word in a dictionary.",
        prompt: "Quel est le but ?",
        choices: [
          "Consulter une source pour comprendre le mot.",
          "Prendre soin du dictionnaire.",
          "Regarder au-dessus de soi.",
        ],
        answer: 0,
        why: "La source et le complément word identifient le sens de recherche d’information.",
      },
    ],
  },
];
