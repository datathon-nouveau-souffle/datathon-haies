# Datathon Normandie 2026 — Outils, capacités de Claude, types de MVP

Établi le 12/10/2026. Complète `01_contexte_regles_audit.md` et `03_catalogue_donnees.xlsx`.
Tags : **(Testé)** = vérifié pendant la session ; **(Reco)** = recommandation, pas une règle officielle ; **(Non testé)** = connu mais non vérifié ici.

---

## 1. Ce que permet DataNormandie (testé)

Détail complet (URL, ce qui a été testé, pièges) : feuille « Plateformes & API » de `03_catalogue_donnees.xlsx`. En bref :
- Portail avec **2 691 jeux**, en grande majorité des PDF : filtrer. Licence et producteur uniquement sur la fiche du jeu.
- **API catalogue** (JSON) et **GeoServer WFS/WMS** (105 couches : haies 2016/2022, OSCOM, MOS, CORINE, consommation foncière, MNT) : accès direct par code ou QGIS.
- Autres API ouvertes testées : data.gouv.fr, GBIF (7,2 millions d'occurrences pour la Normandie).
- Pages « Outils » et « Aide » du portail non lues : à explorer par vous.

## 2. Chaîne d'outils conseillée (Reco)

| Besoin | Outil | Remarque |
|---|---|---|
| Explorer vite | **QGIS** | Ouvre directement un WFS, un GeoPackage, un shapefile. Pour comprendre les données avant de coder. |
| Récupérer | Python `requests`, **OWSLib**, `geopandas.read_file(<url WFS>)`, `pygbif` | Scripts de téléchargement reproductibles (exigence : fournir les données utilisées). |
| Traiter | **pandas**, **GeoPandas** (+ pyogrio), Shapely, **DuckDB** (+ extension spatiale) pour les gros fichiers, rasterio pour les rasters | scikit-learn et NetworkX si analyse statistique ou de connectivité. |
| Formats légers | **GeoParquet**, FlatGeobuf, **PMTiles** | Réduisent le poids transféré : argument de sobriété. |
| Cartographie web | **MapLibre GL JS** ou Leaflet ; deck.gl pour beaucoup de points | |
| Graphiques | Observable Plot, Vega-Lite, Plotly | |
| Application | **Site statique** avec données pré-calculées (GitHub Pages, Cloudflare Pages, Netlify), ou Streamlit/Shiny si un calcul serveur est vraiment nécessaire | Le statique est le plus sobre et le plus fiable en démo. |
| Reproductibilité | Dépôt Git commun, `make data` ou script unique, environnement figé (uv/conda), README | |
| Mesurer la sobriété | EcoIndex, Lighthouse, CodeCarbon / Green Algorithms | Pour chiffrer poids de page, requêtes, temps de calcul. |

Ce qui est installable dans mon environnement : pandas, scikit-learn, NetworkX, openpyxl sont déjà présents ; GeoPandas, Shapely, pyogrio s'installent par pip (testé en simulation). Le reste de la liste est un choix courant que je n'ai pas testé ici.

## 3. Ce que Claude peut et ne peut pas faire dans ce Datathon

**Accès aux données (important)**
- Je **lis** des pages et des API par un outil de lecture web : catalogue DataNormandie, GetCapabilities du GeoServer, data.gouv.fr, GBIF (tous testés). Cette lecture est **résumée** par un outil intermédiaire : un identifiant ou un titre peut contenir une erreur. Il faut confirmer en ouvrant la fiche.
- Je **ne peux pas télécharger de fichiers** : mon shell n'a pas d'accès à ces sites (testé), et celui de ton Mac non plus depuis cette session. Je ne vois donc pas encore le contenu des fichiers (champs, qualité, volumes).
- Chemin à suivre : vous téléchargez (ou lancez un script que j'écris) et vous déposez les fichiers dans le dossier Datathon. Je peux alors les ouvrir, les contrôler, les analyser, produire cartes, indicateurs et prototypes. Les fichiers très lourds se traitent chez vous, avec du code que j'écris.

**Ce que je peux faire concrètement**
- Lecture des fiches, **vérification des licences et des risques RGPD** jeu par jeu, registre des sources.
- **Pipelines** de téléchargement et de nettoyage, jointures spatiales, calcul d'indicateurs, tests de robustesse.
- **Prototype** de carte et de tableau de bord, jusqu'au site statique ; publication d'une page de démonstration privée via un lien.
- **Documentation** (README, fiche projet en 7 rubriques), mesure et rédaction de la partie sobriété.
- **Relecture critique** : faisabilité en 4,5 semaines, cohérence avec les 6 critères, simulation de jury, questions-réponses difficiles, chronométrage du pitch.

**Ce que je ne ferai pas, pour protéger l'originalité (comme vous le demandez)**
- Je ne propose pas d'idée de projet. Je peux poser des questions, jouer l'avocat du diable, **chercher l'antériorité** (existe-t-il déjà quelque chose de proche, ici ou ailleurs ?) et noter vos pistes sur les critères du jury.

**Limites à connaître**
- Les licences « à vérifier » du catalogue sont à lire avant usage. Je n'ai pas ouvert les fichiers.
- Une page publiée par moi est hébergée chez Claude, avec un lien : correct pour un prototype interne, pas pour le livrable final. Demander aux organisateurs ce qui est attendu pour la démo (question 6 de l'audit). Limite de 16 Mo par page.
- Je n'ai accès à votre ordinateur que si cette session reste liée au dossier Datathon.

## 4. Antériorité à connaître avant de choisir un angle

Ces travaux existent déjà dans les données officielles (autres références dans le xlsx). Un projet proche doit se situer par rapport à eux.
- **« Secteurs potentiels pour restaurer la biodiversité »** (DREAL, mai 2024) : 32 sites (5 à 8 par département), échelle régionale 1/25 000, sélection par critères de représentativité, résilience et répartition. Directement sur la problématique « où agir en priorité ? ».
- **COP « Mieux préserver et valoriser nos écosystèmes »** : indicateurs départementaux de planification écologique.
- **SRCE / Trame verte et bleue** : réservoirs, corridors, matrices (deux schémas d'ex-régions).
- **Observatoire des friches (EPFN)** et **Cartographie de la consommation foncière**.
- **Indicateurs existants** de l'Observatoire du patrimoine naturel littoral (limicoles) et des ZPS (oiseaux).
- **PRIORENO** et autres projets des éditions précédentes : voir `01_contexte_regles_audit.md` A9.

## 5. Types de MVP à envisager (archétypes, sans choisir un sujet)

| Archétype | Ce que le jury y voit | Effort sur 4,5 semaines | Risque principal |
|---|---|---|---|
| **Outil d'aide à la décision territorial** : priorisation explicable + carte, pour un utilisateur nommé | Proche des attentes (« aide à la décision et pilotage par la donnée », PRIORENO) | Moyen | Recouvre les travaux existants (section 4) ; il faut un apport net |
| **Indicateur composite nouveau + tableau de bord de suivi** | Répond à « imaginer des indicateurs spécifiques » (slide 9) et à l'originalité des méthodes | Moyen | Indicateur mal défini ou non justifié |
| **Détection de changement entre millésimes** (avant/après sur les 5 départements) | Originalité par la dimension temporelle ; données déjà disponibles (haies 2016/2022, OSCOM 2016-2024) | Faible à moyen | Méthodes différentes entre dates : à vérifier |
| **Explorateur citoyen / récit** pour « tous les normands » | Accessibilité, bénéficiaires larges | Faible | Moins fort sur l'aide à la décision |
| **Pipeline reproductible + API ouverte** (produit de données) | Faisabilité, sobriété, « libre de droit », réutilisation par la Région | Moyen | Moins de « effet démo » : à compenser à l'oral |
| **Simulateur de scénarios** (« et si… ») | Innovation visible | Élevé | Hypothèses fragiles, difficile à défendre en 5 minutes |

Ces archétypes se combinent (par exemple un indicateur nouveau montré dans une carte statique). Aucun n'est conseillé en soi.

## 6. Ce qui, dans un MVP, est réellement noté (Reco)

1. **Un utilisateur nommé, une décision, un chiffre ou un visuel** qui la change.
2. **Une méthode transparente** : critères, pondérations, limites. Les « critères objectivés de priorisation » sont écrits dans l'énoncé.
3. **Un croisement environnement × activité humaine** (enjeu 1 de la slide 8), pas seulement des données de biodiversité.
4. **Une démo qui marche en moins de 90 secondes**, avec une vidéo de secours.
5. **La sobriété chiffrée** : poids de page, requêtes, temps de calcul, choix de format. Le critère est noté.
6. **La réponse à « besoins pour changer d'échelle ? »** (slide 13) : données manquantes, partenaires, maintenance.
7. **La couverture honnête des 5 départements**, avec les limites dites à voix haute.
8. **Un projet que toute l'équipe sait défendre** : les 5 minutes de questions engagent les 4.
