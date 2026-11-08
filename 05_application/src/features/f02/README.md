# F02 — Recherche de commune ou de haie

[Spécification](../../../../docs/mvp/features/F02.md) · [Ordre des étapes](../../../../docs/mvp/ORDRE_DEVELOPPEMENT.md).

Lot : C2. Étape(s) : 6. Statut : emplacement réservé, fonction non implémentée.

Compléter `index.ts` comme API publique étroite. Ajouter `model.ts` pour transformations/types propres à cette fonction, `view.ts` pour le rendu DOM et `styles.css` uniquement si nécessaire. Consommer les contrats/état partagés au lieu de les recopier. Les autres fonctions passent par l’API publique ; les calculs scientifiques restent hors du navigateur. Tests spécifiques dans `tests/unit/f02/`, parcours dans les dossiers e2e concernés. Aucun import Leaflet direct ici : utiliser l’interface MapPort.
