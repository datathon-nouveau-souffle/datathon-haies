# Ordre de développement — 18 étapes pilotées avec Rayan

Décision d’organisation du 8 novembre 2026. **Préparation effectuée : documents, choix d’architecture et arborescence. Aucune des étapes de développement 1 à 18 n’est encore lancée.**

Rayan dit « lance l’étape N » : exécuter seulement son mandat, vérifier ses critères, rendre compte puis s’arrêter. Une retouche se demande sur le numéro concerné, sans recommencer tout le projet. Les lots C0–C6 désignent les responsabilités techniques ; les numéros 1–18 fixent l’ordre visible de travail. En cas de différence avec une ancienne proposition de planning, cet ordre prévaut.

## Choix du développeur principal

Application statique TypeScript strict, Vite pour lancer/construire, Leaflet stable 1.9.4 pour réutiliser le travail cartographique, CSS natif à variables, Vitest pour les unités et Playwright pour les parcours. Préparation/analyse en Python avec la pile existante, indépendante du navigateur. Les versions Node/Vite/TypeScript/Vitest compatibles seront figées et testées à l’étape 1. Aucune adoption de la bêta Leaflet 2 par défaut.

Les décisions techniques ordinaires sont prises dans ce cadre et expliquées. Les paramètres scientifiques D01–D03 sont proposés avec preuves puis validés par l’équipe : choisir une pile n’autorise pas à inventer une dispersion écologique.

[Design sobre](DESIGN.md) · [Arborescence préparée](ARBORESCENCE.md) · [État machine des étapes](ETAT_DES_ETAPES.json) · [Reprise humaine](../../GUIDE_PROJET.md#etat).

## Ordre à suivre

| Étape | Travail et résultat attendu | Fonctionnalités | Skills principaux |
|---|---|---|---|
| [01](etapes/01.md) | Établir la base technique reproductible | transversal | haies-feature-development, haies-quality-release ; playwright pour premier lancement |
| [02](etapes/02.md) | Stabiliser contrats, chargement et état commun | F22 | haies-feature-development, haies-spatial-data ; geopandas pour revue des exports |
| [03](etapes/03.md) | Fixer le design et les composants de base | transversal | frontend-design, web-design-guidelines, haies-feature-development ; playwright pour rendu et clavier |
| [04](etapes/04.md) | Livrer carte, liste et fiche sur un jeu d’essai | F01, F04 | frontend-design, web-design-guidelines, playwright, haies-feature-development |
| [05](etapes/05.md) | Brancher le socle réel et les sources | F21 | geopandas, exploratory-data-analysis, haies-spatial-data, haies-feature-development ; playwright |
| [06](etapes/06.md) | Ajouter recherche et indicateurs de secteur | F02, F06 | geopandas, exploratory-data-analysis, frontend-design, web-design-guidelines, playwright |
| [07](etapes/07.md) | Relier les couches de contexte et le réseau associé | F03, F05 | geopandas, networkx, exploratory-data-analysis, haies-spatial-data, frontend-design, playwright |
| [08](etapes/08.md) | Construire l’exploration historique contrôlée | F07 | geopandas, exploratory-data-analysis, haies-spatial-data, frontend-design, playwright ; jupyter-notebook si expérimentation |
| [09](etapes/09.md) | Calculer et afficher l’évolution par maille | F08 | geopandas, exploratory-data-analysis, frontend-design, haies-spatial-data, playwright |
| [10](etapes/10.md) | Stabiliser filtres et sélection personnelle | F15, F18 | frontend-design, web-design-guidelines, playwright, haies-feature-development |
| [11](etapes/11.md) | Valider la méthode de priorité avant les classements | transversal | networkx, geopandas, exploratory-data-analysis, haies-connectivity-model, haies-spatial-data ; jupyter-notebook si utile |
| [12](etapes/12.md) | Afficher priorités et explications vérifiables | F09, F10 | networkx, geopandas, frontend-design, web-design-guidelines, playwright, haies-connectivity-model |
| [13](etapes/13.md) | Préparer les liaisons candidates à restaurer | F12 | geopandas, networkx, exploratory-data-analysis, haies-connectivity-model, frontend-design, playwright |
| [14](etapes/14.md) | Afficher les scénarios de restauration précalculés | F13 | networkx, geopandas, frontend-design, playwright, haies-feature-development |
| [15](etapes/15.md) | Rendre la sensibilité aux hypothèses consultable | F17 | networkx, geopandas, exploratory-data-analysis, haies-connectivity-model, frontend-design, playwright |
| [16](etapes/16.md) | Livrer exports et impression fiables | F19 | frontend-design, playwright, haies-quality-release ; pdf si inspection d’un PDF imprimé |
| [17](etapes/17.md) | Finaliser consultation hors connexion et performances | F24 | playwright, web-design-guidelines, haies-quality-release |
| [18](etapes/18.md) | Faire la recette complète et préparer la livraison | transversal | playwright, web-design-guidelines, haies-quality-release ; gh-fix-ci si Actions échoue ; pdf pour restitution |

## Références des choix techniques

[Vite](https://vite.dev/guide/) prépare le site statique ; [TypeScript et modules](https://www.typescriptlang.org/docs/handbook/2/modules.html) structurent les frontières de code ; [Leaflet stable 1.9.4](https://leafletjs.com/reference-1.9.4.html) permet de reprendre la carte existante ; [Vitest](https://vitest.dev/guide/) couvre les unités. Versions compatibles et commandes seront vérifiées à l’étape 1, aucune installation de cette pile n’est réalisée par le présent plan.

## Pourquoi cet ordre

Les contrats et l’état partagé précèdent les écrans pour éviter des raccordements au cas par cas. Le design précède les écrans métier ; la carte et la fiche forment le premier chemin complet. Le socle réel arrive avant les agrégations. L’appariement historique précède les évolutions et les candidats ; la méthode validée précède les priorités et les gains. La sélection et les filtres sont stabilisés avant la restitution. Le hors ligne se prépare tôt (ressources locales) et se vérifie quand le parcours complet existe.

Les calculs sont séparés de leurs rendus. Les tests commencent à chaque étape, pas à la recette finale. Une fonction reste désactivable si ses données manquent, sans rendre l’exploration inutilisable.

## Retoucher sans fragiliser le reste

- Design : modifier tokens/composants, puis captures et contrôles clavier ; les métriques restent dans leur pipeline.
- Données ou indicateur : nouvelle version du paquet et des paramètres, contrôles métier puis interfaces consommatrices.
- Contrat : migration producteur/consommateurs, fixture ancienne et nouvelle, point de retour Git.
- Carte : adaptateur MapPort et vérification des appels sélection/surlignage ; les autres modules n’importent pas Leaflet directement.
- État/stockage : actions et sélecteurs purs, migration explicite ; pas de variables globales dispersées.

Le chemin normal reste séquentiel pour vos validations. Plusieurs IA peuvent contribuer à des sous-tâches internes de l’étape active sous coordination, seulement si autorisées. La publication de ce plan ne lance pas de sous-agent ni de développement parallèle.

À chaque arrêt : état courant, journal unique, preuves, dernier commit et prochaine action. Une nouvelle IA doit pouvoir reprendre au même numéro sans relire une conversation privée.
