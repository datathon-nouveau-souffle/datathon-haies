# F12 — Liaisons candidates à la restauration

[Spécification](../../../../docs/mvp/features/F12.md) · [Ordre des étapes](../../../../docs/mvp/ORDRE_DEVELOPPEMENT.md).

Lot : C1/C3. Étape(s) : 13. Statut : interface implémentée à l'étape 13 (panneau, statut/raison, couverture, gain, surlignage carte) sur le contrat `candidats` 1.0 ; candidats réels en attente du socle EPSG:2154 (producteur C1).

Compléter `index.ts` comme API publique étroite. Ajouter `model.ts` pour transformations/types propres à cette fonction, `view.ts` pour le rendu DOM et `styles.css` uniquement si nécessaire. Consommer les contrats/état partagés au lieu de les recopier. Les autres fonctions passent par l’API publique ; les calculs scientifiques restent hors du navigateur. Tests spécifiques dans `tests/unit/f12/`, parcours dans les dossiers e2e concernés. Aucun import Leaflet direct ici : utiliser l’interface MapPort.
