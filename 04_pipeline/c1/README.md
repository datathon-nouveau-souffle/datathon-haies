# C1 — production réelle H11 (9 novembre 2026)

Production du socle reçu, sans reprendre ni fusionner les anciennes PR #2/#3/#5. Référence L2 et priorités D01 préservées ; aucune donnée brute modifiée, aucun calcul de graphe côté navigateur. Ce diagnostic concerne le cliché 2016, pas le terrain actuel.

## Reproduire

Depuis la racine, avec l’environnement du socle (`requirements.txt` : Python 3.9, GeoPandas 1.0.1, NetworkX 3.2.1 ; Shapely 2.0.7 observé) :

```sh
python3 -m unittest discover -s 04_pipeline/c1 -p 'test_*.py' -v
python3 04_pipeline/c1/produire.py --socle /chemin/vers/02_donnees/preparees --sortie /chemin/vers/une-sortie-neuve
python3 04_pipeline/c1/livrer.py --source /chemin/vers/une-sortie-neuve --cible 05_application/data
npm --prefix 05_application run build
```

`--sortie` doit être neuve. Les calculs exigent les GeoPackages préparés `H11_haies_1947/2010/2016.gpkg`, la segmentation L2 et son manifeste, le réseau minimal L2, les priorités D01 et les métadonnées du paquet. Reconstitution du socle : GUIDE_SOCLE. Licence Ouverte 2.0 relue dans les XML H11 locaux ; date de réception 7 novembre conservée, pas de téléchargement nouveau.

Commandes réellement exécutées ici : `/Users/rayanramdani/Documents/ChatGPT/datathon/.venv-socle/bin/python 04_pipeline/c1/produire.py --socle /Users/rayanramdani/Documents/ChatGPT/datathon/02_donnees/preparees --sortie /Users/rayanramdani/Documents/ChatGPT/datathon/tmp/c1-production-05` puis même commande avec sortie `c1-production-06`. Les trois JSON et l’audit CSV sont identiques à l’octet ; seuls les temps d’exécution du contrôle varient. `livrer.py` produit les archives gzip avec date interne nulle et nom interne vide. Empreintes des entrées, code et environnement : `reference/controle.json` ; empreintes des archives : registre des téléchargements.

## Raccord D03

Règle `D03-proximite-parents-v1`, proposée à Rayan puis retenue dans son mandat C1. La référence exacte L2 est conservée à 0 m, y compris les contacts bois–bois existants. Pour T = 1, 2, 5 et 10 m, chaque paire haie–haie ou haie–bois à distance minimale strictement positive et ≤ T ajoute un lien virtuel. Toutes les paires admissibles, pas uniquement la plus proche ; les haies parallèles sont concernées. Pas de nouveau lien bois–bois. CR/ZB ne sont pas des haies du graphe.

Chaque lien dépend de ses parents haies ; retirer un parent supprime aussi les liens virtuels qu’il supporte. Chaque parent est vérifié connexe par ses propres segments : utiliser son nœud représentatif pour les liens virtuels est une contraction équivalente pour la connexité, pas pour les distances de parcours. Aucun déplacement de géométrie ni distance de dispersion biologique. Les pourcentages utilisent le dénominateur propre à chaque variante, explicitement livré.

| T (m) | Paires reliées | Haies à effet positif | Liens virtuels | Groupe de tête | Jaccard / 0 m | Spearman / 0 m |
|---|---:|---:|---:|---:|---:|---:|
| 0 | 2 719 | 397 | 0 | 56 | 1 | 1 |
| 1 | 3 799 | 381 | 429 | 50 | 0,492958 | 0,378783 |
| 2 | 3 821 | 371 | 479 | 50 | 0,492958 | 0,294889 |
| 5 | 4 341 | 382 | 636 | 50 | 0,358974 | 0,115179 |
| 10 (à part) | 6 149 | 439 | 1 095 | 76 | 0,222222 | −0,138175 |

