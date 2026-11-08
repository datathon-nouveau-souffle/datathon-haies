# MVP : H11 sud Pays d’Auge, état de référence 2016

**Point d’entrée pour le modèle et la carte.** Périmètre de travail retenu à la demande de Yann le 8 novembre 2026, cohérent avec le démarrage H11 2016 confirmé par Rayan. Les choix de méthode du réseau restent à valider dans les lots concernés.

## Territoire exact

- **Site Natura 2000 FR2502014 — « Bocages et vergers du sud Pays d’Auge »**, dans l’Orne (61).
- **Emprise : le polygone officiel du site, 215,11 km²**, partiellement dans 29 communes actuelles. Le rectangle englobant de 32,09 × 18,35 km sert à situer le site ; il ne définit pas sa surface.
- **Contour à utiliser : [CANDIDAT_H11_2154.geojson](02_donnees/collecte_regionale/CANDIDAT_H11_2154.geojson)**. Malgré son nom historique « CANDIDAT », ce fichier contient le polygone officiel retenu pour ce MVP, sélectionné par SITECODE=FR2502014.
- **Année du réseau : 2016.** La date de téléchargement n’est pas le millésime observé.

![Périmètre MVP dans l’Orne](02_donnees/collecte_regionale/CARTE_PERIMETRES.png)

## Télécharger seulement les sources de départ

**[Kit MVP H11 2016 — 1,12 Mo](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/download/donnees-regionales-2026-11-08/MVP_H11_2016_minimal_sources_20261108.zip)** : deux couches sources, leurs fichiers associés, le contour officiel et la provenance. Extraire dans un dossier neuf ; garder les `.shp`, `.shx`, `.dbf`, `.prj`, `.cpg` et métadonnées ensemble.

| Usage | Source du kit |
|---|---|
| Réseau de haies 2016 | `drealnorm_haies_n2000_fr2502014_2016_l_061.shp` |
| Boisements 2016 | `drealnorm_zboisees_n2000_fr2502014_2016_s_061.shp` |
| Limite du territoire | `CANDIDAT_H11_2154.geojson` |

Les chemins complets, tailles et SHA-256 sont dans [SELECTION_MVP.json](02_donnees/collecte_regionale/SELECTION_MVP.json). Les 15 fichiers sources du kit sont identiques au socle de Rayan ; aucune géométrie n’a été modifiée. Les GeoPackages préparés et les exports du site sont des produits distincts à produire ou reprendre dans les lots de calcul.

## Pour le modèle — Rayan / coordination avec Axel

- Calculer longueurs, surfaces et raccords en **EPSG:2154 (Lambert-93, mètres)**.
- Partir des **deux couches H11 2016**. Conserver `Nature` : `haie`, `CR`, `ZB` et `zb` ne sont pas interchangeables. Documenter leur traitement avant agrégation.
- Conserver le contexte historique disponible et tester les effets de bord ; le polygone de présentation n’impose pas de couper aveuglément les connexions.
- Documenter la tolérance de raccord, vérifier les trois cas du réseau et choisir l’indicateur avant les scénarios. Une tolérance technique n’est pas une distance de dispersion.
- Respecter les identifiants et formats du [contrat proposé dans la PR #14](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/14). Aucune modification du pipeline d’un autre lot n’est apportée par cette livraison de données.

## Pour la carte — Marius

- Afficher **ce site et le millésime 2016**. Le MOS Orne 2015–2016 du socle est un contexte facultatif, qui ne bloque pas la première carte.
- Les GeoJSON destinés au navigateur doivent être exportés en **EPSG:4326, longitude/latitude**, par les producteurs des exports L2–L4. Le contour fourni ici est en EPSG:2154 : ne pas le traiter directement comme des coordonnées longitude/latitude.
- Lire les exports prévus (`troncons.geojson`, `boisements.geojson`, `scenarios.json`, `metadata.json`) ; garder les fixtures fictives séparées des données réelles. Un résultat non calculé reste `null`.
- Présenter des **connexions potentielles et des scénarios structurels** ; la validation d’un effet réel sur les espèces n’est pas fournie par ces données.

## Collecte et contexte

**Les téléchargements régionaux sont suspendus.** Les 24 archives reçues restent une réserve ; aucun nouveau téléchargement n’est nécessaire pour ce démarrage. Le bâti régional est incomplet, mais le socle de Rayan contient déjà un extrait de bâti sur le pilote. Les données IGN plus récentes peuvent servir de contexte daté ; elles ne deviennent pas silencieusement un état 2016.

[Comparaison justifiant le choix et limites](02_donnees/collecte_regionale/ANALYSE_PERIMETRES_MVP.md) · [MVP réduit](02_donnees/collecte_regionale/MVP_REDUIT.md) · [État de la pause](02_donnees/collecte_regionale/PAUSE_COLLECTE.json)
