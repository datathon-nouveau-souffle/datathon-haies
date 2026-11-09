# F10 — Explication de la priorité

[Spécification](../../../../docs/mvp/features/F10.md) · [Ordre des étapes](../../../../docs/mvp/ORDRE_DEVELOPPEMENT.md).

Lot : C3. Étape(s) : 12. Statut : implémentée à l’étape 12 (section de fiche ; `expliquer` pur et `texteExplication` réutilisable par l’export F19). Chaque phrase porte ses champs sources.

Compléter `index.ts` comme API publique étroite. Ajouter `model.ts` pour transformations/types propres à cette fonction, `view.ts` pour le rendu DOM et `styles.css` uniquement si nécessaire. Consommer les contrats/état partagés au lieu de les recopier. Les autres fonctions passent par l’API publique ; les calculs scientifiques restent hors du navigateur. Tests spécifiques dans `tests/unit/f10/`, parcours dans les dossiers e2e concernés. Aucun import Leaflet direct ici : utiliser l’interface MapPort.
