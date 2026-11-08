# Datathon Normandie 2026 — Haies et biodiversité

> **Développement du MVP et reprise par une autre IA : [DEMARRER_ICI.md](DEMARRER_ICI.md).** **[Ordre des 18 étapes](docs/mvp/ORDRE_DEVELOPPEMENT.md)** · [Design](docs/mvp/DESIGN.md) · [Arborescence](docs/mvp/ARBORESCENCE.md). 19 spécifications, missions de code et skills requis : [dossier de conception](docs/mvp/README.md).

> **Quelles haies ont le plus d'impact sur la biodiversité normande, et où les préserver ou les restaurer en priorité ?**

Équipe de 4, Datathon Normandie 2026 (thème : biodiversité et environnement × impact des activités humaines).
Livrables : jeudi 12/11/2026 à 12h (date retenue, à confirmer : règlement et slides se contredisent). Jury : lundi 23/11/2026, Hôtel de Région, Rouen (pitch 5 min + 5 min de questions).

## État au 08/11/2026
- Sujet choisi par l'équipe (Google Doc « Datathon », propriétaire Rayan) : 9 critères posés, objectif de travail = établir les critères d'une haie « bien placée ».
- Territoire pilote : candidat = Natura 2000 sud Pays d'Auge FR2502014 (jeu H11), **non confirmé par l'équipe**.
- **Socle de données préparé par Rayan** (intégré le 08/11) : 19 couches en Lambert-93 sur le pilote + ≈ 2 km de marge (H11 1947/2010/2016, haies, forêt, routes, rail, bâti, hydrographie IGN, MOS Orne, zones humides, grain bocager, habitats, SRCE), licences Ouverte 2.0 lues, contrôles et reproduction documentés. Les fichiers (≈ 1 Go) sont chez Rayan ; ils se reconstituent avec `03_scripts/` (voir **`GUIDE_SOCLE.md`**).
- Aucun graphe, profil écologique ni indicateur calculé.

![Carte de contrôle du socle](04_controles/carte_controle.png)

## Où lire quoi
| Dossier / fichier | Contenu |
|---|---|
| `00_PROJET_HAIES_reference.md` | **À lire en premier** : problématique, 9 critères, périmètre, méthode, décisions ouvertes, calendrier |
| `DATATHON_2026_journal_decisions.md` | Journal daté de chaque décision, contrainte ou information (seule mémoire du projet) |
| `GUIDE_SOCLE.md` | Mode d'emploi du socle de données : quel fichier pour quel besoin, commandes pour tout reconstituer |
| `01_reglement_et_cadrage/` | Règlement, slides de lancement, descriptif, catalogue officiel des données, audit des règles |
| `02_donnees/` | Registres (`05_registre_haies.md` = candidats, `06_registre_socle_recu.md` = reçus), `registre_telechargements.json` (URL, dates, SHA-256), dictionnaire des champs, liste D01–D49, outils d'exploration ; arborescence dans `LISEZMOI_arborescence_donnees.md` |
| `03_methode_et_veille/` | Critères d'une haie bien placée, contrôle H11, contexte biodiversité, outils et types de MVP |
| `03_scripts/` | Chaîne du socle : `telecharger.py`, `preparer_socle.py`, `harmoniser.py`, `documenter.py`, `controler_couverture.py` |
| `04_controles/` | Résultats des contrôles du socle (rapports, audits JSON, cartes) |
| `05_application/`, `06_livrables/` | Site statique de démonstration ; pièces à remettre (code, **données utilisées**, présentation) |

### Installer et reconstituer le socle
```bash
python3 -m venv .venv && source .venv/bin/activate
python -m pip install -r requirements.txt
python 03_scripts/telecharger.py --actualiser
python 03_scripts/preparer_socle.py && python 03_scripts/harmoniser.py
python 03_scripts/documenter.py && python 03_scripts/controler_couverture.py
```
Prévoir ≈ 1 Go de stockage local. Détails et limites : `GUIDE_SOCLE.md`.

## Règles du projet
1. **Open data uniquement, aucune donnée personnelle.** Licence lue pour chaque jeu avant usage, et si possible redistribuable (le règlement §4 demande de remettre les données utilisées avec le code).
2. **Un registre des sources à jour** : producteur, URL, licence, date, champs conservés (`02_donnees/05_registre_haies.md`, `02_donnees/06_registre_socle_recu.md`, `02_donnees/registre_telechargements.json`).
3. **Fait / Inférence / Reco / Non vérifié** : toujours distinguer. Ne jamais dire qu'un fichier a été lu ou testé s'il ne l'a pas été.
4. **Sobriété numérique = critère noté** : solution légère (site statique, formats compacts), poids mesuré avant d'être annoncé.
5. **MVP qui marche en démo (90 secondes)** avant toute ambition.
6. **Une ligne datée dans le journal** pour chaque décision ou information nouvelle.

## Travailler avec son IA
Chaque membre utilise l'IA de son choix. `AGENTS.md` (Codex et autres) et `CLAUDE.md` (Claude) donnent les mêmes consignes : lire `00_PROJET_HAIES_reference.md`, respecter les règles ci-dessus, committer par petits changements avec un message clair, **mettre à jour le journal dans le même commit** que le changement concerné, ne jamais committer de secret. Une IA sans accès au dépôt : lui donner `00_PROJET_HAIES_reference.md`, la fin du journal et les fichiers utiles, puis reporter ses résultats dans le dépôt.