Conclusion selon les seuils D03 fixés avant calcul : **classement sensible aux raccords**. Ni les résultats ni la précision des sources ne justifient un qualificatif de robustesse biologique. Les 15 520 résultats à 0 m égalent exactement D01 ; 17 retraits par variante (85 au total) sont comparés à un recalcul sur copie complète. Six tests de méthode incluent 40 comparaisons sur graphes synthétiques et le retrait de liens dépendant de deux parents.

## Couverture historique D02

Chaque objet `Nature=haie` de 1947/2010 est comparé à l’union des tampons de 10 m des haies 2016. Fraction de sa longueur couverte, sans double comptage. Candidat si strictement < 0,50 ; sinon maintenu. Pas d’appariement individuel ni fusion entre sources/années. La sensibilité descriptive des nombres bruts sous 0,40/0,50/0,70 est livrée dans le contrôle, sans sélectionner le seuil a posteriori. T et seuil restent des conventions exploratoires, pas une précision démontrée.

Prudence D02 : 165 cas indéterminés, dont 158 compatibles avec une transformation en CR/ZB/boisement (couverture majoritaire en ajoutant ces catégories), cinq tracés non simples et deux objets à date de disparition brute 2000. Une classification changeant entre tampons de 32 et 64 segments par quart de cercle près du seuil serait aussi indéterminée (aucun observé). Pas de « disparition » déduite d’un changement de catégorie. Valeurs brutes de dates conservées, absence = null.

| Année | Objets haie examinés | Candidats | Indéterminés | Maintenus |
|---|---:|---:|---:|---:|
| 1947 | 18 780 | 5 610 | 140 | 13 030 |
| 2010 | 16 134 | 614 | 25 | 15 495 |

Le fichier d’audit CSV régénérable décrit les 34 914 objets ; le paquet navigateur omet la géométrie des 28 525 maintenus tout en gardant leur bilan. Les 6 389 autres tracés sont simplifiés à 1 m et arrondis à six décimales en EPSG:4326 pour affichage seulement. Couverture, longueur et gains sont calculés avant simplification sur les géométries métriques originales. Un même lieu peut figurer dans deux années : ces effectifs ne sont pas des nombres de chantiers distincts.

## Restaurations isolées

Pour chaque candidat, ajout de l’objet historique entier au réseau exact L2, contacts géométriques exacts avec les haies et les bois, sans regroupement. Le gain est la différence du nombre de paires de bois reliées entre avant et après. La formule par composantes est vérifiée par 51 recalculs sur copie du graphe, dont **tous les 13 scénarios à gain positif**. Les 6 211 gains nuls restent consultables en F12 ; un gain nul n’est pas une absence d’intérêt écologique.

L’extension versionnée `restaurations` 1.0 distribue les 13 gains positifs (12 objets de 1947, un de 2010), de 1 à 27 paires, référence 2 719. Le cœur `scenarios.json` v0.2 reste vide ; `metadata.indicateur` et `dpc` restent null. Le lecteur fabrique une vue unifiée uniquement après validation des références candidates, gains, longueurs, paramètres et métrique `paires_bois_reliees_v1`. Une géométrie historique n’est jamais ajoutée au catalogue des haies observées en 2016. Les scénarios sont indépendants : ne pas sommer les gains.

Archives : sensibilite 231 777 octets, candidats 285 347, restaurations 818 ; **517 942 octets** au total. Extraction automatique au build dans `data/` ignoré par Git puis `public/data/`. Les originaux lourds restent hors Git. Exports et copie hors connexion incluent les résultats réels et leur provenance.

## Limites et suite

Aucune visite de terrain, disponibilité foncière, faisabilité, coût, franchissement de routes/bâtiments ou bénéfice pour une espèce évalué. Les paramètres de dispersion/poids des bois ne sont pas décidés ni testés ici. Les libellés historiques des composantes du cœur L2 sont préservés ; ils n’interviennent pas dans le calcul C1. La recette finale étape 18 reste à effectuer ; C1 n’est pas une déclaration de validation scientifique par toute l’équipe.
