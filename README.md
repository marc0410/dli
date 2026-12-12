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

## Mission 2000

Le nouvel espace `/mission` propose des sessions adaptatives, une bibliothèque, des révisions, des contrastes grammaticaux, des lectures décomposées et des évaluations indépendantes. Il conserve les espaces historiques. La progression reste locale dans IndexedDB, avec export/import et préparation hors ligne volontaire.

**Le corpus de 2 000 unités est encore incomplet.** Les compteurs affichent uniquement le contenu réellement disponible. Consulter [le fonctionnement et les limites](docs/mission-implementation.md), [l’audit initial](docs/mission-audit.md) et [les effectifs générés](docs/mission-content/coverage.json).

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run content:validate
npm run build
npx playwright install chromium
npm run test:e2e
```

Les tests navigateur utilisent un serveur de production sur le port 3100, sur ordinateur et mobile. Si Chromium est déjà installé, `PLAYWRIGHT_EXECUTABLE_PATH` permet de préciser son exécutable. Construire avant les tests navigateur. Le corpus et les données de progression ont des validations séparées : `content:import` concerne les lots éditoriaux, l’import dans l’interface concerne les sauvegardes de l’apprenant.
