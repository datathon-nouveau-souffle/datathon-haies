# Résultats du pipeline sur le pilote H11 (08/11/2026)

Base de travail produite par `04_pipeline/` à partir du socle de Rayan (Release `socle-brut-2026-11-07`, SHA-256 vérifié). C'est **une première version à reprendre par Rayan**, qui est responsable du réseau. Ce n'est pas un résultat validé. Tags : **Fait** (mesuré sur les fichiers), **Inférence**, **Non vérifié**.

Commande :
```bash
python 03_scripts/preparer_socle.py && python 03_scripts/harmoniser.py      # GeoPackages du socle
python 04_pipeline/pipeline.py --brut 02_donnees/brut/H11 --socle 02_donnees/preparees \
       --sortie 04_pipeline/sorties/H11_base
```
Durée mesurée : 55 s. Carte produite : 1,8 Mo (index.html + donnees.js). Sorties complètes (GeoJSON, CSV) non versionnées, régénérables.

## Chiffres clés

| # | Chiffre | Statut | Limite |
|---|---|---|---|
| 1 | Linéaire de haies (Nature = haie) : **2 016 km en 1947, 1 767 km en 2010, 1 698 km en 2016**, soit **−318 km (−15,8 %)** | Fait | Zone d'étude de la DREAL, pas toute la Normandie. 1947 = photos en noir et blanc : la comparabilité des dates n'est pas prouvée. |
| 2 | **630 km de haies de 1947 ont disparu** (574 km constatés en 2010) ; 313 km sont apparus en 2010 ou 2016 | Fait (champ `annee_disp`/`annee_appa`) | Une « apparition » peut être une plantation, une repousse ou un écart de photo-interprétation. |
| 3 | Seules **932 haies sur 15 520 (6 %)** portent une connexion entre zones boisées. **93 haies (9,2 km) sont robustes** : elles restent en tête sous les 3 pondérations testées. | Fait (calcul) | Connectivité potentielle avec une dispersion de 500 m (non sourcée), habitats = bois seuls. |
| 4 | **26 de ces 93 haies clés sont absentes de la BD TOPO haie récente** (base modifiée en 2023-2024) | Fait (appariement à 10 m) | Absence dans la base ≠ arrachage prouvé : à vérifier sur photo ou sur le terrain. |
| 5 | Sur 2 693 liaisons disparues, **134 reconnecteraient le réseau** ; **14 sont robustes (2,2 km)**, aucune ne traverse de route revêtue ni de bâtiment, 2 ont déjà une haie dans la BD TOPO récente | Fait (calcul) | Gain estimé une liaison à la fois, sans tenir compte de la propriété foncière ni de l'usage agricole précis. |

## Contrôle qualité (Fait)
- 6 couches H11 : 21 400 / 18 761 / 18 117 lignes et 341 / 603 / 610 zones boisées (1947 / 2010 / 2016), 0 géométrie invalide.
- Dates `annee_disp` cohérentes : les haies de 1947 marquées 2012 ou 2016 sont toutes présentes à l'identique en 2010 et absentes en 2016 ; celles marquées 2010 sont absentes en 2010.
- **Anomalie** : 1 objet porte `annee_disp = 2000` alors qu'il est présent en 2010. Le pipeline ne croit pas cette date et vérifie par la géométrie : l'objet est absent en 2016, il est compté comme disparu (0,1 km). 14 objets ont une date vide ; ils ne sont pas des haies (`Nature` ≠ haie). Le choix final reste à trancher en équipe (`CHAMPS_UTILISATION.md`).

## Robustesse (Fait, `robustesse.json`)
Part des 93 haies clés de base qui restent robustes quand on change un seul paramètre :

| Variante | Préserver | Restaurer (14 liaisons) |
|---|---|---|
| Raccord 10 m au lieu de 5 m | 96 % | 100 % |
| Raccord 20 m | 73 % | 79 % |
| Dispersion 1 000 m au lieu de 500 m | 88 % | 93 % |
| Dispersion 250 m | 49 %* | 57 %* |
| Croissillons (CR) comptés comme haies | 99 % | 86 % |

\* À 250 m, le top ne compte que 44 haies au lieu de 93 : 49 % est presque le maximum possible. Toutes les haies clés de base restent classées.

**Inférence** : le classement dépend surtout de la distance de dispersion, peu de la tolérance entre 5 et 10 m et du choix des croissillons. C'est la décision à sourcer en priorité.

## Contexte utilisé
Routes revêtues au sol (9 822 tronçons, BD TOPO ; ponts et tunnels exclus), bâtiments (36 955), cours d'eau (3 123, buses exclues), zones humides inventoriées (12 331), MOS 2016 niveau 3 (32 498 polygones), BD TOPO haie récente (65 121 lignes). Licence Ouverte 2.0 pour toutes (`02_donnees/metadonnees/PROVENANCE.json`).
Non utilisé : RPG 2024 (Release régionale de Yann, non intégrée dans cette version), espèces (ODIN, aucun export).

## Fichiers
`resume.json` (paramètres, contrôles, évolution, poids), `top100_preserver_haies_2016.csv`, `top100_restaurer_liaisons.csv` (lon/lat d'un point de chaque objet), `robustesse.json`.
