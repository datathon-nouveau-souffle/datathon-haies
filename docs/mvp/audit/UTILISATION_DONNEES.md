# Utilisation et choix des données après audit

9 novembre2026. Le catalogue des49 entrées est repris dans [TRACEABILITE_DONNEES.csv](TRACEABILITE_DONNEES.csv), avec liens, licence/statut documentés et consommation prouvée. Ce tableau n’atteste pas une acquisition ou une licence nouvelle pour les jeux non intégrés. Les sources H1–H16 recouvrent plusieurs de ces mêmes jeux : ne pas compter leurs alias comme des confirmations indépendantes.

## Sources reçues et transformations retenues

| Source / copie locale | Licence et temps | Champs nécessaires | Rôle effectif, code et contrôle | Décision |
|---|---|---|---|---|
| H11 haies1947/2010/2016 | DREAL, LO2 relue dans XML ; états1947/2010/2016, réception7/11 | geometry, Nature, source_uid ; annee_appa/annee_disp brutes pour historique/candidats | L2/segmentation, priorité D01, historique, mailles, candidats, restaurations et D03 : 04_pipeline/l2, priorite, historique, mailles, c1 ; leurs contrôles et tests | Calcul et affichage conservés ; aucun nouveau paramètre |
| H11 bois1947/2010 | Même source et licence | geometry, source_uid, dates brutes | Historique descriptif, surfaces et dessin, pas classement2016 | Utilisation partielle maintenue |
| H11 bois2016 | Même source et licence | geometry, id/source_uid, aire mesurée | Connexité, D01/D03 et gains, F03/F06 ; super-nœud binaire sans distance interne | Calcul et affichage maintenus |
| H11 CR/ZB | Même source | Nature, geometry | Catégories historiques et ambiguïtés D02 ; exclus du graphe classé | Pas d’assimilation à une haie du graphe |
| Périmètre FR2502014 | DREAL, LO2, millésime d’observation non fixé | SITECODE, geometry | Sélection du site, découpe statistiques/historique/grille ; provenance historique désormais incluse | Calcul de délimitation conservé ; ne découpe pas le réseau H11 |
| ADMIN EXPRESS2026 | IGN, LO2 documentée ; réception8/11 | code_insee, nom_officiel, geometry | 29 communes, recherche et statistiques : secteurs/preparer.py ; F02/F03/F06 | Calcul/affichage, limites2026 distinctes des haies2016 |
| IGN routes,20 617objets | LO2 relue sur fiche IGN BD TOPO et texte Etalab le9/11 ; extrait WFS reçu7/11, observation non datée | geometry/source_uid seulement | **Ajout pertinent F03** : repérage autour d’une liaison. contexte/preparer.py, contexte1.0, port de carte, sources et exports. Entrée SHA dans contexte/controle.json | Contexte visuel activable, désactivé au départ. Aucune coupure, trafic ou faisabilité déduits |
| IGN hydrographie,3 160objets | Même licence/réception ; observation non datée | geometry/source_uid seulement | **Ajout pertinent F03** : repérage hydrographique. Même chaîne de contexte et contrôles | Affichage uniquement ; aucun effet hydrologique ou écologique déduit |
| Fond IGN facultatif | Attribution/conditions documentées dans F21, pas de tuile embarquée | Images demandées si activées | Adaptateur uniquement, nécessiteInternet ; aucune donnée du graphe | Contexte distant explicite |

Les deux ajouts utilisent les copies déjà reçues : aucune acquisition ou base de données distante nouvelle. Projection de calcul EPSG:2154 ; les deux lignes de contexte sont simplifiées à5m, passées en2D et publiées en EPSG:4326/6décimales. Aucune longueur de contexte n’est injectée dans les métriques des haies. Archive595747octets,44 fichiers/≈50,5Mo dans le corpus complet après ajout et licence. Les valeurs D01/D03 et les13scénarios restent identiques.

Les GeoPackages du socle comprennent19 copies (dont sixH11 et un dérivé vergers duMOS), pas19sources indépendantes. Neuf alimentent maintenant la chaîne livrée : les sixH11, limite officielle, routes et hydrographie. Dix restent préparés hors du MVP ; ADMIN EXPRESS provient d’une réception séparée documentée.

## Sources reçues non intégrées : motifs et dépendances

