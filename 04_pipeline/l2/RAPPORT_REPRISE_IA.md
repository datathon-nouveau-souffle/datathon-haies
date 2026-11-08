# Rapport de reprise pour les autres IA — lot L2

Date : 8 novembre 2026. Auteur : Codex, pour Rayan.

**Dernière avancée exécutée :** segmentation réelle aux jonctions dans `segmentation_reference/` : 16 694 segments, 17 344 nœuds, 2 089 relations aux boisements. Partition complète inchangée (1 374 composantes avec boisements), 22 tests réussis et fichiers relus. Lire `RESEAU_SEGMENTS.md`. Cette copie de calcul ne remplace pas les objets entiers du contrat v0.2 ; sources et exports de l'interface inchangés.

## 1. Lecture rapide et périmètre

Lire `AGENTS.md`, l'issue du lot, puis les sections utiles de `PLAN_MVP.md`. Pour reprendre L2, lire ensuite :

1. `04_pipeline/l2/CONTRAT_EXPORT_V02.md` : unité, identifiants, fichiers d'échange et limites.
2. `04_pipeline/l2/QA_RACCORDEMENTS.md` : anomalies localisées et résultats des contrôles.
3. Le script correspondant au travail demandé : `diagnostic.py`, `qa_raccords.py` ou `valider_exports.py`.

Ne pas relire tout le catalogue ni relancer la collecte pour reprendre ce lot. Les données H11 nécessaires sont déjà disponibles dans la [Release du socle](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/socle-brut-2026-11-07). La collecte régionale de Yann est distincte.

**Mission réalisée :** préparer le premier réseau structurel et les exports réels H11 2016 pour l'application, puis localiser les raccordements ambigus. Aucun profil d'espèce, dPC, classement écologique ou scénario calculé n'est validé par ce travail.

## 2. État du partage et des PR

