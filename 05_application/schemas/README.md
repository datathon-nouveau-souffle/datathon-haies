# schemas

Étape 2 : les schémas exécutés sont écrits en TypeScript, sans dépendance supplémentaire.

- Types : `src/core/contracts/v0_2.ts` (cœur), `v0_3.ts` (extensions proposées), `modele.ts` (paquet interne gelé).
- Validation à l’exécution (structure + règles métier, codes stables) : `src/core/data/valider.ts`.
- Documentation des versions, règles et exemples : [contracts/README.md](../contracts/README.md).

Choix : pas de JSON Schema séparé ni de bibliothèque de validation (zod, ajv). Les règles importantes sont transversales (références, unités, empreinte, caractère fictif) et un JSON Schema ne les exprimerait pas. Un second schéma déclaratif risquerait de diverger du validateur. Le producteur Python L2 garde son propre contrôle (`04_pipeline/l2/valider_exports.py`). Les deux sont croisés sur le paquet réel par le test d’intégration `HAIES_PAQUET_REEL`.
