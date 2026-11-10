# Projet Haies — Fiche de référence

> **Statut de lecture — 10 novembre 2026.** Cadrage initial daté des 7–8 novembre 2026, conservé intégralement. Les questions ouvertes ci-dessous décrivent ce moment ; état actuel et décisions ultérieures dans [REPRISE](GUIDE_PROJET.md#etat) et D01–D03. Ne pas interpréter les anciennes mentions « aucun graphe » comme l’état du MVP publié.

À jour au 08/11/2026 (intégration du socle de données de Rayan). **C'est le document de base du projet.** Le sujet est arrêté par l'équipe ; les documents de recherche de sujet (audits de problématiques, observatoire « Bocage et prairies 2030 », friches…) ne sont pas dans ce dépôt (archivés en local chez Marius).
Tags : **Fait** = lu dans une source ou un document de l'équipe ; **Inférence** = analyse ; **Reco** = conseil ; **Non vérifié** = pas encore contrôlé.

## 1. Problématique (choisie par l'équipe)

> **Quelles haies ont le plus d'impact sur la biodiversité normande, et où les préserver ou les restaurer en priorité ?**

- **Source** : Google Doc « Datathon » (propriétaire Rayan), lu le 07/11/2026. **Fait**
- **Objectif de travail** : établir les critères qui font qu'une haie est « bien placée », c'est-à-dire qu'elle compte pour la biodiversité à cet endroit.
- **Origine** : rapprochement de la proposition « Reconnecter les habitats grâce aux haies » (collègue), de la note de position d'Astra et de la piste « Où planter la prochaine haie » (Marius). **Fait**

## 2. Les 9 critères du Google Doc

| # | Critère (Google Doc) | Ce qu'on mesure | Réserve écrite par l'équipe | Données candidates (voir `02_donnees/05_registre_haies.md`) | Statut |
|---|---|---|---|---|---|
| 1 | Connexions écologiques | Connexions potentielles perdues si on retire une haie, gagnées si on la restaure | « Potentielles » : pas de déplacement observé | Haies : H7 (BD Haie V2 2024), H5, H3 (linéaire 2016/2022) | Méthode à fixer : graphe, tolérance géométrique |
| 2 | Habitats reliés | Boisements, ensembles bocagers et autres milieux favorables connectés, avec leurs surfaces | — | BD Forêt, occupation du sol (catalogue des organisateurs) | **Non vérifié** (absent du registre) |
| 3 | Rôle stratégique dans le réseau | Liaison unique ou haie avec des chemins alternatifs | À fusionner avec le critère 1 pour ne pas compter deux fois | Calculé à partir du graphe du critère 1 | Pas de donnée en plus |
| 4 | Espèces à enjeux (sous réserve des données ODIN) | Espèces observées et leurs besoins documentés | Une absence d'observation n'est pas une absence d'espèce | ODIN (ANBDD) | **Non vérifié** : licence, noms d'observateurs |
| 5 | Diversité des milieux voisins | Interfaces entre haies, boisements, prairies, cultures, zones humides | Leur intérêt dépend des espèces étudiées | Occupation du sol (Calvados, Manche, Orne, 2015-2016 selon la proposition du collègue), RPG | **Non vérifié** pour l'occupation du sol ; RPG = Licence Ouverte (fiche lue) |
| 6 | Évolution historique | Anciennes liaisons disparues entre 1947, 2010 et 2016, et leur pertinence actuelle | — | **H11 : haies Natura 2000 « Bocages et vergers du sud Pays d'Auge », 1947 / 2010 / 2016, année d'apparition et de disparition par haie, Licence Ouverte v2.0** (fiche lue) | Seul jeu trouvé avec ces 3 dates |
| 7 | Obstacles et compatibilité des tracés | Routes, bâtiments et autres coupures | — | BD TOPO (IGN) | **Non vérifié** dans le registre |
| 8 | Enjeux liés à l'eau (sous réserve des données) | Connexions avec les cours d'eau et les zones humides | Pas d'effet déduit contre la pollution ou le ruissellement | BD TOPO hydrographie, zones humides | **Non vérifié** |
| 9 | Gain potentiel par longueur restaurée | Connexions gagnées par mètre de haie à planter | Pas un coût financier | Calculé à partir du graphe | Pas de donnée en plus |

**Inférence importante** : les dates 1947 / 2010 / 2016 correspondent exactement au jeu H11, qui ne couvre que le site Natura 2000 du sud Pays d'Auge. Si le critère historique est gardé, ce site est le candidat naturel comme **territoire pilote**. À confirmer en ouvrant le fichier.

## 3. Périmètre convenu

Accord proposé par Astra le 07/11, auquel Marius adhère. À valider par tout le groupe.

| Élément | Position |
|---|---|
| Sujet principal | Préservation et restauration des connexions du réseau de haies |
| Démonstration | Un territoire pilote, un état initial, des scénarios de retrait et de restauration |
| Première analyse | Structure physique du réseau, puis interprétation écologique si des sources le permettent |
| Méthode | Graphe explicite ; outil choisi après examen des données |
| Indicateurs | Un ou deux, compréhensibles, choisis après les premiers essais |
| Prairies et historique régional | Contexte uniquement, si c'est fiable, sans retarder le cœur du projet |
| Observatoire régional complet | Évolution ultérieure, **pas un second projet en parallèle** |

## 4. Méthode retenue (principes)

1. **Structure d'abord.** Continuité physique du réseau de haies, avec une tolérance géométrique justifiée par la précision des données et écrite dans la documentation.
2. **Interprétation écologique ensuite.** Seulement avec des paramètres sourcés (distances de déplacement, habitats). Aucune espèce choisie « pour le récit ».
3. **Protocole de test, sans chercher un effet spectaculaire.** Tester trois cas attendus : une liaison entre deux ensembles, un tronçon avec un itinéraire alternatif, un tronçon isolé. Puis vérifier que le résultat reste stable quand les paramètres varient raisonnablement. Un effet faible peut être correct : il doit être explicable. On ne règle pas les seuils jusqu'à ce que l'indicateur bouge.
4. **Sobriété dès la conception.** Scénarios calculés à l'avance sur le territoire pilote, résultats légers sur un site statique. On mesure avant d'annoncer des chiffres de poids ou de performance.

## 5. Réserves à garder (pitch et documentation)

- Une connexion dessinée sur une carte ne prouve pas qu'une espèce l'utilise : on parle de **connectivité potentielle**.
- Une absence d'observation n'est pas une absence d'espèce.
- Le croisement avec l'agriculture ou le foncier ne prouve pas la cause d'une disparition.
- Les mètres de haie restaurés ne sont pas des euros : pas de curseur budgétaire sans coûts documentés.
- **Accroche régionale** : l'objectif de la stratégie régionale (« zéro perte nette de haies et de prairies en 2030 ») et les chiffres mesurés et sourcés sont utilisables. La projection « plus de haies dans la Manche vers 2050 » ne doit **pas** servir de prédiction (extrapolation linéaire, GIEC normand).
- L'appel à projets « Opération Normandie Haies 2026 » (dépôts du 9/02 au 30/06/2026) est **clos** : à citer comme un besoin confirmé, pas comme un guichet ouvert.

## 6. Ce qui est écarté pour la première version

Observatoire à trois modules, « communes qui résistent », friches, suivi autonome des prairies, curseur en euros, littoral, trame noire, angles morts d'observation.

## 7. Décisions ouvertes (dans l'ordre)

1. **Territoire pilote** : candidat naturel = site Natura 2000 du sud Pays d'Auge (H11), **non confirmé par l'équipe**. Les 6 shapefiles H11 ont été ouverts le 07/11 (voir `03_methode_et_veille/H11_controle_resultats.md`) : emprise ≈ 32 × 18 km, ≈ 12 Mo, 0 géométrie invalide, Licence Ouverte 2.0 lue dans les métadonnées. **Fait** (mesuré par Claude sur les fichiers reçus de Rayan ; les fichiers restent chez Rayan, non versionnés). Topologie, comparabilité 1947/2010/2016 et aucun graphe encore calculé : **Non vérifié**.
2. **Données réellement utilisables sur ce pilote** : haies, habitats, obstacles, eau (couverture, millésime, licence). **Avancée du 08/11 (Fait d'après Rayan, non revérifié par Claude)** : 19 couches préparées sur le pilote + ≈ 2 km (voir `GUIDE_SOCLE.md`, `02_donnees/06_registre_socle_recu.md`, `04_controles/RESULTATS_CONTROLES.md`). MOS Orne : 100 % du pilote couvert ; grain bocager : 100 % ; zones humides inventoriées : 7,82 % de la surface ; habitats Natura 2000 détaillés : 0,00455 % seulement (inutilisables comme inventaire du pilote). Haies IGN : hauteur, largeur, dates d’apparition et de confirmation entièrement vides ; dates de création/modification en base présentes. ODIN : authentification requise, aucun export. **À décider en équipe** : le socle couvre le pilote seulement, alors que la décision du 07/11 était de récupérer toute la Normandie puis de trier.
3. **Tolérance géométrique**, puis profil écologique sourcé.
4. **Un ou deux indicateurs.**
5. **Garder ou non l'historique**, après contrôle de comparabilité (1947 / 2010 / 2016).

## 8. Calendrier

- **Faits (journal)** : remise des livrables jeudi 12/11 à 12h (date retenue, à confirmer) ; le 11/11 est férié ; jury lundi 23/11 à Rouen.
- **Reco** :
  - lundi soir : pilote choisi et données téléchargées et contrôlées ;
  - mercredi : graphe construit et protocole de test passé ;
  - jeudi matin : livrables (code, données, documentation).

## 9. Documents du projet

| Document | Rôle |
|---|---|
| `00_PROJET_HAIES_reference.md` | Ce document : la base commune |
| `DATATHON_2026_journal_decisions.md` | Journal daté des décisions |
| `01_reglement_et_cadrage/` | Règlement, slides de lancement, descriptif, catalogue officiel des données, audit des règles |
| `GUIDE_SOCLE.md` | Mode d'emploi du socle de données du pilote (Rayan) : quel fichier pour quel besoin, reconstitution |
| `02_donnees/05_registre_haies.md` | Registre des sources haies candidates (licences, liens) |
| `02_donnees/06_registre_socle_recu.md`, `registre_telechargements.json`, `DICTIONNAIRE.md`, `CHAMPS_UTILISATION.md` | Jeux reçus et contrôlés, manifestes (URL, dates, SHA-256), champs et précautions de calcul |
| `03_scripts/`, `04_controles/` | Chaîne de téléchargement / préparation / contrôle du socle et ses résultats |
| `02_donnees/DATATHON_2026_LISTE_DONNEES_A_TELECHARGER.md` | Liste de tous les jeux (D01–D49), liens et ordre conseillé |
| `02_donnees/03_catalogue_donnees.xlsx`, `chercher.py`, `telecharger.py`, `profil_donnees.py`, `sources.csv` | Recherche et téléchargement de nouveaux jeux hors socle, profilage |
| `03_methode_et_veille/DATATHON_2026_criteres_haie_bien_placee.md`, `sensibilite.py` | Critères d'une haie « bien placée » et test de sensibilité (réseau synthétique) |
| `03_methode_et_veille/H11_controle_resultats.md`, `analyse_h11.py` | Contrôle des vrais fichiers H11 (pilote candidat) |
| `03_methode_et_veille/DATATHON_2026_enjeux_biodiversite_normandie.md` | Contexte et chiffres pour l'accroche (à revérifier) |
| `03_methode_et_veille/02_outils_et_types_de_mvp.md`, `DATATHON_2026_tuto_telechargement_donnees.md` | Outils, types de MVP, téléchargement |
| Google Doc « Datathon » (Rayan) | Problématique et critères, version vivante de l'équipe |
