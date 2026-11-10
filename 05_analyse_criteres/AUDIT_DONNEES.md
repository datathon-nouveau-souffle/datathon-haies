# Audit des données utilisables

10 novembre 2026. **Faits mesurés sur les fichiers locaux**, distincts des recommandations d’usage. Aucun score global n’est calculé.

## Documents et sources effectivement examinés

- Catalogue DOCX des organisateurs fourni dans le dossier racine, extrait textuellement dans preuves/catalogue_organisateurs_texte.txt.
- Google Doc Datathon ouvert dans Chrome et exporté en Markdown ; copie datée dans preuves/cadrage_google_doc_consulte.md. Les anciennes consignes de collecte régionale de ce document ne sont pas une autorisation de publication ni une preuve de réception.
- GUIDE_SOCLE, registre central, dictionnaire, CHAMPS_UTILISATION et manifestes existants.
- 19 GeoPackages préparés : lecture effective, empreintes, identifiants, géométries, champs nuls, classes et croisements avec le pilote.
- 9 fiches data.gouv officielles relues via API : réponse 200 et licence lov 2 ; fiche MOS Orne et texte Licence Ouverte 2.0 également relus et conservés.
- ODIN connecté dans Chrome : export de contrôle observations et métadonnées de Gacé, pas ensemble du territoire pilote.

## Contrôles spatiaux

Pilote : 215.109093 km². GeoPandas 1.0.1, Shapely 2.0.7, PyProj 3.6.1, Python 3.9.6. EPSG:2154 pour les métriques ; aucune reprojection WebMercator utilisée pour mesurer.

| Copie locale | Objets | Intersectant le site | Surface cartographiée dans le site | Statut technique |
|---|---:|---:|---:|---|
| `H11_bois_1947.gpkg` | 341 | 319 | 4.167217 % | valide, IDs uniques |
| `H11_bois_2010.gpkg` | 603 | 571 | 6.703054 % | valide, IDs uniques |
| `H11_bois_2016.gpkg` | 610 | 577 | 6.739096 % | valide, IDs uniques |
| `H11_haies_1947.gpkg` | 21400 | 20553 | linéaire | valide, IDs uniques |
| `H11_haies_2010.gpkg` | 18761 | 18036 | linéaire | valide, IDs uniques |
| `H11_haies_2016.gpkg` | 18117 | 17410 | linéaire | valide, IDs uniques |
| `IGN_batiment.gpkg` | 36955 | 8719 | 0.552031 % | valide, IDs uniques |
| `IGN_formation_vegetale.gpkg` | 2035 | 498 | 8.133171 % | valide, IDs uniques |
| `IGN_haie.gpkg` | 65121 | 21331 | linéaire | valide, IDs uniques |
| `IGN_troncon_de_route.gpkg` | 20617 | 5033 | linéaire | valide, IDs uniques |
| `IGN_troncon_de_voie_ferree.gpkg` | 91 | 13 | linéaire | valide, IDs uniques |
| `IGN_troncon_hydrographique.gpkg` | 3160 | 768 | linéaire | valide, IDs uniques |
| `MOS61.gpkg` | 32498 | 8931 | 100.000000 % | valide, IDs uniques |
| `MOS61_vergers_hautes_tiges.gpkg` | 567 | 208 | 1.276072 % | valide, IDs uniques |
| `grain_emprise.gpkg` | 977 | 343 | 100.000000 % | valide, IDs uniques |
| `habitats_emprise.gpkg` | 3187 | 35 | 0.004550 % | valide, IDs uniques |
| `humides_emprise.gpkg` | 12331 | 3250 | 7.822218 % | valide, IDs uniques |
| `site_FR2502014.gpkg` | 1 | 1 | 100.000000 % | valide, IDs uniques |
| `tvb2_emprise.gpkg` | 563 | 195 | 91.079227 % | valide, IDs uniques |

**Attention au sens des pourcentages :** la surface occupée par les polygones de forêt, d’habitats ou de zones humides n’est pas le taux d’exhaustivité de l’inventaire. Pour le MOS/grain, une partition couvrante permet de vérifier la couverture géographique. Pour les habitats ou humides, l’absence de polygone ne prouve pas l’absence du milieu. Les nombres d’objets ne sont pas des surfaces ni des nombres de projets.

## Décisions d’exploitabilité par famille

