# DLI · Next.js 16

Projet d’immersion littéraire en anglais et en français, structuré avec Next.js 16 App Router, TypeScript, Tailwind CSS 4 et des composants React partagés.

## Espaces

- `/` — Lettres de John Keats à Fanny Brawne
- `/fiction` — The Essential 1000, roman d’apprentissage, bibliothèque et progression
- `/correspondence` — 10 correspondances et 100 moments guidés
- `/classic?book=wuthering-heights` — Lecteur des classiques, annotations, carnet et traductions activables
- `/excerpt?book=atonement` — Bribes, scènes de contexte, explications anglaises et vocabulaire

Les anciennes URL `.html` restent compatibles grâce aux rewrites de Next.js.

## Démarrer

Prérequis : Node.js 20.9 ou une version plus récente.

```bash
npm install
npm run dev
```

Puis ouvrir `http://localhost:3000`.

## Organisation

- `src/app/` : routes App Router, tokens Tailwind et règles éditoriales propres aux lecteurs
- `src/components/` : navigation, pied de page, transitions Motion et surface de lecture animée
- `src/legacy/` : moteurs TypeScript et données chargés à la demande
- `public/legacy/` : médias et fichiers des livres servis tels quels

Iconsax fournit les icônes React et les icônes insérées par les anciens gabarits DOM via son Web Component. Motion anime les transitions entre espaces. GSAP SplitText anime les titres et les révélations de lecture avec prise en charge de « réduire les animations ». Les animations d’entrée historiques en CSS ont été retirées. Tailwind sert aux composants partagés ; les règles détaillées de mise en page et de typographie des lecteurs restent dans `src/app/legacy.css`.

Les moteurs historiques et leurs données ont quitté `public` et sont maintenant chargés comme modules TypeScript. Certaines vues utilisent encore des gabarits DOM historiques ; leurs types ne sont pas encore vérifiés strictement et leur conversion en composants React/TSX reste à faire.
