# tests/e2e/exploration

Parcours de l’étape 4 sur la fixture fictive `valid/complet` (bureau et mobile) : sélection liste → fiche → fermeture avec retour du focus ; « 0 (calculé) » ≠ « non calculé » ; sélection rapide sans fiche périmée ; clic sur la carte (à 4 px de la haie) → fiche du même ID, cadrage conservé ; boisement cliquable ; recentrage après déplacement au clavier ; fond IGN bloqué sans perte des couches et aucune requête externe par défaut ; réseau associé et sélection personnelle ; captures.

Le clic sur un objet précis utilise `positionApresCadrage` (`tests/aide-navigateur.ts`), qui reproduit le cadrage de Leaflet (Web Mercator, zoom entier).
