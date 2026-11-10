# Vérifications de la préparation documentaire

> **Statut de lecture — 10 novembre 2026.** Document historique de préparation du 8 novembre. Les vérifications applicatives ultérieures sont indexées dans [HISTORIQUE](../../GUIDE_PROJET.md#historique) et [REPRISE](../../GUIDE_PROJET.md#etat).

8 novembre 2026 — Codex.

- 19 IDs retenus correspondent exactement aux 19 fichiers de spécification ; toutes les fiches dépassent 300 mots et précisent méthode, travail et contrôles attendus.
- Liens locaux de 37 documents nouveaux contrôlés ; les liens vers les branches GitHub sont des repères externes distincts.
- Quatre SKILL.md métier acceptés par le validateur du skill-creator. Ce contrôle vérifie la structure, pas l’efficacité en situation réelle.
- Huit SKILL.md externes installés localement : empreintes identiques au manifeste figé.
- Installateur essayé avec un téléchargement réel dans un dossier temporaire ; empreinte conforme. Une installation existante différente est conservée et déclenche un échec explicite.
- Script Python compilé et différences Git contrôlées pour erreurs d’espacement.

L’environnement de validation temporaire utilise PyYAML pour le validateur ; les dépendances du projet n’ont pas changé. Aucun calcul écologique, test d’application ou test navigateur n’est revendiqué : le livrable est la conception et l’organisation du travail. La prochaine IA C0 établira les commandes de contrôle de l’application choisie.

Pour vérifier les skills de son environnement sans modification :

```sh
python3 docs/mvp/preparer_skills.py --role all --check
```

Les résultats de vérification ultérieurs vont au journal commun et à la PR concernée ; ne pas transformer ce document en second journal historique.

## Préparation de l’ordre et de l’arborescence

Les 18 fiches d’étape couvrent exactement les 19 fonctionnalités retenues. 70 répertoires sont présents selon structure.json ; 19 modules de fonctions sont réservés sans implémentation. Les liens locaux de 107 documents ont été contrôlés. La vérification est reproductible avec `python3 docs/mvp/verifier_preparation.py`.

Palette initiale : contrastes texte/fond mesurés au minimum à 4,97:1 pour les paires testées (textes principal/secondaire, accent et avertissement sur fond général, surface et surface sélectionnée) ; bord fonctionnel sur blanc supérieur à 3:1. Ces mesures ne valident pas encore les écrans, états de focus, cartes et impressions, qui seront contrôlés à leurs étapes.

Les fichiers main.ts et index.ts sont des réservations de modules ; ni compilation applicative ni navigateur de l’application n’ont été exécutés. L’outillage et le lockfile seront établis à l’étape 1 après demande de Rayan.
