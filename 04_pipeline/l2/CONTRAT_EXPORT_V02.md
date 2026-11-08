# Export réel minimal L2 — contrat v0.2

8 novembre 2026. Reprise des cinq points et du tableau transmis par Marius via Rayan ; son document local n'est pas publié à ce jour. Ces fichiers permettent à L5 de travailler avec les vraies géométries, avant L3.

## Unité et identifiants

Un « tronçon » de cet export est **un objet linéaire source entier de H11**, pas un segment redécoupé aux croisements. `id = source_uid`, constitué du nom du shapefile (qui inclut l'année) et du numéro d'enregistrement source à partir de zéro. C'est la même valeur dans GeoPackage et GeoJSON ; elle devra être reprise dans `troncons_ids`. Elle est stable pour le cliché H11 reçu, pas entre versions ou millésimes. Un futur découpage aux jonctions devra créer un autre identifiant de segment en conservant ce parent.

`etat=existant` signifie présent dans l'état **2016**, sans affirmation sur 2026. `candidat_restauration` sera réservé aux objets historiques explicitement sélectionnés et examinés en L4. Leurs identifiants incluront leur fichier 1947 : ils devront être ajoutés au catalogue des tronçons avant tout scénario qui les référence. Aucun candidat n'est inventé dans ce minimal.

## Fichiers disponibles

| Fichier | Contenu |
|---|---|
| `05_application/data/troncons.geojson` | 15 520 haies réelles, WGS84. id, source_uid, nature, etat, longueur_m, composante_id, dpc |
| `05_application/data/boisements.geojson` | 610 boisements réels, WGS84. id, source_uid, surface_m2, composante_id |
| `05_application/data/scenarios.json` | schema_version=0.2, scenarios=[] : aucun scénario encore calculé |
| `05_application/data/metadata.json` | fictif=false, millésime 2016, source/attribution, projection de calcul, paramètres, limites |
| `04_pipeline/l2/export_minimal/reseau.gpkg` | Mêmes identifiants ; couches haies_contacts_exacts et boisements, EPSG:2154 |

Les coordonnées du site sont longitude/latitude ; longueurs et surfaces sont calculées en EPSG:2154 **avant** export. Aucune simplification de géométrie. `nature` distingue haie/CR/ZB (zb normalisé en ZB avec attribut source conservé dans le GPKG). Le minimal ne contient que Nature=haie : CR et ZB ne sont pas intégrés par défaut au réseau, ils restent dans les sources et dans les diagnostics séparés.

## Paramètres, indicateur et statuts

- `tolerance_raccord_m=0` décrit uniquement le graphe de contacts exacts livré ; ce n'est pas un choix final de tolérance. `dmax_m=null` et `dpc=null` partout jusqu'à validation L3.
- `parametres_hash` = SHA-256 du JSON canonique des paramètres, clés triées, UTF-8 sans espaces ; le champ hash lui-même est exclu.
- Proposition retenue pour ce minimal : **un seul indicateur principal** par scénario, comparé avec `indicateur_avant`, `indicateur_apres` et `unite`. Le gain par mètre pourra être dérivé ensuite, sans second score implicite. Toute extension du contrat sera versionnée.
- Proposition de vocabulaire pour les futurs scénarios : `fictif` (fixtures seulement), `calcule` (résultat effectivement calculé selon la méthode convenue), `non_valide` (proposition ou résultat en attente de revue). « Calculé » ne signifie pas effet biologique validé. Le minimal n'ayant aucun scénario, aucun statut n'y est attribué artificiellement.
- Noms retenus : `etat` pour la présence/candidature et `nature` pour la catégorie source. Ce sont deux informations distinctes.

Fixtures : `05_application/fixtures/` reste réservé à L5, avec fictif=true et mêmes noms de fichiers. Le lot L2 ne modifie aucun fichier de ce dossier ni le code du site.

## Contrôler et reproduire

```sh
python 04_pipeline/l2/diagnostic.py --h11 02_donnees/brut/H11 --sortie 04_pipeline/l2/sorties_nouvelles
python 04_pipeline/l2/valider_exports.py --data 04_pipeline/l2/sorties_nouvelles --reseau 04_pipeline/l2/sorties_nouvelles/reseau.gpkg
```

Le validateur vérifie les identifiants entre formats, catégories, valeurs nulles, empreinte des paramètres, longueurs/surfaces métriques, géométries et retour de projection. Les mises à jour restent dans la PR L2 n°15, sans fusion automatique ; fusionner les PR successivement puis réaligner le journal commun.