| Famille | Ce qui est utilisable | Limite / décision recommandée |
|---|---|---|
| H11 haies et bois | Référence 2016, graphe et habitats boisés cohérents ; historique séparé |15520 haies dans 18117 objets 2016 ; filtrer Nature=haie. Les 1591 CR,1005 ZB et 1 zb restent distincts. Aucun état actuel déduit. |
| Haies IGN | Comparaison de référentiels, géométries disponibles |65121 objets ; hauteur, largeur, apparition et confirmation nulles pour tous. Aucune note de structure physique. Pas de remplacement automatique des IDs H11. |
| Forêt IGN | Typologie des formations boisées, contexte |2035 objets, période de production départementale différente ; la date locale d’observation n’est pas résolue. Pas de mélange silencieux avec les bois H11. |
| MOS Orne | Couverture et usage des sols, calculs surfaciques locaux |32498 objets, millésime local 2016 ; couverture 100 % du pilote. Choisir une nomenclature fixe et contrôler les rayons hors site. |
| Vergers hautes tiges |567 objets extraits du MOS, contexte | Dérivé du MOS : pas une preuve indépendante ; aucun âge/cavité/état écologique renseigné. |
| Hydrographie |3160 objets ; distance/contact descriptifs | Nature, fictif, état et position disponibles. Pas de qualité d’eau, ruissellement ou continuité biologique déduite. |
| Zones humides |12331 objets ; contexte qualifié par catégorie |7,822218 % du site occupé par l’inventaire, pas exhaustivité.7929 objets photo-interprétation/non défini,1992 terrain/réglementaire,2356 eau libre,54 dégradés sur l’emprise. Ne pas les qualifier tous de zones humides confirmées équivalentes. |
| Routes/rail/bâti |20617/91/36955 objets ; intersections, emprises et alertes | Les lignes en plan ne prouvent ni barrière ni passage. Trafic, ouvrages et foncier à qualifier. |
| Habitats Natura 2000 détaillés |3187 objets sur l’emprise, contexte ponctuel |0,004550 % du pilote cartographié : exclure comme inventaire général et comme zéro d’habitat ailleurs. |
| Grain 2023 |977 objets, partition couvrant le site | Indicateur déjà dérivé ; méthode et classes à relire avant un score. Risque de compter encore le couvert boisé. Contexte/comparaison initialement. |
| Corridors SRCE |563 objets, contexte de planification | Union 91,079227 % du site ; DELIMIT=DG sur tous les objets. Forte superposition : somme des surfaces découpées dépasse l’union de 31,127768 km². Utiliser union, pas somme. Ne pas transformer un zonage diffus en preuve à l’échelle de la haie. |
| Périmètre Natura 2000 | Limite officielle du pilote | Délimitation seulement ; ne constitue ni un habitat homogène ni la limite du graphe existant. |

## Licences, accès et dates

