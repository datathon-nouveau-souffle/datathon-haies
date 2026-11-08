# Contrôle des raccordements — H11 2016

8 novembre 2026. Poursuite du lot L2 sur les données déjà livrées ; aucun besoin du bâti IGN pour ce contrôle. Les données de collecte L1, les fixtures et le code L5 ne sont pas modifiés.

## Ce qui est livré

Dans `qa_reference/` :

- `cas_a_examiner.gpkg` : 717 contrôles localisés en Lambert-93, à ouvrir dans QGIS avec le GeoPackage `export_minimal/reseau.gpkg`.
- `cas_a_examiner.geojson` : mêmes contrôles en WGS84, pour consultation éventuelle. Il s'agit d'une couche de contrôle, pas d'un fichier du contrat de l'application.
- `cas_a_examiner.csv` : identifiants des sources A/B, catégorie, distance et appartenance aux composantes exactes.
- `atlas_controles.png` : douze vues rapprochées de 70 × 70 m, sélection déterministe illustrant les catégories. Pas un contrôle visuel exhaustif des 717 cas.
- `retraces_corriges.gpkg` : trois copies où le retracé interne a été retiré, même support spatial et mêmes identifiants. **Elles ne sont pas encore intégrées à l'export de l'application.**
- `resume.json`, `verification.json`, `manifest.json` : mesures, contrôles et empreintes des fichiers.

Chaque contrôle possède `cas_id`, `source_a`, `source_b`, `ecart_m`, `type_controle`, `relie_composantes_distinctes`, `statut=a_examiner` et `decision=null`. Les références sont vérifiées contre les haies et boisements livrés dans le GeoPackage. Une relation visuellement ou géométriquement proche n'est pas une preuve de franchissabilité biologique.

## Résultats mesurés

| Contrôle | Nombre |
|---|---:|
| Croisements intérieurs entre deux haies | 61 |
| Superpositions partielles entre deux haies | 8 |
| Inclusion complète d'une ligne dans une autre | 3 |
| Objets linéaires qui se recoupent/retracent eux-mêmes | 3 |
| Paires d'objets séparés de plus de 0 et de 5 m au maximum | 642 |

Les paires proches comprennent 186 haie–haie, 450 haie–bois et 6 bois–bois. Les CR sont exclus de ce graphe de référence ; leur comparaison séparée reste dans `resultats_reference.json`. Aucun objet n'est supprimé parce qu'il figure dans cette liste.

### Très petits écarts et interruptions plus grandes

| Distance de la paire | Paires | Dont sources appartenant à des composantes exactes distinctes |
|---|---:|---:|
| >0 à 1 mm inclus | 344 | 157 |
| >1 mm à 0,5 m inclus | 46 | 18 |
| >0,5 à 2 m inclus | 91 | 28 |
| >2 à 5 m inclus | 161 | 59 |

La dernière colonne ne se somme pas comme un nombre de groupes fusionnés : plusieurs paires peuvent joindre les mêmes composantes ou former des circuits.

Le graphe exact comprend 1 374 composantes. À 1 mm, il en comprend 1 249 ; à 5 m, 1 192. Ainsi, 125 des 182 regroupements supplémentaires entre 0 et 5 m interviennent déjà à 1 mm. **Une grande part de la sensibilité observée concerne des distances submillimétriques.** Leur origine numérique ou liée à la numérisation est plausible mais n'est pas démontrée par ce seul calcul.

Conséquence proposée : distinguer dans la méthode une éventuelle tolérance technique des coordonnées et une interruption spatiale de plusieurs décimètres/mètres. Ne pas adopter automatiquement 5 m, 20 m ou une distance de dispersion pour corriger des écarts de coordonnées. L'export de référence conserve 0 m tant que cette convention n'est pas convenue.

Pour 21 écarts de l'ordre de la précision numérique, GEOS renvoie deux points de rapprochement identiques malgré une distance positive extrêmement petite. La géométrie de **contrôle** est alors un point plutôt qu'une ligne de longueur nulle ; la distance mesurée sur les objets sources est conservée. Les 717 géométries livrées sont valides et non vides. Aucun arrondi n'est appliqué aux sources.

### Trois retracés internes avérés

Les trois sources suivantes décrivent chacune deux fois le même support géométrique :

| Numéro source (suffixe de source_uid) | Longueur parcourue source | Longueur du support unique |
|---|---:|---:|
| `:8994` | 219,380 m | 109,690 m |
| `:10918` | 73,348 m | 36,674 m |
| `:16238` | 173,401 m | 86,700 m |

Préfixe commun : `drealnorm_haies_n2000_fr2502014_2016_l_061`. Les copies corrigées sont obtenues par union du support puis fusion des lignes contiguës, sans tampon ni déplacement. Elles sont simples et valides ; leur égalité topologique aux sources est vérifiée. L'écart de longueur cumulé est **233,064648 m**. Cette opération corrige un parcours répété à l'intérieur d'un même objet ; ce n'est pas une disparition de haie ou une baisse du linéaire physique.

Recommandation : relire ces trois cas puis intégrer explicitement ces copies dans une prochaine version de préparation, avec longueur source conservée et transformation tracée. Ne pas effacer les originaux ni modifier les identifiants. Les exports de l'application livrés dans cette PR ne sont pas modifiés silencieusement.

## Suite technique proposée

1. Examiner les sources référencées par les 61 croisements, les 8 superpositions et les 3 inclusions avant de calculer des trajets. Un objet entier considéré comme nœud ne localise pas ses différentes entrées/sorties.
2. Préparer une représentation de segments aux jonctions en conservant `source_uid` comme parent ; ne pas remplacer le contrat du site sans versionner l'identifiant de segment enfant.
3. Conserver les petits écarts comme des relations candidates tracées ; leur ajout ne doit pas être présenté comme une restauration observée.
4. Valider en équipe la convention de raccord, le rôle des CR et la représentation des boisements avant dPC. Le bâti reçu ultérieurement complétera le contrôle des scénarios de restauration.

## Reproduire et vérifier

```sh
python 04_pipeline/l2/qa_raccords.py --h11 02_donnees/brut/H11 --sortie 04_pipeline/l2/sorties_qa_nouvelles
python -m unittest discover -s 04_pipeline/l2 -p 'test_*.py' -v
```

Quinze tests réussis, dont cinq nouveaux : croisement/superposition/inclusion, trou sans correction automatique, chemin alternatif déjà connecté, ligne auto-croisée, support inchangé après suppression d'un retracé. Les 717 contrôles, les références aux sources et les trois copies corrigées ont aussi été relus par script sur les fichiers réellement écrits. Le statut `a_examiner` ne constitue pas une validation de terrain.

![Atlas de contrôle](qa_reference/atlas_controles.png)
