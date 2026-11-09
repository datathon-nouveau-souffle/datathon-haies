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

## Tableau de clôture antérieur — d6e3d21

Réalisation principale : `f31d9c0c90e7ac557bce976f074c3a216dfe3f99`, [PR40](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/40) vers main. La relecture améliore aussi la disposition des quatre interrupteurs de contexte (une cible/date par ligne). La PR reste soumise à une revue de correction distincte ; aucun déploiement.

| Constat | État | Correction et preuve |
|---|---|---|
| A1 | Résolu | MIT confirmée par Rayan au nom de l’équipe ; LICENSE, notices du code et des paquets ; licences LO2/Leaflet conservées séparément |
| A2 | Résolu | Reproduction avant correctif :5contre-exemples acceptés à tort ;8tests de tracés passent après correctif, anneau communal non fermé refusé ; parcours bureau/mobile : fichier candidat mal formé refusé, pas d’erreur Leaflet |
| A3 | Résolu | Générateur de provenance par année, empreintes d’entrée, source officielle de découpe ; archives1947/2010/2016 régénérées. Comparaison complète : hors sources.json, tous les objets/valeurs sont identiques à la version auditée. Parcours réel et test Python de provenance |
| A4 | Résolu | Manifestes distincts source/servi, texte de transformation exact, tailles/SHA des fichiers du ZIP vérifiés ; build identifié par commit propre. Tests de refus : autre commit, arbre modifié et octet altéré. MIT contrôlée dans le paquet |
| A5 | Résolu par clarification du périmètre existant | Module partagé de description, repris dans F06/F09/F12/F13/F17/F21 et les exports JSON/CSV/HTML. Aucun redécoupage décidé : tous les produits D01/C1 sont identiques à l’octet ; effets de bord non évalués, limite déclarée |
| A6 | Résolu | PR39 enregistrée fusionnée, état final sans étape suivante, correction séparée enPR40 ; reprise/état/README/journal actualisés sans effacer les entrées historiques |
| Durcissement livraison | Résolu | Assemblage officiel refuse un build périmé ou produit sur un arbre modifié, et vérifie le contenu du ZIP avant création du paquet |
| Traçabilité des bases | Livrée | [49entrées](TRACEABILITE_DONNEES.csv), [sources reçues et décisions d’usage](UTILISATION_DONNEES.md). Routes/hydrographie utilisées comme repères F03 sous contrat, autres bases hors périmètre motivées |

## Vérifications antérieures — d6e3d21

macOS arm64, Node24.16.0/npm11.13.0 ; Python du socle conservé3.9.6, GeoPandas1.0.1, Shapely2.0.7, NetworkX3.2.1. Aucun changement d’environnement scientifique.

- Dans05_application : `npm ci`, `npm run build`, `npm test` (214réussis+1ignoré), `HAIES_PAQUET_REEL=$PWD/data npm test` (215réussis), `npm run test:smoke` (111réussis+5ignorés existants). Sixparcours ajoutés : refus de géométrie, contexte/source/sélection, provenance historique, chacun bureau/mobile ; parcours hors ligne réel étendu aux deux repères.
- Python :2tests intégrité de livraison,1provenance historique,6C1,22L2,5priorité,6sensibilité,3secteurs,2mailles,1téléchargement réussis. `python3 docs/mvp/verifier_preparation.py` et `git diff --check` réussis.
- Deuxproductions de contexte identiques à l’octet ;20 617routes/3 160tronçons hydrographiques, géométries/CRS/IDs contrôlés ;595747octetsgzip. Aucune acquisition supplémentaire ni attribut personnel exporté.
- Comparaison Git avec9b696db : catalogue des15 520haies,610bois et produits priorités/candidats/restaurations/sensibilité inchangés à l’octet. Archives historiques : sources corrigées, tous les autres fichiers identiques.
- Captures bureau/mobile des repères et scénarios relues ; cases de contexte disposées sur lignes séparées pour lecture des dates. Export des périmètres vérifié dans les troisformats.

Les seules retouches après la réalisation principale sont la présentation des interrupteurs et la clôture documentaire. Les contrôles de la révision finale sont relancés avant le paquet de remise ; son nom reprend le SHA courant. Un ancien build doit être refusé avant reconstruction, puis le ZIP final est contrôlé par CRC, SHA et lancement du serveur Python extrait sans npm, avec coupure du contexte navigateur.

## Paquet corrigé et lancement

