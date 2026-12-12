# Audit avant modification — 12 décembre 2026

Branche dédiée : `feat/mission-2000`. Arbre Git initial propre. Lecture intégrale du cahier des charges fourni dans Downloads/ikhela.

## Inventaire et risques

- Next 16 App Router, React 19, TS strict pour React ; moteurs legacy sous `@ts-nocheck`. Tailwind 4, Motion, GSAP, Iconsax disponibles. Aucun SDK IA/auth/base.
- Six routes historiques enveloppent `LegacyPage`. Imports dynamiques vers app.ts, classic-reader.ts, correspondence-reader.ts et excerpt-reader.ts. Rewrites HTML et médias à conserver.
- Lecture/annotations/traductions/carnets et progression stockés via `safeStorage` dans localStorage. Clés : dli-keats-letters-v1, dli-essential-fiction-v1, dli-classic-*, dli-reading-preferences, préférences de traduction. Ne pas migrer ces clés.
- app.ts gère typewriting, IME, pauses, visibilité et sessions ; fiction.ts gère le référentiel propre au roman. Couplage aux gabarits DOM et services historiques : une extraction serait risquée. La mission utilise un domaine indépendant.
- Les lecteurs installent des listeners globaux sans cleanup complet. Conserver la navigation par documents vers les lecteurs pour éviter l'accumulation de moteurs.
- Données inspectées : content.ts (lettres/glossaire/études), fiction-data.ts (roman et 1000 unités), journeys (scènes), assessments, dictionnaire. Le référentiel du roman mélange des niveaux et certains sens/traductions sont incohérents (ex. rice : traduction nominale, définition verbale). Aucune importation automatique.
- Polices locales Archive (lecture), Studio (commandes), Hand (ancien mode traduction). Tokens papier/encre/bordeaux dans globals.css et legacy.css. Mission conserve Archive/Studio, sans police manuscrite dans les réponses.
- Licences : LICENCES.md, notices OFL, WordNet, FreeDict ; livres Gutenberg ; extraits contemporains limités. Pas de modification ni de redistribution supplémentaire des médias historiques.

## Baseline exécutée avant modification du code

- `npm ci` : succès, 0 vulnérabilité signalée ; avertissement de dépréciation ESLint.
- `npm run lint` : 0 erreur, 1 avertissement préexistant (export anonyme postcss.config.mjs).
- `npm run build` : succès, six routes ; avertissements préexistants themeColor dans metadata et lockfile extérieur au dépôt.

## Décisions

Mode local IndexedDB, sans compte, corpus statique versionné hors stockage utilisateur. Snapshot atomique de session et historique append-only, export/import validé, conflits entre onglets détectés. Pas de correction IA simulée. Traduction libre et production personnelle auto-évaluées, reconstruction comparée après normalisation de ponctuation. Unités reconnues seulement après rappels indépendants sans aide ; les exemples déjà vus sont distingués.

Le corpus Mission est éditorial original, non validé par un humain. Rang = ordre pédagogique, pas fréquence attestée. Les volumes incomplets sont explicitement visibles. Les quotas restent des objectifs de publication et le validateur strict doit refuser de déclarer le palier 400 atteint avant sa complétude.
