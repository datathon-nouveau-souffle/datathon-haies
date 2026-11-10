# Conception et développement du MVP Haies

**Point courant : [REPRISE.md](../../GUIDE_PROJET.md#etat).** Les spécifications et le processus du 8 novembre sont conservés ; les étapes1–18 et PR40/41 sont désormais fusionnées. Pour utiliser la version publiée, lire le [README principal](../../README.md). Les missions et fiches ne constituent pas de nouveaux mandats.

## Périmètre décidé par Rayan

19 fonctionnalités retenues. F11, F14, F16, F20 et F25 à F32 exclues ; F23 reportée. Ne pas réintroduire ces fonctions dans une sous-tâche. Le pilote est H11 sud Pays d’Auge, état de référence 2016 avec boisements. La sélection fonctionnelle est acquise ; les hypothèses scientifiques restent distinctes et ouvertes.

## Documents opérationnels

- **[Ordre des 18 étapes](ORDRE_DEVELOPPEMENT.md)** : le parcours séquentiel piloté par Rayan.
- [Arborescence créée](ARBORESCENCE.md) et [direction de design](DESIGN.md).

- [Toutes les fonctionnalités](#fiches-fonctionnelles) : une fiche complète par fonction.
- [Processus entre IA](PROCESSUS_MULTI_IA.md) : lots, dépendances, étapes et passage de relais.
- [Contrats et règles communes](CONTRATS_ET_REGLES.md) : invariants et extensions à décider.
- [État de reprise](../../GUIDE_PROJET.md#etat) : tableau courant, décisions ouvertes et prochain travail.
- [Skills par IA](SKILLS_PAR_IA.md) : sources figées, installation et compatibilité.
- [Missions](missions/README.md) : fiches de mandat des lots C0 à C6.
- [Contrôles de cette livraison](VERIFICATIONS.md) : résultats réellement vérifiés.
- [Journal commun](../../DATATHON_2026_journal_decisions.md) : historique unique du projet.

## Fiches fonctionnelles

| ID | Fonction | Lot de code |
|---|---|---|
| [F01](features/F01.md) | Carte interactive du pilote | C2 |
| [F02](features/F02.md) | Recherche de commune ou de haie | C2 |
| [F03](features/F03.md) | Couches de contexte et croisements | C1/C2 |
| [F04](features/F04.md) | Fiche détaillée d’une haie | C3 |
| [F05](features/F05.md) | Réseau relié à une haie | C1/C2 |
| [F06](features/F06.md) | Tableau de bord du secteur | C1/C2 |
| [F07](features/F07.md) | Historique 1947, 2010 et 2016 | C1/C2 |
| [F08](features/F08.md) | Évolution par maille | C1/C2 |
| [F09](features/F09.md) | Priorités de préservation | C1/C3 |
| [F10](features/F10.md) | Explication de la priorité | C3 |
| [F12](features/F12.md) | Liaisons candidates à la restauration | C1/C3 |
| [F13](features/F13.md) | Scénario précalculé de restauration | C1/C4 |
| [F15](features/F15.md) | Filtres et tris synchronisés | C3 |
| [F17](features/F17.md) | Sensibilité aux hypothèses | C1/C3 |
| [F18](features/F18.md) | Sélection personnelle locale | C5 |
| [F19](features/F19.md) | Export et fiche imprimable | C5 |
| [F21](features/F21.md) | Sources et méthode consultables | C1/C5 |
| [F22](features/F22.md) | Statuts et disponibilité des résultats | C0/C1 |
| [F24](features/F24.md) | Consultation hors connexion | C6 |

## Priorité de lecture

Lire entrée, état de reprise et mission, puis seulement les fiches et contrats utiles. Les règles du dépôt AGENTS et les documents de référence continuent de s’appliquer. Les anciens documents peuvent décrire des états antérieurs : une proposition de méthode n’est jamais convertie en décision de l’équipe par simple copie.
