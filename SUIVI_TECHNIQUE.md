> Mémoire du travail de préparation importé de Yann-ensi/Datathon-2026. Pour le cadrage commun de cette organisation, lire d’abord `00_PROJET_HAIES_reference.md` et `DATATHON_2026_journal_decisions.md`. Les liens de l’ancien dépôt sont conservés comme provenance.

# Mémoire technique partagée — Datathon2026

Dernière mise à jour : 2026-11-08, par Codex. Données et contrôles de référence acquis le 7 novembre.

## État actuel

Problématique retenue : « Quelles haies ont le plus d'impact sur la biodiversité normande, et où les préserver ou les restaurer en priorité ? » Le pilote candidat est FR2502014, Bocages et vergers du sud Pays d'Auge. Ce socle prépare des analyses de connectivité potentielle ; aucun impact biologique, profil écologique, graphe ou score n'est validé.

**19 couches de travail préparées et contrôlées localement**, EPSG:2154 : six H11 historiques ; haies, forêt, routes, rail, bâtiments, hydrographie IGN ; MOS Orne et sélection des vergers hautes tiges ; site officiel ; zones humides ; grain bocager ; habitats voisins ; corridors SRCE.

Le dépôt contient les scripts, manifestes, dictionnaires, rapports et cartes. Les bruts et GeoPackages volumineux restent hors Git ; le guide permet de les reconstituer. Aucun export ODIN ni donnée naturaliste personnelle/sensible inclus.

Entrées : [GUIDE_SOCLE.md](GUIDE_SOCLE.md), [registre](02_donnees/REGISTRE.md), [contrôles](04_controles/RESULTATS_CONTROLES.md). Le registre remplace les anciens statuts exploratoires des documents de cadrage.

## Environnement et arborescence

- Python 3.9.6 exécuté ; dépendances fixées dans requirements.txt ; GDAL 3.10.3, GEOS 3.11.4, PROJ 9.3.0.
- `03_scripts/telecharger.py` : récupération selon manifeste, pagination WFS, empreintes, refus d'écraser, option --actualiser pour nouveaux clichés.
- `preparer_socle.py` : H11, cartes, dictionnaire et contrôles.
- `harmoniser.py` : sélection, projection, identifiants, réparations tracées, découpage régional, sélection vergers.
- `documenter.py`, `controler_couverture.py` : inventaires et contrôle spatial/attributaire.
- `02_donnees/brut/` et `preparees/` générés localement. `04_controles/` partage les contrôles de la session de référence.
- Pas de stack applicative ni de serveur créé.

## Décisions et faits vérifiés

| Date | Décision / résultat | Raison ou limite |
|---|---|---|
| 2026-10-13 | Utiliser ce suivi comme mémoire commune ; AGENTS.md et CLAUDE.md comme entrées | Préserver le travail des deux assistants. |
| 2026-11-07 | Limiter la préparation au pilote et à une marge technique ≈2 km | Priorité utilisateur à une démonstration exploitable ; les anciennes listes « toute Normandie » restent des pistes, pas l'étendue de ce téléchargement. |
| 2026-11-07 | Garder les objets WFS entiers ; découper les archives régionales | Conserver la traçabilité ; marge non assimilée à une dispersion. |
| 2026-11-07 | Garder toutes les catégories H11 et les dates brutes | CR/ZB ne sont pas des haies ordinaires ; 0, vides et années 2000/2012 ne sont pas normalisés arbitrairement. |
| 2026-11-07 | Utiliser explicitement BDTOPO_V3:haie, référencé sur la fiche BD Haie | Ne pas inventer une certification de version BD Haie V2. |
| 2026-11-07 | MOS Orne retrouvé et licence LO2 lue sur sa fiche exacte | Couverture du pilote 100 %, 567 objets vergers hautes tiges dans l'emprise élargie. |
| 2026-11-07 | Habitats détaillés gardés comme contexte de voisinage | Leur couverture du pilote n'est que 0,00455 % ; 357 géométries répétées conservées. |
| 2026-11-07 | GitHub : branche donnees/socle-pilote-20261107 depuis bc67dd5 | Dépôt privé examiné avant ajouts, pas de fusion main ; connecteur sans accès au dépôt, Git local opérationnel. |

## Vérifications réalisées

