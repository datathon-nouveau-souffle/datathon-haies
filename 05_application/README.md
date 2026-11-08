# Développement de l’application Haies

**État : arborescence préparée, application non démarrable tant que l’étape 1 n’a pas initialisé l’outillage.** Les 19 points d’entrée de fonctions sont des modules réservés sans implémentation. Aucun résultat réel n’a été produit par cet échafaudage.

[Ordre de développement](../docs/mvp/ORDRE_DEVELOPPEMENT.md) · [Arborescence et frontières](../docs/mvp/ARBORESCENCE.md) · [Design](../docs/mvp/DESIGN.md) · [Reprise](../docs/mvp/REPRISE.md).

La structure est décrite dans `structure.json`. TypeScript strict + Vite + Leaflet stable, CSS natif, Vitest et Playwright. Les versions compatibles et le lockfile seront figés et vérifiés à l’étape 1. Les commandes de lancement/build/test seront inscrites ici après exécution ; aucune commande n’est présentée comme opérationnelle avant cela.

L’application consomme `data/` sans réécrire les exports scientifiques. `fixtures/` contient uniquement des jeux d’essai qualifiés. `public/data/` accueillera des copies générées pour distribution. Les calculs métriques/écologiques restent dans `04_pipeline/` avec leurs propriétaires et versions existantes.

Après initialisation, toutes les fonctions conservent les interfaces communes pour permettre retouche, désactivation si données manquantes et remplacement sans réécriture du reste.

## Étape 1 en cours

Branche `codex/etape-01-base-technique`, base `5d8f1db` de la PR de conception #16 encore ouverte. Revue des autres branches sans fusion. Node 24.16.0 et npm 11.13.0 disponibles ; commandes applicatives à vérifier. Les trois skills interface sont conformes au manifeste (contrôle exécuté).
