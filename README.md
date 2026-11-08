# Datathon Normandie 2026 — Haies et biodiversité

> **Quelles haies ont le plus d'impact sur la biodiversité normande, et où les préserver ou les restaurer en priorité ?**

Équipe de 4, Datathon Normandie 2026 (thème : biodiversité et environnement × impact des activités humaines).
Livrables : jeudi 12/11/2026 à 12h (date retenue, à confirmer : règlement et slides se contredisent). Jury : lundi 23/11/2026, Hôtel de Région, Rouen (pitch 5 min + 5 min de questions).

## Socle de données partagé — 8 novembre 2026

Les livrables préparés dans `Yann-ensi/Datathon-2026` sont réunis ici avec les travaux de cadrage de l'équipe. **Commencer par [GUIDE_SOCLE.md](GUIDE_SOCLE.md)**, puis [le registre contrôlé](02_donnees/REGISTRE.md) et [les résultats](04_controles/RESULTATS_CONTROLES.md).

19 couches ont été préparées et contrôlées localement chez Rayan. Ce dépôt contient les scripts, manifestes, dictionnaires et cartes pour les reconstituer. Les gros fichiers et les six shapefiles H11 ne sont pas inclus dans ce transfert documentaire ; leurs téléchargements et empreintes sont fournis. Aucun graphe ni classement écologique n'est encore validé.

Les fichiers de cadrage et les scripts de Marius sont conservés. La procédure du socle est dans `03_scripts/` ; les outils exploratoires antérieurs restent dans `02_donnees/` et `03_methode_et_veille/`.

![Carte de contrôle du socle](04_controles/carte_controle.png)

## Où lire quoi
| Dossier / fichier | Contenu |
|---|---|
| `00_PROJET_HAIES_reference.md` | **À lire en premier** : problématique, 9 critères, périmètre, méthode, décisions ouvertes, calendrier |
| `DATATHON_2026_journal_decisions.md` | Journal daté de chaque décision, contrainte ou information |
| `01_reglement_et_cadrage/` | Règlement, slides de lancement, descriptif, catalogue officiel des données, audit des règles |
| `02_donnees/` | Registre des sources (`05_registre_haies.md`), liste de téléchargement, scripts (`chercher.py`, `telecharger.py`, `profil_donnees.py`), `brut/` pour les fichiers d'origine |
| `03_methode_et_veille/` | Critères d'une haie bien placée, contrôle H11, contexte biodiversité, outils et types de MVP |

## Règles du projet
1. **Open data uniquement, aucune donnée personnelle.** Licence lue pour chaque jeu avant usage, et si possible redistribuable (le règlement §4 demande de remettre les données utilisées avec le code).
2. **Un registre des sources à jour** : producteur, URL, licence, date, champs conservés (`02_donnees/05_registre_haies.md`, `registre_telechargements.csv`).
3. **Fait / Inférence / Reco / Non vérifié** : toujours distinguer. Ne jamais dire qu'un fichier a été lu ou testé s'il ne l'a pas été.
4. **Sobriété numérique = critère noté** : solution légère (site statique, formats compacts), poids mesuré avant d'être annoncé.
5. **MVP qui marche en démo (90 secondes)** avant toute ambition.
6. **Une ligne datée dans le journal** pour chaque décision ou information nouvelle.

## Travailler avec son IA
Chaque membre utilise l'IA de son choix. `AGENTS.md` (Codex et autres) et `CLAUDE.md` (Claude) donnent les mêmes consignes : lire `00_PROJET_HAIES_reference.md`, respecter les règles ci-dessus, committer par petits changements avec un message clair, ne jamais committer de secret.
