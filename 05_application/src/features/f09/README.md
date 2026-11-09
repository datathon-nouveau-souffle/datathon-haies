# F09 — Priorités de préservation

[Spécification](../../../../docs/mvp/features/F09.md) · [Ordre des étapes](../../../../docs/mvp/ORDRE_DEVELOPPEMENT.md).

Lot : C1/C3. Étape(s) : 12. Statut : implémentée à l’étape 12 (panneau « Haies qui relient des bois », colonne, tri/filtre, mise en évidence carte). Données : extension `priorites` 1.0 validée ; aucun calcul dans le navigateur.

Compléter `index.ts` comme API publique étroite. Ajouter `model.ts` pour transformations/types propres à cette fonction, `view.ts` pour le rendu DOM et `styles.css` uniquement si nécessaire. Consommer les contrats/état partagés au lieu de les recopier. Les autres fonctions passent par l’API publique ; les calculs scientifiques restent hors du navigateur. Tests spécifiques dans `tests/unit/f09/`, parcours dans les dossiers e2e concernés. Aucun import Leaflet direct ici : utiliser l’interface MapPort.
