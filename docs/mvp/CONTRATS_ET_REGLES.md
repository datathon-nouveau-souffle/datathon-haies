# Contrats, architecture et invariants

## Référence existante et autorité des documents

Périmètre produit : sélection des 19 fiches de ce dossier. Conventions de travail : AGENTS et processus. Méthode scientifique : décisions explicites de l’équipe tracées au journal, avec éléments de preuve. Données de départ : GUIDE_SOCLE et CHAMPS_UTILISATION. Contrat d’échange existant : v0.2 dans la branche `mvp/contrats-lots` et export L2 dans `l2/diagnostic-h11-2016`. Au moment de la rédaction ils ne sont pas sur main. C0 vérifie les PR avant toute intégration.

En cas de contradiction : conserver les sources, signaler l’écart dans la PR et résoudre le point précis ; ne pas choisir une ancienne phrase de README contre une décision récente de Rayan. Le fait que F23 soit reportée n’enlève pas la nécessité d’un parcours essentiel démontrable.

## Contrat v0.2 à préserver

- `troncons.geojson` : id/source_uid, nature, etat, longueur_m, composante_id, dpc nullable.
- `boisements.geojson` : id, surface_m2 et références disponibles.
- `scenarios.json` : schema_version, scenarios avec id, type, troncons_ids, longueur_m, indicateur_avant/apres, unite, statut.
- `metadata.json` : schema_version, fictif, millesime, source, projection_calcul, parametres et hash, indicateur et limites.

Les GeoJSON sont EPSG:4326 ; métriques calculées en EPSG:2154 avant simplification d’affichage. ID=source_uid est un objet source entier dans le catalogue, distinct des segments de calcul. Conserver parent→enfants. Aucun ID H11 n’est supposé persistant entre années.

Les candidats de restauration entrent au catalogue avant d’être référencés par un scénario. `dpc=null` et `scenarios=[]` du minimal L2 doivent pouvoir être lus. Statuts contractuels des scénarios : fictif/calcule/non_valide ; « calculé » n’implique pas effet biologique validé. Toute extension est versionnée avant modification des producteurs et consommateurs.

## Extensions à concevoir à l’étape 2 (C0/C1)

Les fiches exigent plus que les quatre fichiers actuels. C0/C1 doivent définir, nommer et versionner les compléments, avec fixtures et validateur. Les noms suivants sont des propositions, pas des fichiers déjà livrés :

| Besoin | Champs minimaux proposés | Consommateur |
|---|---|---|
| Catalogue des couches | id, source_id, chemin, type, millésime, couverture, légende, disponibilité | F01/F03/F21/F24 |
| Communes du pilote | code, nom, géométrie/emprise, couverture complète/partielle | F02/F06 |
| Statistiques de secteur | secteur_id, version, métrique, valeur nullable, unité, règle d’agrégation | F06 |
| Historique/appariements | année, source_uid, groupe de correspondance, méthode, statut ambigu | F07/F12 |
| Mailles | maille_id, géométrie, longueurs par date, variation absolue/relative nullable, part couverte | F08 |
| Priorités | source_uid, metric_id, valeur nullable, rang nullable, version calcul et paramètres | F09/F10/F15 |
| Réseau associé | composante_id, haies_ids, bois_ids, version réseau | F05/F10 |
| Variantes | variante_id, paramètres, référence, valeurs par objet/scénario, univers de classement | F17 |
| Provenance | source_id, producteur, licence vérifiée, URL, dates, empreinte, transformations | F21/F19 |

Ne pas faire évoluer subrepticement v0.2 : proposer version, exemple, migration, règle des valeurs absentes et test de compatibilité. Le site peut avoir un modèle de vue interne sans modifier les données sources.

## Architecture de code décidée le 8 novembre

Site statique TypeScript strict, Vite, Leaflet stable 1.9.4, CSS natif à variables. Tests unitaires Vitest et parcours Playwright. Le Python existant conserve préparation et calculs. Versions compatibles et lockfile vérifiés à l’étape 1 ; contrats exécutables à l’étape 2. Le choix ne nécessite pas de serveur applicatif permanent.

Arborescence créée dans `05_application/` : voir [ARBORESCENCE.md](ARBORESCENCE.md) et `05_application/structure.json`. Les 19 dossiers `src/features/fxx/` sont réservés, non implémentés. Les exports réels `data/` restent propriété L2–L4/C1 ; `public/data/` reçoit une copie générée de distribution. Toute modification de pile ultérieure est justifiée par une décision technique dédiée et ses impacts.

Interfaces à formaliser à l’étape 2 (C0) : charger un DatasetVersion ; sélectionner objet/scénario par ID ; retourner les IDs filtrés ; surligner un ensemble ; cadrer une emprise ; lire les métriques et leur provenance ; construire un ExportScope (`selection` ou `filtered`). Un état partagé unique évite que carte, liste et export divergent. Chaque interface a gestion d’erreur, nullabilité et exemple minimal.

## Règles transversales d’acceptation

- Présence 2016 ≠ état de terrain actuel ; millésime ≠ date de récupération.
- null, zéro, liste vide, couche indisponible et échec de chargement sont distincts.
- Pas d’indicateur ou poids inventé pour remplir l’interface ; données fictives signalées durablement.
- Longueurs/surfaces sans doubles comptes ; règles des lignes traversantes et mailles de bord explicites.
- Aucun gain global formé par somme de scénarios isolés ; aucun écran F27 réintroduit.
- Clavier, focus visible, contrôle nommé, liste alternative à la carte et légende non limitée à la couleur.
- Chargements et couches facultatives indépendants ; échec d’un fond distant non bloquant.
- Mesure du poids et du temps après build réel ; aucun objectif chiffré annoncé comme atteint sans preuve.

## Décisions scientifiques encore ouvertes

D01 : [influence structurelle des paires de bois, choisie par C0 après délégation de Rayan](DECISION_D01.md) ; formule et dénominateur distincts de dPC, aucune validation biologique implicite. D02 : [validation descriptive du 9 novembre](DECISION_D02.md), catégories et anomalies fixées ; seuils d’appariement automatique non validés. D03 : variantes et paramètres justifiés, distinction précision géométrique/dispersion. Les IA peuvent préparer les expériences et proposer des solutions ; elles n’attribuent pas à l’équipe un choix non confirmé. Une fonction dépendante reste indisponible sur données réelles pendant la décision, mais les autres lots continuent.

## Complément C1 réel — 9 novembre 2026

La règle d’entrée des candidats au catalogue avant scénario ci-dessus s’applique aux scénarios du **cœur v0.2**. L’extension additive `restaurations` 1.0 référence des objets du produit `candidats` 1.0 : identités, gain, longueur et paramètres contrôlés, sans les insérer dans le catalogue 2016. `metadata.indicateur`/`dpc` restent null. Métrique propre : paires de bois reliées, référence D01 exacte ; anciens consommateurs préservés. Contrat et validations : [README applicatif des contrats](../../05_application/contracts/README.md), production : [C1](../../04_pipeline/c1/README.md). D03 fixe maintenant la règle de raccord et ses résultats réels ; aucun poids de bois ni dispersion biologique ajouté.
