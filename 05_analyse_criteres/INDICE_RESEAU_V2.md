# Prototype réseau v2 — 10 novembre 2026

Rayan accepte le test proposé : 80 % score propre, 20 % contexte connecté, puis min-max sur la référence 2016 complète. Cette version remplace la v1 pour le tri et les couleurs ; les sous-scores propres restent disponibles.

Voisinage retenu pour cette première implémentation : un saut entre haies dont les lignes originales se touchent exactement. Pas de voisinage euclidien et pas d'agrégation de toute la composante. Les bois ne servent pas de raccourci. Distance approximative entre milieux = (longueur haie + longueur voisine)/2 ; poids inverse de cette distance. Cette approximation ne suit pas un trajet précis entre les points de contact ; elle est explicitement exploratoire.

Le contexte est la moyenne pondérée des scores propres initiaux des voisines, calculé avant toute modification des scores. Aucun renforcement récursif. Une haie isolée conserve son score propre. Une valeur voisine manquante interdit le score combiné, plutôt que d'être remplacée par zéro.

Le score combiné est normalisé par (x-min)/(max-min), sur toutes les haies renseignées du jeu 2016. Ces deux constantes sont stockées dans le produit ; les filtres et les communes ne modifient pas les notes. Si max=min, la normalisation est indéterminée et les scores restent null. Les scores propres, le contexte, le nombre de voisines et le score combiné sont conservés. Les anciennes contributions et bornes concernent le score propre, pas le score final normalisé.

Classes finales : [0;0,25[, [0,25;0,50[, [0,50;0,75[, [0,75;1]. La normalisation ne garantit pas des effectifs équilibrés. Une couleur rouge peut rester au contact d'une couleur verte. Ces couleurs expriment un indice relatif expérimental et ne représentent pas une qualité écologique validée.

Reproduction : même commande que INDICE_IMPLEMENTE.md. Les formules initiales C/P/D et leurs limites restent inchangées. Restent à évaluer : autres voisinages, distances exactes sur segments, sensibilité au poids 20 %, rôle des bois et validation écologique. Aucun résultat de terrain n'est déduit de l'homogénéisation.
