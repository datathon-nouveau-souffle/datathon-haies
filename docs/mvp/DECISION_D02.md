# D02 — Comparaison historique H11 et qualification des candidats

Validée par Rayan le 9 novembre 2026, texte transmis dans la conversation de reprise C0. Aucun seuil numérique d’appariement adopté ; restitution descriptive jusqu’à validation explicite.

1. Comparer 1947, 2010 et 2016 sur emprise et catégories communes, par correspondance géométrique. Jamais sur le seul identifiant source, non stable entre années. Conserver la provenance, les découpages/regroupements plusieurs-à-plusieurs et les correspondances non résolues comme ambiguës.
2. Aucune tolérance numérique d’appariement retenue. Les distances de raccordement du réseau ne sont pas transposables. Sans distance et critères de recouvrement validés/documentés : consultation descriptive, aucune qualification automatique des apparitions/disparitions.
3. Linéaire de haies réservé à Nature=haie. CR = croissillon (haie aboutissant dans une zone boisée) ; ZB = haie devenue friche. Catégories distinctes, interprétées avec les boisements. Normaliser zb en ZB tout en conservant la valeur source ; ne pas additionner CR/ZB aux haies ordinaires ni assimiler un changement de catégorie à une disparition.
4. Conserver l’objet présent en 2010 et sa valeur brute annee_disp=2000 ; signaler la contradiction sans correction ni suppression. Chronologie indéterminée, aucune disparition datée ni candidature automatique. Toutes les dates brutes sont conservées ; null/vide/0 ne sont pas des années.
5. Une différence de tracé est un indice à examiner, pas une preuve de disparition ou une recommandation. Exclure les ambiguïtés de toute sélection automatique ; garder les références sources et vérifier la pertinence actuelle. 2016 ne décrit pas le terrain actuel.

Conséquence : consultation descriptive autorisée. Appariement automatique et sélection automatique de candidats conditionnés à une validation complémentaire des seuils et critères géométriques. Aucune résolution de D01/D03 implicite.

## Complément validé le 9 novembre 2026 — seuils de sélection des candidats

Décision de l'équipe (Marius), prise après une calibration indicative réalisée sur les archives historiques de rendu (EPSG:4326 reprojetées, simplifiées 1 m ; haies uniquement), le socle EPSG:2154 n'étant pas disponible dans l'environnement. Elle lève la condition posée ci-dessus **pour la sélection descriptive de candidats à restaurer**, sans rouvrir D01/D03.

1. **Méthode : couverture par objet, pas d'appariement 1-à-1.** La calibration montre qu'à toute distance ≥ 2 m, plus de 90 % des haies 2016 ont au moins deux haies d'une autre année à proximité (réseau dense, jonctions) : un appariement objet-à-objet produirait presque exclusivement des cas « ambigus ». La correspondance est donc évaluée par **couverture** : part du linéaire d'une haie historique située à ≤ T d'une haie du cliché de comparaison.
2. **Tolérance T = 10 m** (EPSG:2154). Au-dessus du bruit de rendu (< 1 m) et de l'incertitude de numérisation du cliché 1947, et dans la plage où le compte de candidats se stabilise (sensible surtout entre 5 et 10 m).
3. **Seuil de recouvrement : une haie historique est candidate « disparue » si moins de 50 % de son tracé est couvert** par le réseau du cliché récent (±T). La couverture observée est bimodale (haies soit > 70 % maintenues, soit < 40 % absentes), donc le compte est peu sensible au seuil exact entre 40 et 70 %.
4. **Cas ambigus → « indéterminé » avec raison.** Les découpages/regroupements plusieurs-à-plusieurs, les correspondances non résolues et le cas `annee_disp=2000` sont conservés, exclus de toute sélection automatique, avec leur raison dans les sorties de travail. Dates brutes et cas 2000 maintenus sans correction (confère §4-5 ci-dessus).
5. **Pas de regroupement automatique** de tracés contigus en une liaison : chaque objet source garde son identifiant ; aucune fusion inventée.

Portée et réserves : paramètres **descriptifs**, pour repérer des candidats *à examiner*, jamais une disparition prouvée ni une parcelle disponible (un tracé ancien n'est pas une parcelle). 2016 n'est pas le terrain actuel. La calibration est indicative (copie de rendu, échantillon) : **les valeurs doivent être reconfirmées sur le socle EPSG:2154** avant toute production de candidats réels ; l'interface peut avancer sur fixtures conformes d'ici là. CR/ZB traités à part (non comptés comme haies). Ne résout ni D01 ni D03.

## Mise en œuvre C1 sur le socle local — 9 novembre 2026

Les couches métriques 1947/2010 sont présentes sur l’environnement de Rayan. Le calcul applique T = 10 m et le seuil strict 50 % sans regroupement, sur objets Nature=haie, en comparant au réseau haie 2016. Les paramètres restent exploratoires : la comparaison des effectifs sous 40/50/70 % est documentée dans le [contrôle C1](../../04_pipeline/c1/reference/controle.json), sans réglage a posteriori ni précision de numérisation démontrée.

Précaution d’ambiguïté : dates brutes 2000, tracés non simples, classification numériquement instable au seuil, et couvertures majoritaires seulement après ajout des CR/ZB/boisements vont en « indéterminé » avec leur raison. Un changement possible de catégorie ne produit pas automatiquement une candidate. Résultat : 6 224 candidats (5 610 de 1947, 614 de 2010), 165 indéterminés, 28 525 maintenus. Objets sources conservés distincts entre années : ce ne sont pas 6 224 sites distincts. Longueurs/couvertures sur géométries originales EPSG:2154 ; affichage simplifié séparément. Aucun tracé ancien ne vaut preuve de disparition ou disponibilité foncière. Détails et reproduction : [C1](../../04_pipeline/c1/README.md).
