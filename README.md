# Datathon Normandie 2026 — Haies et biodiversité

## Pour développer le MVP : commencer ici

**Utiliser H11 / Natura 2000 FR2502014 dans l’Orne, sur le périmètre officiel de 215,11 km², avec les haies et boisements de 2016.**

**[PÉRIMÈTRE, FICHIERS ET CONSIGNES MODÈLE / CARTE → MVP_PERIMETRE.md](MVP_PERIMETRE.md)**

[Kit de départ de 1,12 Mo : deux couches H11 2016 + contour + provenance](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/download/donnees-regionales-2026-11-08/MVP_H11_2016_minimal_sources_20261108.zip). Calculs en EPSG:2154 ; exports de la carte en EPSG:4326. Le MOS 2015–2016 est un contexte facultatif déjà dans le socle.

**Collecte régionale suspendue.** Les [24 archives reçues, licences et limites](02_donnees/collecte_regionale/README.md) restent une réserve ; elles ne sont pas toutes nécessaires au MVP.

> **Quelles haies ont le plus d'impact sur la biodiversité normande, et où les préserver ou les restaurer en priorité ?**

Équipe de 4, Datathon Normandie 2026 (thème : biodiversité et environnement × impact des activités humaines).
Livrables : jeudi 12/11/2026 à 12h (date retenue, à confirmer : règlement et slides se contredisent). Jury : lundi 23/11/2026, Hôtel de Région, Rouen (pitch 5 min + 5 min de questions).

## État au 08/11/2026
- Sujet choisi par l'équipe (Google Doc « Datathon », propriétaire Rayan) : 9 critères posés, objectif de travail = établir les critères d'une haie « bien placée ».
- Périmètre de travail MVP : **H11 / FR2502014, état 2016 et boisements**, conformément au démarrage confirmé par Rayan et au cadrage demandé par Yann. [Consignes exactes pour les autres lots](MVP_PERIMETRE.md). Profil écologique, tolérance et indicateur restent à valider.
- **Socle préparé par Rayan** : 19 couches documentées sur le pilote et son contexte disponible, contrôles et reproduction dans `GUIDE_SOCLE.md`. [Bruts reçus et vérifiés depuis sa Release](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/socle-brut-2026-11-07) ; le petit kit ci-dessus suffit pour les deux sources de départ. Les haies historiques ne sont pas supposées couvrir automatiquement toute la marge technique.
- Cette livraison fournit les données et le cadrage ; réseau, indicateur et scénarios doivent être documentés et contrôlés dans les lots de calcul.

![Carte de contrôle du socle](04_controles/carte_controle.png)

## Où lire quoi
| Dossier / fichier | Contenu |
|---|---|
| `MVP_PERIMETRE.md` | **Pour développer le modèle et la carte** : périmètre retenu, millésime, kit minimal, projections et limites |
| `00_PROJET_HAIES_reference.md` | **À lire en premier** : problématique, 9 critères, périmètre, méthode, décisions ouvertes, calendrier |
| `DATATHON_2026_journal_decisions.md` | Journal daté de chaque décision, contrainte ou information (seule mémoire du projet) |
| `GUIDE_SOCLE.md` | Mode d'emploi du socle de données : quel fichier pour quel besoin, commandes pour tout reconstituer |
| `01_reglement_et_cadrage/` | Règlement, slides de lancement, descriptif, catalogue officiel des données, audit des règles |
| `02_donnees/` | Registres (`05_registre_haies.md` = candidats, `06_registre_socle_recu.md` = reçus), `registre_telechargements.json` (URL, dates, SHA-256), dictionnaire des champs, liste D01–D49, outils d'exploration ; arborescence dans `LISEZMOI_arborescence_donnees.md` |
| `03_methode_et_veille/` | Critères d'une haie bien placée, contrôle H11, contexte biodiversité, outils et types de MVP |
| `03_scripts/` | Chaîne du socle : `telecharger.py`, `preparer_socle.py`, `harmoniser.py`, `documenter.py`, `controler_couverture.py` |
| `04_controles/` | Résultats des contrôles du socle (rapports, audits JSON, cartes) |
| `05_application/`, `06_livrables/` | Site statique de démonstration ; pièces à remettre (code, **données utilisées**, présentation) |

### Reconstituer tout le socle (optionnel ; le kit MVP est accessible ci-dessus)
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