| Élément | État vérifié pendant cette session |
|---|---|
| PR organisation #1 | Relue, corrigée puis fusionnée ; intégration initiale du socle |
| PR #4 | Fermée comme doublon de #1 |
| [PR #14](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/14) | Contrats MVP v0.2 proposés, non fusionnés à la fin de notre travail |
| [PR #15](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/15) | Travail L2, exports et contrôles ; non fusionnée ; base `mvp/contrats-lots` de #14 |
| PR Axel #2 | Revue ciblée seulement ; pipeline complet non fusionné ni validé sur H11 par ce lot |
| PR #5 / collecte régionale | Lot de Yann, non modifié ici ; consulter son état courant avant utilisation |

**Ordre prévu : #14 puis #15.** Vérifier à nouveau leurs états et leurs branches avant toute fusion. Si #14 est fusionnée, réaligner si nécessaire la base de #15 sur `main`. Conserver les entrées de toutes les branches dans le journal commun ; ne pas les remplacer par une seule version.

Branche L2 : `l2/diagnostic-h11-2016`. Ce rapport accompagne maintenant le calcul de segmentation ; vérifier le HEAD distant au moment de reprendre. PR14 et PR15 ont été revérifiées ouvertes avant cette livraison ; aucune fusion effectuée pendant cette étape.

## 3. Décisions et conventions

**Confirmé explicitement par Rayan :** démarrer avec H11 2016 et ses boisements, en étudiant d'abord la structure physique.

Conventions d'export mises en œuvre à partir des cinq points et du tableau de Marius relayés par Rayan :

- Un « tronçon » est ici **un objet linéaire source entier**, sans découpe aux jonctions.
- `id = source_uid` dans le GeoPackage et les GeoJSON. L'identifiant contient le nom du SHP et son numéro d'enregistrement à partir de zéro. Il est stable pour le cliché reçu, pas pour apparier des années.
- `nature` et `etat` sont distincts. `existant` signifie présent dans l'état **2016**, pas confirmé sur le terrain en 2026.
- Les candidats de restauration devront être ajoutés au catalogue avec leur identifiant propre avant qu'un scénario les référence.
- Calculs métriques en EPSG:2154 ; GeoJSON du site en EPSG:4326. Les longueurs/surfaces sont calculées avant export, sans simplification dans le minimal.
- `dpc=null`, `dmax_m=null`, `indicateur=null` ; la liste des scénarios est vide.
- `tolerance_raccord_m=0` décrit le diagnostic exact livré ; ce n'est pas l'adoption d'une tolérance écologique.
- Le hash des paramètres utilise un JSON canonique UTF-8, clés triées, sans espaces, champ hash exclu.

**Propositions restant à relire en équipe :** un seul indicateur principal avant/après ; statuts de scénario `fictif`, `calcule`, `non_valide` ; choix final de tolérance, traitement des CR et représentation des jonctions/boisements. Ne pas convertir ces propositions en décisions biologiques acquises.

Le document v0.2 complet de Marius était seulement sur son ordinateur au moment de l'échange ; son tableau a été communiqué dans le chat. Nous n'avons pas prétendu lire ce fichier local inaccessible.

## 4. Fichiers produits et usages

### Exports réels pour L5

| Chemin | Contenu |
|---|---|
| `05_application/data/troncons.geojson` | 15 520 haies Nature=haie ; id/source_uid, nature, etat, longueur_m, composante_id, dpc |
| `05_application/data/boisements.geojson` | 610 boisements ; id/source_uid, surface_m2, composante_id |
| `05_application/data/scenarios.json` | Contrat 0.2, `scenarios=[]` |
| `05_application/data/metadata.json` | Fictif=false, millésime, attribution, paramètres, hash et limites |
| `04_pipeline/l2/export_minimal/reseau.gpkg` | Mêmes identifiants, couches haies_contacts_exacts et boisements, EPSG:2154 |
| `04_pipeline/l2/export_minimal/manifest.json` | Taille et SHA-256 des fichiers livrés |

L5 peut afficher ces géométries. **Ne pas afficher null comme zéro** et ne pas montrer de priorité ou simulation calculée à partir de ces seules données.

### Diagnostic du réseau

- `diagnostic.py` : lecture H11, identifiants, 12 graphes de contacts (six tolérances avec/sans CR), extrémités et exports.
- `axel_graphe.py` : copie identique du module d'Axel, révision `0f767e77aa0cfed61ac532054ad771e5574991a2`. Seule `construire_graphe` est appelée ; les fonctions PC/dPC présentes dans ce module ne sont pas exécutées.
- `resultats_reference.json`, `verification_exports.json`, `carte_diagnostic.png` : résultats du premier diagnostic.
- `dessiner.py` : reproduction de la carte du diagnostic.

### Contrôles des raccordements

- `qa_raccords.py` : localisation des relations à examiner, sensibilité aux très petits écarts et copies sans retracé.
- `qa_reference/cas_a_examiner.gpkg`, `.geojson`, `.csv` : 717 cas, avec références aux sources, statut `a_examiner`, décision null.
- `qa_reference/atlas_controles.png` : douze exemples déterministes ; pas une revue visuelle exhaustive.
- `qa_reference/retraces_corriges.gpkg` : **trois copies corrigées séparées**, non intégrées aux données du site.
- `qa_reference/resume.json`, `verification.json`, `manifest.json` : mesures, vérifications et empreintes.

Les couches de contrôle ne font pas partie du contrat de données de L5. Les GeoPackages peuvent être ouverts ensemble dans QGIS et reliés par les identifiants.

### Réseau segmenté — nouvelle copie de calcul

- `noder_reseau.py` : découpe aux contacts exacts, segments enfants avec parent `source_uid`, conservation des longueurs et de la partition complète des composantes.
- `segmentation_reference/reseau_segments.gpkg` : segments et nœuds Lambert-93 ; `parents.csv` pour les longueurs source/support et les trois retracés corrigés dans cette seule copie ; `contacts_bois.csv` pour les relations aux boisements.
- `segmentation_reference/resume.json`, `verification.json`, `manifest.json` : mesures, empreintes des sources et des sorties, vérification des fichiers relus.
- `verifier_segments.py`, `test_nodage.py`, `RESEAU_SEGMENTS.md` : reproduction, contrôles et limites.

Les onze paires en recouvrement conservent des parents distincts ; le linéaire total n'est pas une longueur d'union spatiale dédoublonnée. Les boisements ne définissent pas de distance de traversée. Aucun raccord d'écart interlignes, aucune distance écologique et aucun indicateur ne sont ajoutés.

## 5. Résultats réellement mesurés

Graphe de référence sans CR : 15 520 haies et 610 boisements, soit 16 130 objets. À contact exact : 21 165 relations et 1 374 composantes. À 5 m : 1 192 composantes ; à 20 m : 709. Ces comparaisons ne définissent pas une distance de déplacement d'espèce.

Contrôles détaillés : 61 croisements intérieurs, 8 superpositions partielles, 3 inclusions, 3 lignes non simples et 642 paires proches de plus de zéro à 5 m.

**344 paires sont à 1 mm ou moins.** À 1 mm, le graphe compte déjà 1 249 composantes : 125 des 182 regroupements supplémentaires entre 0 et 5 m se produisent donc dans cette plage submillimétrique. Une origine numérique/de numérisation est plausible mais reste une inférence. Ne pas traiter toutes ces paires comme de véritables interruptions écologiques.

Les trois lignes non simples parcourent deux fois le même support. Les copies corrigées ont une géométrie simple/valide, topologiquement égale à la source et le même identifiant. Leur longueur totale est inférieure de **233,064648 m** au parcours répété des sources. Ce n'est pas une disparition de haie. **Les exports réels de l'application conservent encore les géométries et longueurs d'origine** ; une intégration des copies devra être explicite et tracée.

## 6. Tests et vérifications

**22 tests automatisés réussis :** six structurels, quatre tests négatifs de contrat, cinq tests de contrôle des raccordements et sept tests de segmentation. Ils couvrent notamment liaison unique/alternative/isolée, égalité des contacts avec recherche exhaustive, exclusion de la propre haie dans la recherche d'extrémités, refus d'un dPC=0 avant L3, refus d'un dmax non validé, référence de restauration absente, préservation du support lors du retrait d'un retracé, jonctions X/T, boucle, recouvrement et écart de 1 µm non raccordé.

La segmentation réelle conserve les longueurs de chaque support parent à 1e-6 m ; après relecture, erreur maximale de 3,06e-11 m. Erreur maximale de coordonnées d'un nœud : 8,44e-9 m. Les empreintes des sources H11 sont inchangées. Contrôles géométriques et de cohérence, sans validation écologique.

Contrôles supplémentaires sur les fichiers réellement écrits :

- Identifiants uniques, identiques entre GPKG et GeoJSON ; références valides.
- Longueurs et surfaces mesurées en Lambert-93 ; erreur du retour de projection inférieure à 1 mm.
- dPC/dmax null et hash des paramètres vérifié.
- Graphe de contacts reconstruit depuis le CSV : 16 130 objets, 21 165 relations, 1 374 composantes.
- 717 géométries de contrôle valides/non vides ; trois copies corrigées simples et de support égal aux sources.
- Cartes rendues et inspectées ; journal et suivi local actualisés.

Pour 21 très petits écarts, les points de rapprochement calculés par GEOS coïncident numériquement. Le contrôle est représenté par un point plutôt qu'une ligne de longueur nulle ; la distance source reste conservée. Il ne s'agit pas d'une réparation des sources.

## 7. Reproduire sans modifier les autres lots

Dans un environnement Python, depuis la racine du dépôt :

```sh
python -m pip install -r 04_pipeline/l2/requirements.txt
python -m unittest discover -s 04_pipeline/l2 -p 'test_*.py' -v
python 04_pipeline/l2/valider_exports.py --data 05_application/data --reseau 04_pipeline/l2/export_minimal/reseau.gpkg
python 04_pipeline/l2/diagnostic.py --h11 02_donnees/brut/H11 --sortie 04_pipeline/l2/sorties_reprise
python 04_pipeline/l2/qa_raccords.py --h11 02_donnees/brut/H11 --sortie 04_pipeline/l2/sorties_qa_reprise
python 04_pipeline/l2/noder_reseau.py --h11 02_donnees/brut/H11 --sortie 04_pipeline/l2/sorties_segments_reprise
python 04_pipeline/l2/verifier_segments.py --h11 02_donnees/brut/H11 --dossier 04_pipeline/l2/sorties_segments_reprise
```

Les dossiers de calcul doivent être neufs : les scripts refusent de les écraser. La dépendance additionnelle du lot est networkx 3.2.1. Les autres versions sont dans les requirements du socle.

L'environnement réellement testé pour L2 utilise Python 3.9.6 / Shapely 2.0.7. Le pipeline complet d'Axel demandant Shapely 2.1 n'a pas été exécuté ni validé ici : ne pas assimiler ces 22 tests L2 à sa validation intégrale.

Les dossiers locaux `sorties_*` sont ignorés par Git ; leurs contenus utiles ont été copiés dans les livrables de référence identifiés ci-dessus. Ne pas confondre une sortie d'essai ancienne avec l'export livré.

## 8. Ce qui reste à faire, dans l'ordre

1. Relire/fusionner les contrats #14 puis l'export/contrôles #15, en vérifiant les changements concurrents et le journal.
2. Examiner les trois copies sans retracé et décider de leur intégration explicite ; conserver longueur source, transformation et id parent.
3. Séparer une éventuelle tolérance technique de coordonnées d'un choix de raccord métrique, avec justification et tests.
4. Relire le réseau de segments maintenant livré, avant de retenir une méthode de distance de trajet et le traitement des recouvrements. `source_uid` est conservé comme parent des nouveaux segments.
5. Convenir du rôle des CR et de la traversée des boisements. Examiner les franchissements avant scénarios.
6. Seulement ensuite, valider la méthode L3 et ses paramètres ; préparer les scénarios L4 après vérification des dates/candidats historiques.

Le graphe du contrat de l'interface reste un graphe de **contacts entre objets entiers** ; la nouvelle sortie de calcul contient des segments aux jonctions. Les poids par demi-longueurs présents chez Axel ne sont pas utilisés dans ces mesures. Une composante ne prouve ni un trajet effectivement suivi ni un effet biologique. Le pilote ne représente pas toute la Normandie.

## 9. Coordination

Périmètre modifié : `04_pipeline/l2/`, les seuls exports réels contractuels dans `05_application/data/` et le journal commun. Aucune modification de la collecte de Yann, des fixtures `05_application/fixtures/`, du code de site de Marius ou de la branche d'Axel.

Pour la dernière étape de segmentation, seuls `04_pipeline/l2/` et une nouvelle entrée du journal sont modifiés. Les fichiers de `05_application/data/` et les contrats v0.2 sont inchangés. Marius garde L5–L7, Yann garde L1. Ne pas modifier L2 en parallèle sans coordination. Séries régionales et pilote restent séparés ; l'écart Eure reste non expliqué. Le ZIP RPG et son champ `id_parcel` n'ont pas été examinés par ce lot : ne pas déduire une conformité ou une sensibilité du seul nom du champ.

Le bâti IGN n'est pas nécessaire pour reproduire ces contrôles ; il sera utile aux contraintes de futurs scénarios. Vérifier les manifestes de Yann avant de télécharger un complément et ne pas déduire de son message que tous les D01–D49 sont reçus ou validés.
