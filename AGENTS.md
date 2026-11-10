# Consignes pour les assistants IA (Datathon Normandie 2026, projet haies)

Langue : français, direct, concis, structuré, avec exemples concrets.

## Avant de répondre ou de modifier quoi que ce soit
- Lire `00_PROJET_HAIES_reference.md` (problématique, critères, décisions ouvertes), puis le journal `DATATHON_2026_journal_decisions.md`.
- Pour les données du pilote : lire `GUIDE_SOCLE.md` (quel fichier pour quel besoin, commandes de reconstitution).
- Sur le règlement, les dates ou les données : lire les fichiers de `01_reglement_et_cadrage/` et le registre `02_donnees/05_registre_haies.md`. En cas de contradiction règlement / slides, la signaler sans trancher.

## Règles
1. Le sujet est arrêté par l'équipe. Ne pas proposer de nouveau sujet ni de nouvel angle sans demande explicite d'un membre. Aider sur la méthode, la vérification et l'exécution.
2. Données : open data uniquement, aucune donnée personnelle (noms d'observateurs à supprimer), licence vérifiée pour chaque jeu, redistribuable si possible. Ne jamais dire qu'un jeu est utilisable sans licence lue. Tenir à jour `02_donnees/05_registre_haies.md` (jeux candidats), `02_donnees/06_registre_socle_recu.md` (jeux reçus et contrôlés) et `02_donnees/registre_telechargements.json` (manifestes : URL, dates, SHA-256). Avant un calcul, lire `02_donnees/CHAMPS_UTILISATION.md`.
3. Distinguer Fait officiel, Inférence, Reco, Non vérifié. Ne jamais prétendre avoir lu, téléchargé ou testé un fichier non ouvert ; dire ce qui est testé et ce qui ne l'est pas.
4. Sobriété numérique (critère noté) : privilégier site statique et formats compacts ; chiffrer le poids après mesure.
5. MVP démontrable en 90 secondes avant toute ambition.
6. Chaque décision, contrainte ou information nouvelle : ajouter une ligne datée au journal.

## Git
- Petits commits, message clair en français. Mettre à jour le journal dans le même commit que le changement concerné. Un seul journal : pas de second fichier de suivi. Ne jamais committer de secret, de jeton ni de donnée personnelle.
- Fichiers de données volumineux : demander avant de les committer. Les bruts et GeoPackages se reconstituent avec `03_scripts/` ; ne jamais écraser un brut existant (`telecharger.py` refuse de le faire).

## Application MVP — entrée de reprise

Pour concevoir, coder ou reprendre l’application, lire le [guide unique](GUIDE_PROJET.md), en particulier son [état courant](GUIDE_PROJET.md#etat), puis la mission utile. Les 19 fiches retenues et la matrice des skills sont dans [docs/mvp/README.md](docs/mvp/README.md). F11/F14/F16/F20 et F25–F32 exclues ; F23 reportée. Respecter le journal unique ; L’état courant est dans le guide ; le journal reste le seul historique des décisions. Les contrats/sciences restent à vérifier selon les décisions ouvertes.

Le plan [ORDRE_DEVELOPPEMENT](docs/mvp/ORDRE_DEVELOPPEMENT.md) fixe 18 étapes. Exécuter uniquement l’étape demandée par Rayan ; vérifier, mettre à jour journal/reprise/état puis attendre sa demande suivante. Le design sobre et les frontières d’architecture sont documentés dans docs/mvp/.
