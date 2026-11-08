# Préparer les skills de chaque IA

## Skills par étape

La combinaison précise pour chaque étape figure dans [ORDRE_DEVELOPPEMENT.md](ORDRE_DEVELOPPEMENT.md) et sa fiche numérotée. Les huit skills externes et quatre guides métier suffisent à ce stade ; aucun ajout générique n’est nécessaire pour remplir la liste. Le skill PDF, déjà disponible dans certains environnements, est optionnel aux étapes 16/18 pour contrôler une restitution imprimée ; l’export HTML imprimable reste la base.

## Répartition avant travail

| Mission | Skills externes | Guides métier du dépôt |
|---|---|---|
| C0 coordination | web-design-guidelines ; playwright si vérification du squelette | haies-feature-development, haies-spatial-data |
| C1 préparation | geopandas, exploratory-data-analysis ; jupyter-notebook pour analyse documentée | haies-spatial-data |
| C1 réseau/scénarios | geopandas, networkx, exploratory-data-analysis | haies-connectivity-model, haies-spatial-data |
| C2–C5 interface | frontend-design, web-design-guidelines, playwright | haies-feature-development |
| C6 intégration | playwright, web-design-guidelines ; gh-fix-ci pour échec GitHub Actions | haies-quality-release |

Les guides métier sont dans [`.agents/skills/`](../../.agents/skills/). Lire le SKILL.md utile au lot. Si l’outil ne découvre pas automatiquement ce répertoire, ouvrir le fichier explicitement ou installer sa copie selon le mécanisme de l’assistant. Ne pas supposer que l’installation sur l’ordinateur de Rayan est disponible ailleurs.

Les huit sources externes sont fixées par révision et empreinte dans [skills-lock.json](skills-lock.json). Aucune mise à jour automatique vers main. Installer le dossier entier, incluant références et scripts. Les licences des projets sources restent applicables. Les noms sont identiques à ceux des catalogues consultés ; les scripts peuvent nécessiter une adaptation d’outil.

## Codex : installation et vérification

Depuis la racine du dépôt, choisir son rôle :

```sh
python3 docs/mvp/preparer_skills.py --role interface
python3 docs/mvp/preparer_skills.py --role donnees
python3 docs/mvp/preparer_skills.py --role reseau
python3 docs/mvp/preparer_skills.py --role integration
python3 docs/mvp/preparer_skills.py --role coordination
```

Exécuter seulement le rôle de sa mission ; `--role all` installe les huit si une même IA assure tous les lots. `--check` vérifie sans installer. Le script utilise le skill-installer officiel déjà présent dans Codex, conserve les skills existants et arrête si leur empreinte diffère. Il ne télécharge pas les données du projet et n’installe pas de dépendances Python/JavaScript.

## Autres assistants

Ouvrir skills-lock.json, sélectionner les noms du rôle et télécharger chaque dossier `path` à la révision `commit` du dépôt `repo` indiqué. Exemple avec Git pour le frontend (adapter répertoire cible selon l’assistant) :

```sh
git clone --filter=blob:none --no-checkout https://github.com/anthropics/skills.git skills-anthropic
git -C skills-anthropic sparse-checkout set skills/frontend-design
git -C skills-anthropic checkout 2c5958ecac7cee2b583967a2c4981d0f4a75c579
```

Copier le dossier complet vers le répertoire de skills propre à l’assistant, ou l’ouvrir comme guide si cette fonction manque. Vérifier l’empreinte de SKILL.md contre le manifeste et lire les prérequis avant d’exécuter ses scripts. Ne pas prétendre qu’un guide téléchargé est activé tant que l’outil ne l’a pas reconnu/lu.

## Compatibilité

Le socle fixe GeoPandas 1.0.1 et Shapely 2.0.7 ; L2 utilise NetworkX 3.2.1 avec environnement documenté Python 3.9.6. Les guides scientifiques K-Dense téléchargés ciblent des environnements plus récents, souvent Python 3.12 ; le cœur EDA annonce Python 3.11 minimum. Préserver l’environnement reproduisant le résultat existant. Adapter les exemples ou isoler une évaluation dans un autre environnement, puis vérifier avant migration. L’installation d’un skill ne constitue pas une autorisation de remplacer les dépendances du dépôt.

Playwright requiert Node/npm et un navigateur. Le guide CLI permet l’inspection ; C0/C6 doivent aussi définir les tests de non-régression du projet. gh-fix-ci requiert accès GitHub adapté et traite les échecs Actions, sans constituer à lui seul un système complet de CI. Les paquets documents/PDF déjà disponibles dans certains outils restent optionnels pour l’impression et les livrables.

React et statistical-analysis ne sont pas requis par ce MVP à ce stade. Aucun skill de machine learning ni profil d’espèce n’est nécessaire pour avancer les interfaces et l’analyse structurelle.
