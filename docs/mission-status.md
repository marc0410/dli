# État sauvegardé — 13 décembre 2026

- 400 unités distinctes, 2 400 exemples originaux EN/FR, 433 sens annotés.
- Chaque unité contient six exemples : deux par cycle, sur les trois cycles existants.
- Les douze quotas du Core 400 sont remplis exactement. Les paliers 1000 et 2000 restent incomplets.
- 48 questions indépendantes ; six lectures aux paliers 50 et 100. Les lectures des paliers supérieurs restent à produire.
- Onglet Mission 2000 visible dans l’en-tête sur ordinateur et mobile ; nouvelles fiches accessibles dans sa bibliothèque.
- Validation stricte `npm run content:export -- --target=400` : aucune erreur, aucun doublon exact ou quasi-doublon signalé. Les contrôles automatiques ne remplacent pas la révision linguistique humaine, en attente pour les 400 unités.
- Build de production et 17 tests de domaine/stockage réussis. Lint sans erreur, avertissement postcss préexistant. 16 tests navigateur des parcours existants réussis sur ordinateur/mobile ; les deux tests du Core 400 réussissent après correction du libellé attendu dans le test (18 scénarios au total). Le build et les 17 tests ont également été relancés avec succès après le resserrement des variantes grammaticales de repérage.
- Huit exports de 50 unités avec empreintes SHA-256 vérifiées ; prochain rang : 401.

## Reprise économique

Lire `mission-content/editorial-index.json` pour les formes déjà présentes dans toutes les catégories et les quotas disponibles. Ne pas relire ni régénérer les lots déjà publiés. Écrire les ajouts directement dans un fichier de contenu au format existant, avec six contextes bilingues distincts, puis les intégrer dans `catalogue.ts`. Vérifier les sens travaillés, les constructions et la séparabilité avant publication. Utiliser les outils pour les comptages, la détection de doublons, les exports et les statistiques ; ne pas retranscrire le corpus dans la conversation. Regrouper les contrôles après intégration et ne relancer que les contrôles affectés par une correction.

Le checkpoint et les huit exports se trouvent dans `mission-content/`. Les lots 251–300, 301–350 et 351–400 sont complets ; les unités précédentes n’ont pas été régénérées. Les liens pédagogiques, les prérequis et les annotations de recyclage ont été enrichis sans changer les identifiants existants.

Instruction actuelle de l’utilisateur : atteindre 400 unités complètes, rapidement et en préservant le quota. Chaque nouvelle unité doit avoir six exemples bilingues, deux par cycle ; la proposition de référentiel incomplet est abandonnée. Arrêter la production à 400 et attendre une nouvelle instruction avant d’ajouter d’autres unités. Ne pas présenter l’ensemble de la mission 2000 comme achevé.