Les jeux locaux du noyau sont accessibles sous Licence Ouverte 2.0 selon les fiches relues. Chaque réponse est conservée avec URL, date et empreinte dans preuves/sources_live.json et fiche_live_*.json. La fiche propre du [MOS Orne](https://www.datanormandie.fr/visualisation/information/?id=b362594f-cd73-486d-96e5-1c77a88f3c7d) indique cette licence ; ne pas extrapoler depuis la Manche. Conserver producteur, nom, millésime connu, source et date de récupération pour chaque résultat dérivé.

L’accès courant aux fiches a été vérifié ; **les gros fichiers n’ont pas été retéléchargés**. Les empreintes de ce dossier identifient les copies préparées auditées. Les WFS vivants peuvent changer : conserver les bruts et manifestes existants.

Haies/bois 2016, MOS2016, grain 2023 et extraits IGN reçus 2026 ne décrivent pas un unique instant. Présenter le futur indice comme une analyse du réseau 2016 dans les contextes datés disponibles. Le jour de téléchargement n’est pas le jour d’observation.

## ODIN : ce qui change réellement

Le constat ancien « aucun accès » est dépassé : le compte de Rayan était connecté et un export a réussi. La [charte ODINv 2.2](https://www.anbdd.fr/charte_odin_v2-2-2/) §II.2.4 prévoit la Licence Ouverte Etalab pour les observations non sensibles ; les données sensibles suivent des règles de diffusion et d’accès distinctes. La version 1.3 et le lien de licence de l’accueil professionnel renvoient désormais 404 ; le document courant a été retrouvé par la page officielle de références. Aucune nouvelle convention n’a été acceptée.

Export limité à Gacé : 3875 observations,77 champs,569 taxons cd_ref distincts (pas forcément tous au rang espèce),72 jeux référencés. Métadonnées :68 lignes ;4 jeux et 11 observations sans ligne associée dans cet export. Compléter cette traçabilité avant intégration.

- 934 Points,1 MultiPoint et 2940 Polygons/MultiPolygons. Une géométrie surfacique peut représenter une commune ou une maille, pas une localisation fine.
- 3832 observations sur 3875 sans précision géographique renseignée. Une géométrie ponctuelle seule ne garantit pas la précision.
- 1154 floutage=Oui,97 non renseignés ;62 observations sensibles.
- Validations :88 certain/très probable,1422 probables,2280 non réalisables,85 en attente. Ne pas assimiler toute la sélection à des observations validées.
- Date minimale brute 1700-01-01, maximale 2026-08-17 : préciser les dates incertaines et la fenêtre d’analyse avant toute utilisation temporelle.
- 2845 géométries intersectent le pilote, mais beaucoup sont surfaciques : ce chiffre n’est ni un nombre de localisations précises dans le pilote, ni un inventaire d’espèces des haies.
- Les fichiers bruts sont restés dans Téléchargements. La copie dérivée partageable conserve 3813 lignes non sensibles et des attributs en liste blanche, sans noms, coordonnées, géométries, commentaires ou pièces jointes. Elle sert à l’audit, pas à une note par haie.

**Décision déjà prise par Rayan :** espèces hors de l’indice général initial, profils plus tard. ODIN est techniquement exportable mais ne constitue pas un critère par haie prêt à l’emploi.

## Sondage de faisabilité des croisements

121 haies :60 àD01 nul,60 positives sélectionnées par ordre SHA256 des IDs, plus la première haie du classement. Échantillon volontairement stratifié, non représentatif des proportions du pilote. Géométries originales EPSG2154, bijection des 15520 numéros sources avec les IDs applicatifs contrôlée.

363 voisinages 50/100/250 m étudiés ; couverture MOS complète à la précision numérique (écarts de l’ordre de 10⁻¹²). Les rayons sont des tests, pas des distances écologiques validées. Entropie maximale dans l’échantillon :0,567946 à 50 m,0,659769 à 100 m,0,581995 à 250 m. Ces maxima différents ne valident aucun rayon.

Exemple réel, haie 6271 et rayon exploratoire 100 m :280 paires séparées sur 2719 ;53,6749 % de prairies/pelouses naturelles dans le voisinage ; entropie 0,366270 sur 6 classes ;19,2597 % du voisinage dans l’union de l’inventaire humide mais 0 % dans sa sous-catégorie terrain/réglementaire. Distance à une ligne hydrographique 0 m. Cela démontre la nécessité de qualifier les couches avant de donner un bonus. Aucune note globale n’est déduite de ces valeurs.

## Restauration : correction utile

candidats.json contient 6224 candidats dont 6211 gains nuls et 13 positifs ;165 autres objets restent indéterminés avec gain=null. Les 13 scénarios proposés comprennent deux entrées historiques du même tracé :1947:11982 et 2010:10564. Les géométries originales ont été comparées : elles sont identiques. On compte donc 12 géométries distinctes parmi ces 13 scénarios. Un futur classement de projets doit gérer ce doublon interannées sans effacer la provenance. Aucun cumul de gains isolés.

## Compléments non retenus à ce stade

RPG, OCSGE, LiDAR/relief, ZNIEFF et passages à faune peuvent répondre à des questions ultérieures précises. Le Google Doc mentionne aussi des archives régionales et une contribution non fusionnée : leur existence n’en fait pas des entrées contrôlées de cette étude. Le catalogue des organisateurs et les 49 pistes de collecte ne constituent pas 49 jeux utilisables. Pas de téléchargement massif redondant tant que le besoin n’est pas défini.

## Reproduction et limites

Commandes dans REPRISE.md ; résultats structurés sous resultats/, scripts sous scripts/, réponses et logs sous preuves/. Aucun fichier source ni application modifié. Contrôles de géométrie ≠ contrôle de topologie ou terrain. Pas d’extrapolation de ce pilote à la Normandie entière. L’export ODIN est un contrôle communal, pas un inventaire régional complet.
