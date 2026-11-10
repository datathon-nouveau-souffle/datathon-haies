# Haies du bocage — Datathon Normandie 2026

Une application locale pour explorer le réseau de haies du sud Pays d’Auge, son historique et des scénarios de restauration précalculés. Le diagnostic décrit des connexions physiques potentielles ; il ne prouve pas un effet biologique ni la faisabilité de travaux.

## Télécharger et ouvrir l’application

**[Télécharger le livrable final prêt à utiliser (ZIP)](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/download/mvp-final-2026-11-10/haies-livraison-90f28488793d.zip)** · [Page de la release](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/mvp-final-2026-11-10)

1. Décompresser `haies-livraison-90f28488793d.zip`.
2. Dans le dossier obtenu, décompresser **`haies-local-859c735c214d.zip`**.
3. Dans ce second dossier, ouvrir un terminal et lancer `python3 demarrer.py` (Python 3 requis).
4. Ouvrir **http://127.0.0.1:8000** et laisser le terminal ouvert pendant la consultation.

Les routes et l’hydrographie s’activent dans **Couches de contexte**. Pour consulter après coupure du réseau, préparer explicitement la copie complète depuis **Consulter hors connexion**. Le fond IGN distant reste facultatif. L’application n’est pas hébergée sur GitHub Pages.

La release du **10 novembre 2026** est figée au [commit `90f2848`](https://github.com/datathon-nouveau-souffle/datathon-haies/tree/90f28488793d2bf99ec24bbd373deecd618e214a). Le ZIP de release contient l’application, le code source, les données utilisées, les licences et les preuves de contrôle. Le bouton GitHub « Download ZIP » télécharge seulement le dépôt source.

## Choisir son parcours

| Besoin | Point d’entrée |
|---|---|
| Utiliser le livrable | [Instructions et contenu du paquet](06_livrables/LIRE_MOI.md) |
| Développer ou vérifier l’application | [Guide développeur](GUIDE_PROJET.md#developper) |
| Reproduire les données et les calculs | [Guide de reproduction](GUIDE_PROJET.md#reproduire) |
| Reprendre les travaux et connaître l’état courant | [Reprise unique](GUIDE_PROJET.md#etat) |
| Comprendre les choix et les limites | [Décisions D01](docs/mvp/DECISION_D01.md), [D02](docs/mvp/DECISION_D02.md), [D03](docs/mvp/DECISION_D03.md) |
| Retrouver les documents anciens | [Index historique et preuves](GUIDE_PROJET.md#historique) |

## Organisation du dépôt

| Emplacement | Rôle |
|---|---|
| `01_reglement_et_cadrage/` | Sources officielles et cadrage initial, datés |
| `02_donnees/` | Registres, provenance, licences et catalogue des sources ; bruts volumineux reconstitués localement |
| `03_scripts/`, `04_controles/` | Préparation et contrôles du socle reçu |
| `03_methode_et_veille/` | Recherches et premiers essais méthodologiques, conservés comme historiques |
| `04_pipeline/` | Calculs hors navigateur, produits de référence et instructions par module |
| `05_application/` | Application, contrats, tests et données compactes utilisées |
| `06_livrables/` | Instructions et assemblage des paquets ; ZIP distribués dans les releases |
| `docs/` | Guides de lecture ; `docs/mvp/` conserve les spécifications, décisions, recette et audit |
| `DATATHON_2026_journal_decisions.md` | Journal chronologique unique, sans réécriture des décisions passées |

## Périmètre et licences

Référence H11 **2016**, consultation historique 1947/2010/2016, priorités structurelles, candidats à examiner et 13 scénarios isolés à gain positif. Ne pas sommer leurs gains. Le classement est sensible aux raccords selon D03. Les champs `dpc` et `metadata.indicateur` restent nuls ; les métriques structurelles sont déclarées séparément. Les repères routes/eau ne participent pas aux calculs.

Le réseau H11 entier et les statistiques découpées au périmètre officiel sont deux univers distincts. Toutes les bases recensées ne sont pas des entrées du calcul : [traçabilité et exclusions](docs/mvp/audit/UTILISATION_DONNEES.md).

Code du projet : [MIT](LICENSE). Données et composants : [licences distinctes](06_livrables/LICENCES.md). La réussite des tests ne constitue pas une validation écologique ou de terrain.

Les anciens textes du README restent accessibles dans [la version publiée](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/90f28488793d2bf99ec24bbd373deecd618e214a/README.md). Le désaccord de dates entre règlement et slides est conservé dans [l’audit du cadrage](01_reglement_et_cadrage/01_contexte_regles_audit.md), sans arbitrage ajouté ici.