- 43 fichiers H11 copiés identiques par SHA-256 aux reçus. Archive officielle récupérée : 42 fichiers individuels identiques ; XML général actualisé sur le portail.
- Six H11 : aucune géométrie invalide, vide, ni doublon exact normalisé. Ancien doublon approximatif lié à l'arrondi non supprimé.
- 13 manifestes d'acquisition, dont sept WFS avec 37 pages et contrôles des totaux.
- Réparations dans les copies : 245 objets MOS, 1 zone humide ; retrait signalé d'un résidu linéaire MOS. Les 2 réparations de la sélection vergers sont comprises dans les 245.
- Les 19 copies sont lisibles, en EPSG:2154, avec identifiants uniques/non nuls ; validité, géométries vides/nulles et couverture contrôlées.
- Reproduction indépendante : téléchargement H11 et rail WFS ; six couches historiques préparées dans un dossier neuf ; géométries et attributs identiques, ainsi que les 91 objets du rail.
- Cartes rendues et inspectées. Détails machine dans audit_H11.json, audit_complements.json, couverture_et_dates.json, reproductibilite.json.
- Les contrôles simples ne valident pas la topologie, les observations, la temporalité écologique ou l'effet biologique.

## Blocages et prochaines étapes

1. ODIN professionnel : authentification nécessaire dans la session testée. Export, licence par jeu, champs et observateurs non vérifiés. Aucun compte créé ni aucune permission modifiée.
2. Qualité des haies : hauteur/largeur IGN entièrement vides localement ; pas d'inventaire ouvert contrôlé d'âge/cavités/gestion des arbres. Les vergers MOS ne comblent pas cette lacune.
3. Définir le profil écologique avant toute distance ou résistance ; ne pas convertir les valeurs proposées dans les documents en paramètres validés.
4. Contrôler la topologie et les franchissements, interpréter les années H11, rapprocher les millésimes et tester les effets de bord avant scénarios.
5. Pour reproduire un nouvel état, utiliser les scripts puis relire les contrôles : les WFS vivants peuvent changer. Pour répéter exactement un ancien état, conserver son brut et son manifeste.

## Journal des sessions

### 2026-11-08 — Codex : finalisation et partage

- [Pull request n°1](https://github.com/Yann-ensi/Datathon-2026/pull/1) ouverte sur `donnees/socle-pilote-20261107`, sans fusion dans main. Branche publiée par Git ; connecteur GitHub en 404 pour ce dépôt privé, création de PR par la session Chrome autorisée.
- Google Docs « Datathon » : dernier répertoire remplacé par l'état contrôlé et les liens d'équipe ; enregistrement Drive et préservation intégrale des sections précédentes vérifiés. Suivi local actualisé.
- Registre clarifié sur la couverture presque nulle des habitats détaillés et liens des pistes non téléchargées conservés. Horodatage des futurs inventaires généré à l'exécution, au lieu d'une date fixe.
- Vérifications finales : références distantes de la branche/PR, main inchangée, cohérence des fichiers publiés et absence de secrets/chemins personnels dans les ajouts. Les essais de reproduction et contrôles du 7 novembre restent ceux décrits ci-dessus.

### 2026-11-07 — Codex

- Mission : constituer, contrôler et documenter un socle réellement exploitable ; préparer branche et pull request sans modifier main.
- Ajouts : guide, registre, provenance des licences, dictionnaires, scripts de récupération/préparation/contrôle, 2 cartes et rapports ; README et exclusions Git actualisés.
- Résultat local : 19 couches prêtes pour exploration structurelle, limites écologiques et d'accès explicites.
- Vérifications : contrôles géométriques et attributaires, pagination et empreintes, couverture officielle, essai de reproduction indépendant.
- Pas de téléchargement naturaliste sensible, contact à un tiers, création de compte, changement de permissions ou calcul de score.

### 2026-10-13 — Codex

- Demande : créer le dépôt GitHub, un README et une mémoire technique commune avec Claude Pro.
- Réalisation : préparation de la documentation et des instructions de reprise.
- Limite : aucun contenu applicatif existant à documenter. Dépôt distant créé via le navigateur. Le push HTTPS local nécessite une authentification ; publication via le navigateur.

<!-- Pour chaque nouvelle session : date et assistant ; tâche ; changements et fichiers ; décisions ; vérifications avec résultats ; limites ; prochaines actions. Mettre aussi à jour les sections d'état ci-dessus. -->

