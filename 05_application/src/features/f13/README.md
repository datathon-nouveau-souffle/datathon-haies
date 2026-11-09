# F13 — Scénario précalculé de restauration

[Spécification](../../../../docs/mvp/features/F13.md) · [Ordre des étapes](../../../../docs/mvp/ORDRE_DEVELOPPEMENT.md).

Lot : C1/C4. Étape(s) : 14. Statut : implémentée à l'étape 14 (panneau, bascule référence/résultat, valeurs avant/après, remise à zéro) sur `scenarios.json` v0.2 ; scénarios réels en attente du producteur.

Compléter `index.ts` comme API publique étroite. Ajouter `model.ts` pour transformations/types propres à cette fonction, `view.ts` pour le rendu DOM et `styles.css` uniquement si nécessaire. Consommer les contrats/état partagés au lieu de les recopier. Les autres fonctions passent par l’API publique ; les calculs scientifiques restent hors du navigateur. Tests spécifiques dans `tests/unit/f13/`, parcours dans les dossiers e2e concernés. Aucun import Leaflet direct ici : utiliser l’interface MapPort.
