# Corrections de l’audit final — 9 novembre 2026

Mandat Rayan : corriger les constats, démontrer l’absence de régression, réexaminer la pertinence des sources et reconstruire la livraison. Base : main9b696db, PR39 fusionnée ; seules PR ouvertes2/3/5, préservées. Branche réservée : codex/corrections-audit-final. Rapport source : audit indépendant du9/11 dans le dossier local audit-resultats (révision9b696db). Aucun déploiement.

| Constat | Cause confirmée sur main | Correction prévue | Consommateurs et preuve attendue |
|---|---|---|---|
| A1 licence | Aucune licence du projet | MIT validée par l’équipe et confirmée par Rayan dans le chat ; texte LICENSE, attribution des contributeurs, paquets et notices | Présence/intégrité dans code et ZIP local ; licences données/Leaflet conservées |
| A2 géométrie | Contrôle de coordonnées sans forme/cardinalité GeoJSON | Validation structurelle partagée, refus explicite avant disponibilité | Cœur, candidats, mailles/communes ; cas négatifs et refus navigateur sans erreur JS |
| A3 historique | Transformations héritées du cliché2016 | Provenance propre par année et empreintes des entrées, source de limite officielle ; archives régénérées | Sources et exports1947/2010/2016 ; géométries/mesures inchangées |
| A4 livraison | Confusion fichiers sources et servis | Deux manifestes de SHA/tailles, transformations décrites, vérification ZIP et provenance du build | Assemblage, cache, paquet extrait ; artefact périmé/corrompu refusé |
| A5 périmètres | Réseau H11 entier et statistiques officielles découpées | Explication partagée et embarquée, y compris exports ; aucune restriction du graphe décidée ici | F06/F09/F12/F13/F17/F21 et impression ; D01/D03 inchangées |
| A6 relais | État antérieur à fusion39 | Actualiser le tableau courant et le point de départ | Journal/REPRISE/état/README, commits et PR |

Sources : examiner toutes les entrées recensées, conserver des preuves de consommation/calcul/affichage. Aucun jeu n’est intégré pour augmenter artificiellement le nombre de sources ; pas d’ajout de modèle de faisabilité ou de paramètres écologiques non décidés. Les jeux utiles à une évolution restent explicitement décrits hors périmètre.

Les résultats exécutés et le tableau final de clôture seront ajoutés avant publication. Les constats ne sont pas clos par ce plan seul.