Depuis un arbre Git propre, dans05_application : `npm run paquet:local`. Depuis la racine : `python3 06_livrables/preparer_livraison.py --sortie /chemin/neuf`. Le dossier `haies-livraison-<commit>` contient le ZIP local, le code source, LICENSE, notices, rapports et MANIFESTES_DONNEES.json ; SHA256SUMS.txt vérifie leurs octets.

Extraire le ZIP local, lancer `python3 demarrer.py` dans son dossier, ouvrir localhost:8000. Pour isoler une autre version locale, choisir un autre port. Préparer explicitement la copie web avant première recharge hors ligne. Le fond IGN distant reste facultatif et non mis en cache. Le fichier build.json et le manifeste du ZIP identifient exactement la version testée ; l’assembleur refuse leur désaccord.

Les preuves finales de paquet (CRC/SHA, lancement et coupure réseau) accompagnent le paquet généré hors Git et la remise à Rayan. Les archives générées ne sont pas ajoutées au dépôt.

## Limites conservées, pas des constats oubliés

Classement sensible aux raccords, référence2016 ; ni terrain actuel, ni espèce, coût, foncier, franchissement ou disponibilité des parcelles validés. Les routes/eau n’ont aucun effet sur les gains. La précision cartographique et la sensibilité à l’emprise extérieure ne sont pas démontrées ; modifier le réseau demanderait une nouvelle décision scientifique. Firefox/WebKit/lecteurs d’écran/Linux/Windows non testés ici. Les cinqparcours ignorés restent explicitement ceux de la recette18. Aucune promesse d’absence de défaut universelle n’est déduite des tests.

## Revue de Marius et nouvelle correction

Les preuves précédentes sont historiques : elles ne certifient pas la révision après revue. Marius a relu le diff sans réexécuter les tests. Rayan a choisi de sortir les nouvelles couches F03 de PR40.

| Point de revue | Correction actuelle | Vérification / suite |
|---|---|---|
| 1 Contrôleurs sous -O | Tous les assert de integrite.py et preparer_livraison.py remplacés par ValueError avec les mêmes messages | Ancien contrôleur exécuté sous -O : commit périmé et contenu altéré acceptés. Nouveau : refus explicite ; tests normal/optimisé |
| 2 Polygones | Deux cas indépendants dans geometries.test.ts : anneau non fermé et anneau fermé à trois positions | Dix tests : neuf contre-exemples et conservation des lignes valides. Les huit anciens tests comprenaient un cas valide, pas huit contre-exemples ; le mail était imprécis |
| 3 Date de contexte | Lecture du registre des téléchargements, date UTC de fin d’acquisition des pages ; absence/ambiguïté refusée | Code et deux tests isolés avec la contribution F03 ; aucune date inventée |
| 4 Sobriété | Contexte retiré intégralement de PR40 | Ancien JSON servi : 4833675octets ; archive595747octets. Le chargeur le lisait au démarrage. Nouveau corpus43fichiers/45622695octets, sans contexte.json |
| 5 Périmètre | Rayan choisit une PR distincte ; contrat, sources, archive et interface F03 sortis de PR40 | Branche codex/contexte-f03-separe depuis main9b696db ; proposition à revoir, pas une fonctionnalité intégrée |
| 6 Autre machine | Workflow Linux ajouté : mêmes versions Node/npm, Python3.9 et dépendances verrouillées ; tests applicatifs/réels/navigateur/Python | Résultat d’exécution à constater. Aucun succès Linux annoncé avant résultat ; fusion suspendue |

La traçabilité courante est corrigée : sept des19copies du socle alimentent PR40, douze restent hors périmètre ; ADMIN EXPRESS reçu séparément. Le CSV ne présente plus routes/hydro comme effectivement affichées par cette version. Les données scientifiques et paramètres restent préservés.

Contrôles de cette reprise exécutés sur macOS : npm ci/build OK ; npm test211réussis+1ignoré, HAIES_PAQUET_REEL=$PWD/data npm test212réussis ; npm run test:smoke111réussis+5ignorés existants (y compris absence de chargement contexte). Python : livraison3tests en mode normal puis3en mode -O ; historique1/C1 6/L2 22/priorité5/sensibilité6/secteurs3/mailles2/téléchargement1 réussis. L’assembleur lancé sous -O sur arbre modifié refuse avant création de sortie. Vérification préparation112documents et git diff --check OK après installation (un premier lancement concurrent avec npm ci a rencontré un fichier node_modules supprimé ; relance après installation réussie). Ces résultats ne remplacent pas le contrôle Linux en attente.
