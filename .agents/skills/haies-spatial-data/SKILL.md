---
name: haies-spatial-data
description: "Préparer et contrôler les couches du MVP Haies, leurs jointures et leur historique ; utiliser pour les données H11 et exports, pas pour choisir un nouvel angle de projet."
---

# haies-spatial-data

Les chemins ci-dessous sont relatifs à la racine du dépôt datathon-haies.

Lire GUIDE_SOCLE.md et 02_donnees/CHAMPS_UTILISATION.md depuis la racine. Inspecter sources, licences documentées, millésimes, identifiants et couverture avant calcul. Calculer distances/surfaces en EPSG:2154 ; réserver EPSG:4326 à l’affichage. Préserver les bruts.

Jointures attributaires : clés et cardinalités explicites. Jointures spatiales : index pour présélection puis prédicat exact, audit des non-appariés/multiplications. Pour des métrages par zone, intersecter puis agréger sans doubles comptes. Les IDs H11 ne relient pas les années : utiliser appariement géométrique et état ambigu documenté. Dates 0/vides et cas 2000 ne sont pas normalisés par intuition.

Lire docs/mvp/CONTRATS_ET_REGLES.md et les fiches F03/F06/F07/F08 pour le besoin exact. Réouvrir les exports, vérifier références/units/géométries et consigner les limites. Ne pas copier les versions d’environnement K-Dense dans le projet sans analyse de compatibilité.
