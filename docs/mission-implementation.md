# Mission 2000 — fonctionnement et limites

## Parcours implémenté

Ouvrir `/mission`. Les journées de travail sont choisies explicitement : un jour calendaire manqué ne valide aucune unité. Chaque cycle reprend les mêmes rangs : 1–400, 401–700, 701–1000, 1001–1250, 1251–1500, 1501–1750, 1751–2000. Le plan prévoit donc 6 000 passages sur 2 000 unités distinctes. Seules les unités réellement publiées sont proposées.

Une session comprend un diagnostic de sens, une découverte si nécessaire, un rappel et un transfert vers un autre contexte. Une réponse juste au diagnostic permet de raccourcir le parcours. La reconstruction et la phrase personnelle sont proposées dans le parcours complet. Traduction libre et phrase personnelle reposent sur une auto-évaluation explicite ; aucune correction sémantique par IA n’est simulée. Les tests à choix et la reconstruction ont une correction déterministe.

L’exposition n’est pas une réussite. La reconnaissance requiert plusieurs contextes indépendants sans aide ; l’automatisation ajoute une amélioration du temps déclaré ; la rétention exige un rappel différé d’au moins sept jours. Ces critères sont des règles produit, pas une validation scientifique de maîtrise. Pour les unités dont plusieurs sens sont annotés, chacun doit satisfaire les critères. Les temps de reconnaissance sont déclaratifs et échantillonnés, distincts du temps de saisie.

Les erreurs sont mémorisées par unité et sens. Elles sont entrelacées avec le travail suivant, après trois nouvelles unités, dans la limite de charge choisie. Une réponse incertaine n’est pas assimilée à une erreur. Les révisions disposent d’échéances de 10 minutes, 1, 3, 7 et 14 jours. Les seuils, la taille de bloc, la limite quotidienne, la typographie et le thème sont configurables.

## Espaces

- `/mission/session` : session et reprise du brouillon, du contexte, du curseur et de la pause.
- `/mission/library` : filtres, exemples bilingues, sens, favoris, carnet, constructions et liens entre unités.
- `/mission/review` : erreurs récurrentes et révisions.
- `/mission/grammar` : six familles de contrastes guidés.
- `/mission/reading` : six textes originaux, trois au palier 50 et trois au palier 100, décomposition et compréhension globale.
- `/mission/results` : quatre formes de douze questions indépendantes, historique et indicateurs avec dénominateurs.

Les romans et correspondances conservent leurs lecteurs et leurs données. Un glossaire facultatif propose des correspondances lexicales vers Mission. Ces correspondances ne certifient pas l’identité du sens dans un passage littéraire.

## Données et reprise

IndexedDB `dli-mission-v1` contient la progression, une sauvegarde précédente et le cache des exemples. Les clés localStorage historiques restent inchangées. Les écritures sont sérialisées et transactionnelles ; un numéro de révision empêche un onglet périmé d’écraser les changements d’un autre. Une erreur de stockage bloque les nouvelles modifications et propose l’export. Aucun serveur ne reçoit les réponses.

L’import de progression valide la version, les types, les bornes, les unités et les sens avant de proposer une fusion. L’historique est fusionné par identifiant ; les réglages et la session importés remplacent ceux de Mission après action explicite. Exporter régulièrement reste nécessaire : l’effacement des données du navigateur supprime IndexedDB.

La préparation hors ligne est volontaire. Elle met en cache les pages Mission, les ressources statiques et les exemples publiés. Elle ne garantit pas le fonctionnement hors ligne des lecteurs historiques. Lors d’une modification incompatible du corpus ou de son cache, incrémenter les versions et prévoir une migration ; aucune migration de version future n’est acceptée implicitement.

## Corpus et contrôle éditorial

Les effectifs exacts sont générés dans `mission-content/coverage.json`. Le rang est pédagogique, sans prétention de classement fréquentiel global. Les fréquences NGSL affichées proviennent de la copie attribuée et épinglée dans `mission-sources` ; une valeur absente reste absente. La provenance et les restrictions de réutilisation sont détaillées dans `../sources.manifest.json` et `../THIRD_PARTY_NOTICES.md`.

Les validations automatiques contrôlent identifiants, rangs, catégories, exemples, cycles, références de sens, doublons exacts et proximité lexicale. Elles ne remplacent pas la révision humaine des traductions, de la naturalité et de la polysémie. Aucun contenu n’est marqué comme révisé par un humain.

Pour ajouter un lot :

1. Préparer un JSON `{ "version": 1, "units": [...], "examples": [...] }` conforme aux types de domaine. Utiliser les identifiants et rangs suivants, une unité canonique unique, six contextes originaux au minimum, deux par cycle, des traductions contextuelles, des sens réellement illustrés et `reviewed: false`.
2. Exécuter `npm run content:import -- /chemin/lot.json` pour contrôler sans écrire. Ajouter `--apply` pour intégrer un lot validé dans `content/imported.json`.
3. Exécuter `npm run content:export`, puis `python3 scripts/mission-frequency.py` pour régénérer les statistiques disponibles, et `npm run content:coverage` pour le diagnostic lexical sur les échantillons littéraires.
4. Réviser linguistiquement les nouveaux exemples et leurs sens. Exécuter les contrôles TypeScript, tests et build avant diffusion.

Les lots exportés contiennent un checksum et un checkpoint. Ils peuvent être régénérés sans repartir de zéro. Le contrôle strict d’un palier doit rester en échec tant que ses volumes et ses quotas ne sont pas atteints.

## Travail restant pour satisfaire intégralement les prompts

Le corpus est encore très inférieur à 2 000 unités et 12 000 exemples. Les quotas du palier Core 400 sont remplis (400 unités et 2 400 exemples) ; les paliers 1000 et 2000 restent incomplets. La couverture fréquentielle de toutes les expressions n’est pas établie. La polysémie n’est pas annotée exhaustivement ; les prérequis, formes irrégulières et liens de recyclage restent partiels.

Les lectures aux paliers 200, 400, 1000 et 2000 et les mini-romans restent à rédiger. Il n’existe pas encore de générateur de lectures contrôlé par le vocabulaire réellement acquis. Les tests indépendants ne couvrent que douze premières unités par forme, sans étalonnage psychométrique ni banque de textes aveugles dédiée. Les mesures de couverture sont lexicales sur des échantillons littéraires ; elles ne prouvent pas un pourcentage de compréhension ni la maîtrise des sens.

Aucune fonctionnalité orale, de prononciation ou de reconnaissance vocale n’a été ajoutée à Mission.
