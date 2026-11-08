# MVP — décisions et contrats entre lots

8 novembre 2026. Document opérationnel initial ; décisions non prises indiquées explicitement.

## L0 — décisions communes

- **Confirmé par Rayan le 8 novembre :** première démonstration sur H11 2016 et ses zones boisées ; commencer par la structure physique du réseau.
- Profil d'espèce, distance de dispersion et dPC : **à valider**, aucun poids de score par défaut.
- Tolérance de raccord : à justifier après examen des contacts et écarts ; distinguer raccord géométrique et dispersion écologique.
- Les CR/ZB et l'interprétation des dates historiques doivent être documentés avant leur emploi dans les scénarios.
- Collecte régionale D01–D49 menée par Yann en parallèle du MVP, arrêt mardi 10 novembre au soir. Les contrôles et le paquet figé continuent ensuite.
- Dépôt de référence : cette organisation. PR n°1 intégrée ; PR n°4 fermée comme doublon. Les PR n°2 (pipeline fictif) et n°3 (index) restent à examiner, sans les assimiler à des résultats validés sur H11.

## Formats d'échange v0.1

Calculs métriques en EPSG:2154. GeoJSON destinés au site en EPSG:4326, coordonnées longitude/latitude. Ne pas mesurer les longueurs sur les GeoJSON du site.

| Fichier produit | Contrat minimal | Producteur / lecteur |
|---|---|---|
| `04_pipeline/sorties/reseau.gpkg` | Géométries métriques, identifiants uniques, clé vers la source, version des paramètres ; représentation du graphe documentée | L2 → L3/L4 |
| `05_application/data/troncons.geojson` | FeatureCollection de lignes ; `id` texte, `longueur_m` nombre, `composante_id` texte ou null, `dpc` nombre ou null | L2/L3 → L5 |
| `05_application/data/scenarios.json` | `schema_version`, liste `scenarios` : `id`, `type` retrait/restauration, `troncons_ids`, `longueur_m`, `indicateur_avant`, `indicateur_apres`, `unite`, `statut` | L4 → L5 |
| `05_application/data/metadata.json` | `schema_version`, `fictif`, `millesime`, `source`, `projection_calcul`, `parametres`, `indicateur`, `limites` | L2–L4 → L5/L6 |

`dpc=null` signifie non calculé/non validé ; zéro est réservé à un résultat réellement calculé. Unité de dPC : pourcentage seulement si sa définition retenue le prévoit. Un indicateur structurel différent reçoit son propre nom et son unité. Ne pas remplir les champs avec des valeurs écologiques inventées.

Les données fictives sont marquées `fictif=true` et affichées comme telles. L5 peut développer son lecteur avec ce contrat ; toute modification du contrat est discutée et versionnée avant de modifier les consommateurs.

## Lots, dépendances et périmètres d'écriture

| Lot | Responsable proposé | Écriture autorisée | Dépendance / critère de fin |
|---|---|---|---|
| L0 décisions | Équipe | Ce fichier | Base H11 confirmée ; profil/indicateur encore ouverts |
| L1 données | Yann | `02_donnees/` | Archive reçue, empreintes vérifiées, registre renseigné ; collecte régionale tracée |
| L2 réseau | Rayan | `04_pipeline/` + exports de contrat dans `05_application/data/` | Revue de la PR n°2, réseau H11 structurel reproductible, contacts et tolérances documentés |
| L3 indicateur | Rayan | `04_pipeline/` + mêmes exports | Après L2 et choix de méthode ; trois cas et sensibilité vérifiés |
| L4 scénarios | Rayan | `04_pipeline/` + mêmes exports | Après L3 ; scénarios précalculés avec hypothèses et limites |
| L5 site | Marius | `05_application/`, sauf exports réels réservés L2–L4 | Peut commencer avec fixtures ; lecture du contrat et démo 90 secondes |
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