| Copie / source | Attributs disponibles ou envisagés | Pourquoi hors périmètre actuel | Condition d’une intégration future |
|---|---|---|---|
| IGN_haie,65 121objets | geometry/cleabs ; hauteur, largeur, apparition/confirmation entièrement vides d’après le contrôle du socle | Changer de réseau/millésime modifierait D01 ; un flux vivant ne remplace pas automatiquement H11 | Protocole de comparaison intersources et nouveau réseau explicitement décidé ; dates en base ≠ terrain actuel |
| IGN_formation_vegetale,2 035 | geometry/typologie forestière | Bois H11 cohérents avec le cliché choisi ; un second référentiel ne prouve pas le premier et changerait les habitats comptés | Choix d’habitats et comparabilité/millésime étudiés |
| IGN_troncon_de_voie_ferree,91 | geometry, état/position verticale selon source | Pas nécessaire au repérage minimal retenu ; aucune faisabilité de tracé annoncée | Besoin de lecture confirmé, ou protocole d’obstacle tenant compte des ouvrages et d’une source datée |
| IGN_batiment,36 955 | geometry, attributs bâtis | Ajouter le bâti ne suffit pas à établir une disponibilité foncière ou un tracé faisable ; encombrement/poids sans objectif de lecture prioritaire | Nouvelle question de faisabilité distincte ou besoin de contexte démontré |
| MOS61,32 498 | typocc/libocc, typus/libus, millesime, geometry | Pas de score de matrice écologique décidé ; nombreuses classes à interpréter. Carte sobre de connexité, pas un inventaire d’habitats | Légende et question de lecture ciblées, puis paramètres écologiques sourcés si calcul |
| MOS61_vergers_hautes_tiges,567 | Filtre libus_n6, geometry | Dérivé duMOS, pas information d’âge/cavités/qualité ; éviter une inférence d’habitat favorable | Objectif de contexte ciblé ou étude écologique, sans inventer la qualité des vergers |
| habitats_emprise,3 187 | nat2000/eunis/corine/cahab, dates/échelles | Couverture d’environ0,0046% du pilote : ne permet pas un inventaire complet | Présentation locale de couverture et échelles, besoin explicite ; pas remplacement des bois H11 |
| humides_emprise,12 331 | geometry, catégories/dates du producteur | Inventaire partiel, aucun calcul hydrologique retenu ; ne pas assimiler absence de polygone à absence de zone humide | Question eau ciblée et qualification des inventaires, pas effet présumé d’une restauration |
| grain_emprise,977 | Classes de grain producteur, geometry | Indicateur dérivé à échelle distincte, risque de compter deux fois la structure | Définition des classes et question de comparaison, sans pondération ajoutée par défaut |
| tvb2_emprise,563 | CLASS_CORR/MILMAJ/DELIMIT, geometry | Planification à échelle distincte, pas déplacement d’espèce observé | Usage de contexte de planification explicitement retenu ; pas preuve de franchissabilité |

Ces fichiers ont été préparés/contrôlés dans le socle, mais leurs champs ne sont pas lus par le MVP final. Ne pas annoncer leur utilisation parce qu’un script de préparation les lit.

## Catalogue sans réception vérifiée ou exclu

La colonne de statut d’audit du CSV couvre D01–D49 individuellement. Les acquis éventuels du lot régional PR5 ne sont ni fusionnés ni certifiés ici. ODIN n’a produit aucun export, la licence/champs/observateurs ne sont pas vérifiés : exclu du calcul. INPN/GBIF/déplacements d’espèces, relief/LiDAR, RPG, pesticides, foncier et autres couches candidates ne sont pas des entrées du diagnostic. Les jeux de planification et les autres historiques ne remplacent pas H11 sans nouveau protocole. Les sources sans licence vérifiée restent non intégrables.

Pour les jeux non intégrés, le CSV conserve la licence et le statut tels que recensés, **sans prétendre les avoir relus en ligne ni téléchargés**. Les registres et manifestes bruts existants portent lesURL/dates/SHA des réceptions ; les contrôles de produits documentent leurs transformations. L’ajout de données n’est pas un substitut aux décisions scientifiques.

## Preuves

- Géométries/mesures des archives historiques comparées avant/après : seuls sources.json et les empreintes d’archive changent.
- Contexte : deux productions identiques à l’octet ; conservation de tous les IDs et effectifs, contrôle EPSG/validité, SHA des entrées. Contrat et liens aux sources testés, source/empreinte/fictif mal formés refusés.
- D01, candidats, restaurations et sensibilité : fichiers producteurs non modifiés ; mêmes paramètres, rangs et dénominateurs.
- Interface : activer/désactiver les deux repères conserve la sélection ; sources et millésimes lisibles. La copie hors connexion inclut aussi ces couches.
- La livraison distingue SHA/tailles des archives versionnées et des fichiers réellement servis, et refuse les builds d’un autre commit ou d’un arbre modifié.
