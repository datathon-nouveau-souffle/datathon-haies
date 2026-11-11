# Sensibilité du score composite sur le pilote 2016

La référence de l’étape 7 compte 15 520 haies. Les 16 variantes les classent toutes. Cette expérience mesure l’effet des hypothèses sur la priorisation. Elle ne mesure pas le déplacement des espèces ni la qualité écologique des haies.

| Variante | Haies communes au top 20 | Déplacement médian en rangs | Changements de classe, min-max recalculé |
|---|---:|---:|---:|
| Poids du critère structurel 40 % | 19 | 28 | 9 391 |
| Poids du critère structurel 60 % | 20 | 31 | 7 734 |
| Voisinage supprimé (score individuel) | 14 | 145 | 456 |
| Voisinage à 10 % | 17 | 62 | 197 |
| Voisinage à 30 % | 18 | 65 | 215 |
| Distance directe entre milieux des lignes | 20 | 8 | 37 |
| Rayon de 50 m | 17 | 616 | 1 816 |
| Rayon de 200 m | 16 | 1 022 | 2 230 |
| Raccords D03 à 1 m, structure seule | 12 | 11 | 1 020 |
| Raccords D03 à 2 m, structure seule | 12 | 17 | 1 025 |
| Raccords D03 à 5 m, structure seule | 10 | 16 | 1 498 |
| Raccords D03 à 10 m, structure seule | 4 | 58 | 1 083 |
| Raccords à 2 m, structure et voisinage | 12 | 16 | 1 023 |
| Raccords à 5 m, structure et voisinage | 10 | 16 | 1 500 |
| Combinée : 50 m, structure 60 %, voisinage 10 %, raccords 2 m | 12 | 661 | 11 741 |
| Combinée : 200 m, structure 40 %, voisinage 30 %, raccords 5 m | 8 | 1 059 | 8 541 |

Les rangs sont calculés sur le score avant mise à l’échelle, avec départage des égalités par identifiant complet. Les classes sont celles de l’application, par sixièmes. Le [rapport JSON](resultats/sensibilite_composite.json) fournit aussi le top 50, le 90e percentile des écarts, les bornes et la comparaison des classes avec les bornes figées de la référence. Les scores hors de ces bornes sont signalés, et leur classe affichée est bornée. Le min-max modifie les classes sans modifier l’ordre. Par exemple, à 5 m en structure seule, 1 498 classes changent avec un min-max recalculé, contre 272 à bornes fixes, avec cinq scores hors de l’échelle fixe.

Les raccords bouleversent surtout la tête du classement. À 10 m, la haie 6271 passe du rang 2 au rang 8 363. Son retrait sépare 280 paires dans D01 et zéro dans D03 à 10 m, ce qui indique que les raccords simulés préservent alors les liaisons entre boisements même sans cette haie. Dans les variantes « structure seule », les valeurs de connectivité viennent de D03 et les voisins directs restent ceux de la référence. Les variantes conjointes ajoutent aussi les liens haie-haie à distance strictement positive et au plus égale au seuil, soit 154 paires à 2 m et 193 à 5 m. Les liens haie-bois participent à D03. Ils ne sont pas des voisines dans la moyenne paysagère.

Le rayon change davantage l’ordre général. Parmi les 3 021 haies à 200 m ou moins de la limite du site Natura 2000, le déplacement médian est de 672 rangs à 50 m, contre 603 pour les autres. À 200 m, les médianes sont de 1 025 et 1 020. Cette comparaison descriptive utilise la limite administrative du site et ne démontre pas un effet de bord causal. Les bandes paysagères de 100 m se recouvrent : l’intersection représente une médiane de 47,9 % de l’union sur les 19 673 paires voisines distinctes. Les contributions paysagères des voisines ne sont donc pas des observations indépendantes. Remplacer la demi-somme des longueurs par la distance à vol d’oiseau entre les milieux géométriques des lignes, bornée à 1 m, modifie peu le classement.

**Recommandation.** Conserver la référence comme scénario documenté. Pour arbitrer une intervention, confronter les premières haies aux variantes de rayon et de raccord et vérifier le terrain. La stabilité observée avec une autre formule de distance ne suffit pas à choisir un rayon, un seuil de raccord ou des poids écologiquement valides.

## Reproduction

Depuis la racine du dépôt, utiliser l’environnement du socle. Choisir un dossier de sortie dédié.

```sh
sortie=$(mktemp -d)
for r in 50 200; do
  ../.venv-socle/bin/python 05_analyse_criteres/scripts/calculer_indice.py \
    --socle ../02_donnees/preparees --application 05_application \
    --rayon "$r" --sortie "$sortie/r$r.json.gz"
done
../.venv-socle/bin/python -B 05_analyse_criteres/scripts/sensibilite_composite.py \
  --reference 05_application/data/indices-contexte.json.gz \
  --rayon50 "$sortie/r50.json.gz" --rayon200 "$sortie/r200.json.gz" \
  --d03 05_application/data/sensibilite.json \
  --geometries ../02_donnees/preparees/H11_haies_2016.gpkg \
  --site ../02_donnees/preparees/site_FR2502014.gpkg \
  --sortie "$sortie/rapport.json"
```

Le script contrôle l’égalité exacte avec les scores livrés et l’identité du critère structurel D03 à 0 m. Les tests existants C1 couvrent la liaison unique, le chemin alternatif et le cas isolé. Les tests du générateur couvrent la normalisation et les valeurs absentes.
