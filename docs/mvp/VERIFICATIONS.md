# Vérifications de la préparation documentaire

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
