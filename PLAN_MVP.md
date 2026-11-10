# MVP — décisions et contrats entre lots

> **Statut de lecture — 10 novembre 2026.** Plan initial du 8 novembre 2026, conservé pour traçabilité. Pour la version publiée et les décisions ultérieures, lire [REPRISE](GUIDE_PROJET.md#etat).

8 novembre 2026. Document opérationnel initial ; décisions non prises indiquées explicitement.

## L0 — décisions communes

- **Confirmé par Rayan le 8 novembre :** première démonstration sur H11 2016 et ses zones boisées ; commencer par la structure physique du réseau.
- Profil d'espèce, distance de dispersion et dPC : **à valider**, aucun poids de score par défaut.
- Tolérance de raccord : à justifier après examen des contacts et écarts ; distinguer raccord géométrique et dispersion écologique.
- Les CR/ZB et l'interprétation des dates historiques doivent être documentés avant leur emploi dans les scénarios.
- Collecte régionale D01–D49 menée par Yann en parallèle du MVP, arrêt mardi 10 novembre au soir. Les contrôles et le paquet figé continuent ensuite.
- Dépôt de référence : cette organisation. PR n°1 intégrée ; PR n°4 fermée comme doublon. Les PR n°2 (pipeline fictif) et n°3 (index) restent à examiner, sans les assimiler à des résultats validés sur H11.

## Formats d'échange v0.2

Version précisée à partir des cinq points et du tableau de Marius transmis par Rayan le 8 novembre. Le document complet local de Marius n'est pas encore poussé. Calculs métriques en EPSG:2154 ; GeoJSON du site en EPSG:4326, longitude/latitude. Fixtures de L5 dans `05_application/fixtures/`, données réelles réservées L2–L4 dans `05_application/data/`.

Un tronçon est pour ce minimal **un objet linéaire source entier**, sans découpe aux croisements. `id=source_uid` est commun au GeoPackage, au catalogue GeoJSON et aux références des scénarios. L'identifiant comprend nom du SHP et numéro d'enregistrement (base zéro), stable pour le cliché reçu ; aucune persistance entre années n'est supposée. Si le réseau est découpé plus tard, créer des identifiants de segments enfants et conserver le parent.

| Fichier | Contrat |
|---|---|
| `04_pipeline/l2/export_minimal/reseau.gpkg` | Copie métrique du minimal L2, avec mêmes identifiants ; commandes reproductibles dans le dossier L2 |
| `05_application/data/troncons.geojson` | id, source_uid, nature (`haie`/`CR`/`ZB`), etat (`existant`/`candidat_restauration`), longueur_m, composante_id (texte ou null), dpc (nombre ou null) |
| `05_application/data/boisements.geojson` | id, surface_m2 ; source_uid et composante_id également disponibles |
| `05_application/data/scenarios.json` | schema_version, scenarios[] : id, type (`retrait`/`restauration`), troncons_ids, longueur_m, indicateur_avant, indicateur_apres, unite, statut |
| `05_application/data/metadata.json` | schema_version, fictif, millesime, source, projection_calcul, parametres (tolerance_raccord_m, dmax_m, parametres_hash), indicateur, limites |

Longueurs/surfaces calculées en 2154 avant export, aucune simplification dans le minimal. `existant` signifie présent dans l'état de référence 2016. Les objets 1947 candidats devront être ajoutés au catalogue avec leur propre source_uid avant qu'un scénario de restauration puisse les référencer. Aucun candidat n'est créé pour remplir artificiellement l'interface.

Pendant L2 : `dpc=null`, `dmax_m=null`, `indicateur=null`, scénarios vides. Zéro est réservé à un résultat réellement calculé. `tolerance_raccord_m=0` décrit le diagnostic de contacts exacts, sans adoption d'un seuil écologique. Le hash des paramètres est le SHA-256 du JSON UTF-8 sans espaces, clés triées, champ hash exclu.

Propositions de convention à relire avec Marius : **un seul indicateur principal** avant/après par scénario ; gain par mètre dérivable ensuite, sans second score implicite. Statuts : `fictif` (fixtures), `calcule` (résultat réellement calculé selon méthode convenue), `non_valide` (proposition ou résultat en attente de revue). Calculé ne signifie pas effet biologique validé. `nature` et `etat` restent deux propriétés distinctes.

Les fixtures portent `fictif=true`. Aucun lot de calcul ne modifie les fixtures ; L5 ne modifie pas les exports réels. Tout changement du contrat est versionné avant modification des consommateurs. Export réel et validateur proposés dans la PR L2 n°15 ; **fusionner la PR n°14 puis la n°15**, en réalignant le journal entre les deux.

## Lots, dépendances et périmètres d'écriture

| Lot | Responsable proposé | Écriture autorisée | Dépendance / critère de fin |
|---|---|---|---|
| L0 décisions | Équipe | Ce fichier | Base H11 confirmée ; profil/indicateur encore ouverts |
| L1 données | Yann | `02_donnees/` | Archive reçue, empreintes vérifiées, registre renseigné ; collecte régionale tracée |
| L2 réseau | Rayan | `04_pipeline/` + exports de contrat dans `05_application/data/` | Revue de la PR n°2, réseau H11 structurel reproductible, contacts et tolérances documentés |
| L3 indicateur | Rayan | `04_pipeline/` + mêmes exports | Après L2 et choix de méthode ; trois cas et sensibilité vérifiés |
| L4 scénarios | Rayan | `04_pipeline/` + mêmes exports | Après L3 ; scénarios précalculés avec hypothèses et limites |
| L5 site | Marius | `05_application/`, sauf exports réels réservés L2–L4 | Peut commencer avec fixtures dans `fixtures/` ; lecture du contrat et démo 90 secondes |
| L6 documentation/remise | Marius | `06_livrables/documentation/` | Peut commencer le squelette ; reproduction indépendante finale et données exactes utilisées |
| L7 pitch | Marius | `06_livrables/pitch/` | Trame possible dès maintenant ; chiffres finaux après validation |

Axel : affectation à convenir avec lui. Les responsabilités sont proposées, pas des notifications ou affectations forcées. L5 et L2–L4 se coordonnent avant toute modification simultanée de `data/`.

## Consignes communes aux IA

Lire `AGENTS.md`, l'issue du lot et les sections de ce fichier citées par l'issue. Puis lire seulement les deux ou trois entrées précisées. Les règles d'AGENTS restent applicables ; une investigation ciblée supplémentaire est permise en cas de dépendance réelle, à expliquer.

Écrire uniquement dans le périmètre du lot, avec **exception explicite pour une ligne dans `DATATHON_2026_journal_decisions.md`**. Ouvrir une branche et une PR ; préciser ce qui a été réellement testé. Ne pas fusionner le travail d'un autre lot sans revue. Les producteurs des exports peuvent écrire les seuls fichiers d'échange listés ci-dessus.

## Livraison des bruts

Le ZIP du cliché du 7 novembre contient `02_donnees/brut/`, les scripts de récupération et leurs manifestes. Extraire dans un dossier neuf puis exécuter `python 03_scripts/telecharger.py --verification`. Les gros fichiers passent par une Release ; les URL sources, licences et empreintes restent au registre. Ce cliché du pilote évite les doublons, mais ne remplace pas la collecte régionale de Yann.

## Liens des lots

- [L0 — issue #6](https://github.com/datathon-nouveau-souffle/datathon-haies/issues/6)
- [L1 — issue #7](https://github.com/datathon-nouveau-souffle/datathon-haies/issues/7)
- [L2 — issue #8](https://github.com/datathon-nouveau-souffle/datathon-haies/issues/8)
- [L3 — issue #9](https://github.com/datathon-nouveau-souffle/datathon-haies/issues/9)
- [L4 — issue #10](https://github.com/datathon-nouveau-souffle/datathon-haies/issues/10)
- [L5 — issue #11](https://github.com/datathon-nouveau-souffle/datathon-haies/issues/11)
- [L6 — issue #12](https://github.com/datathon-nouveau-souffle/datathon-haies/issues/12)
- [L7 — issue #13](https://github.com/datathon-nouveau-souffle/datathon-haies/issues/13)

[Paquet des données brutes pour Yann](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/socle-brut-2026-11-07) : ZIP de 242 274 808 octets, accompagné de son manifeste SHA-256.
