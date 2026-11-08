# Lire les champs avant de calculer

Le dictionnaire exhaustif des colonnes effectivement lues est dans `DICTIONNAIRE.md`. Les fréquences utiles et dates figurent dans `04_controles/audit_H11.json` et `couverture_et_dates.json`. Les unités calculées ici sont métriques en Lambert-93 ; un champ source ambigu n'est pas converti par supposition.

| Champ / famille | Sens et usage autorisé | Limite |
|---|---|---|
| `source_uid` | Clé unique dans une couche préparée. IGN : fondée sur `cleabs` quand disponible ; H11 : couche + numéro d'enregistrement ; archives régionales : empreinte d'archive + FID. | Les clés H11 et régionales sont stables pour un cliché, pas des liens de persistance entre années. |
| `source_file`, `source_record` | Chemin relatif du fichier/ZIP et identifiant d'origine pour retrouver l'objet brut. H11 conserve le nom du SHP et le numéro dans `source_uid`. | Ne pas confondre un FID technique et un identifiant écologique. |
| `geom_valid`, `source_invalid` | Validité après préparation et signal d'invalidité lue avant réparation. | Pas un contrôle de topologie, précision ni exactitude de terrain. |
| `repair_lowerdim_removed` | Une réparation MOS a produit une ligne résiduelle ; seule sa surface polygonale a été conservée. | L'original reste dans le GeoJSON reçu ; effet surfacique détaillé dans l'audit. |
| `length_m`, `area_m2` | Longueur géométrique en mètres et aire en m² de la copie. Pour un polygone, `length_m` est son périmètre. | Ne pas additionner périmètres et longueurs de haies. Aires après découpage pour les compléments régionaux. |
| H11 `Nature` | `haie` : haie ; `CR` : croissillon, haie aboutissant dans un bois ; `ZB` : haie devenue friche/zone boisée, selon XML producteur. | `zb` conservé tel quel ; normaliser uniquement dans une colonne dérivée si nécessaire. Toujours lire avec les bois du même état. |
| H11 `annee_appa` | Année renseignée par le producteur, généralement 1947, 2010 ou 2016. | Première représentation n'est pas nécessairement année de plantation. |
| H11 `annee_disp` | Valeurs conservées, notamment 0, manquantes, 2000, 2010, 2012, 2016. | 0/vide n'est pas une date. Un enregistrement présent dans l'état 2010 porte 2000 : anomalie sémantique à résoudre. Ne pas déduire mécaniquement un intervalle de vie. **À trancher en équipe** : le contrôle du 07/11 (`03_methode_et_veille/H11_controle_resultats.md`) trouve les dates cohérentes avec la présence des objets dans les couches suivantes (haies de 1947 marquées disparues en 2012 ou 2016 : 100 % retrouvées dans la couche 2010 ; marquées disparues en 2010 : 0 retrouvée). Le cas « 2000 » (1 objet) reste isolé. |
| H11 `Longueur` | Longueur source confrontable à `length_m`. | Conserver les différences et arrondis ; pas de réécriture du champ brut. |
| IGN `cleabs` | Identifiant d'objet IGN, à privilégier pour la traçabilité. | Ne garantit pas qu'un objet a une correspondance H11. |
| IGN dates de création/modification/apparition/confirmation | Métadonnées d'objet, inventoriées avec leurs valeurs manquantes. | Création ou modification en base ≠ date d'observation ni de plantation. |
| IGN `hauteur`, `largeur`, `precision_planimetrique` | Attributs potentiellement utiles ; taux de remplissage contrôlé. | Ne pas combler les valeurs absentes ou donner une unité à un champ non documenté. La précision ne prouve pas la qualité écologique. |
| MOS `typocc_n*`, `libocc_n*` | Codes et libellés de couverture du sol, niveaux hiérarchiques. | Conserver la nomenclature source ; pas de résistance écologique assignée sans modèle. |
| MOS `typus_n*`, `libus_n*` | Codes et libellés d'usage du sol, distincts de la couverture. | Un usage ne décrit pas toutes les pratiques réelles. |
| MOS `millesime`, `surface_m2`, `surface_ha` | Millésime déclaré et surfaces sources. Utiliser `area_m2` pour la géométrie préparée. | Vérifier les différences d'arrondi et les réparations ; ne pas traiter la date de fiche comme le millésime. |
| Habitats `nat2000`, `cahab`, `eunis`, `corine` et libellés associés | Codes de référentiels différents, à conserver séparément. `pourcentag` renseigne une composition éventuelle. | Plusieurs habitats peuvent décrire un même ensemble ; pas d'addition aveugle des surfaces. Valeurs douteuses/champs de doute conservés. |
| Habitats `datedebut`, `datefin`, `echelle_va` | Période et échelle des études sources. | Couverture partielle et inventaires non synchrones. |
| SRCE `CLASS_CORR`, `MILMAJ_REG`, `MILMAJ_NAT`, `DELIMIT` | Classification des corridors et milieux associés. | Échelle de planification ; pas de mesure du passage d'une espèce. |
| Grain et humides : champs sources du dictionnaire | Lire la légende et la qualification producteur avant filtre ou agrégation. | Pas de traduction automatique en « favorable/défavorable » ; ne pas confondre données observées et modélisées. |

Pour les routes/rails : inspecter nature, état et position verticale/ouvrages disponibles avant de couper le réseau. Une intersection en plan peut être un pont ou un tunnel. Aucun coût de franchissement, seuil de distance ou poids de score n'est défini dans ce socle.
