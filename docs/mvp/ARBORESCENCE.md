# Arborescence préparée avant développement

Les répertoires ci-dessous sont créés et versionnés avec leurs responsabilités. Les 19 dossiers `fxx` disposent d’un point d’entrée réservé et d’un lien vers leur spécification. Leur présence n’est pas une fonctionnalité développée. Les configurations et le lockfile arrivent à l’étape 1 après choix de versions compatibles ; les schémas exécutables à l’étape 2.

```text
05_application/
  README.md, structure.json, .gitignore
  contracts/              versions et évolutions des formats
  schemas/                schémas validés à l’exécution
  data/                   exports réels, propriété C1/L2–L4
  fixtures/{valid,empty,invalid}/
  public/
    assets/{icons,fonts}/
    data/                 copie générée de distribution
  scripts/                validation, build et paquet
  src/
    main.ts               point d’entrée réservé
    app/                  assemblage et cycle de vie
    core/
      contracts/          types métier
      data/               chargement et adaptateurs
      state/              actions, état et sélecteurs purs
      storage/            sélection locale et migrations
      errors/             erreurs et états disponibles
    map/
      layers/             construction des couches
    shared/
      ui/                 composants communs
      format/             nombres, dates et unités
    styles/               tokens, base, layout, print
    offline/              cache ou paquet local
    features/
      f01/ … f10/
      f12/, f13/, f15/, f17/, f18/, f19/, f21/, f22/, f24/
  tests/
    unit/{f01,…,f24}/      seulement les 19 IDs retenus
    integration/, smoke/
    e2e/{exploration,restauration,export}/
    export/, offline/, accessibility/, performance/
```

`structure.json` énumère chaque chemin exact ; l’ellipse ci-dessus ne crée aucun dossier pour les fonctions exclues.

## Frontières du code

1. `core/contracts` définit les données sans importer de vue ; `core/data` valide/adapte les fichiers. Un modèle TypeScript ne remplace pas une validation du JSON reçu.
2. `core/state` contient les décisions d’interface et sélecteurs purs ; aucune instance de carte ou stockage DOM dans cet état.
3. `map` encapsule Leaflet derrière MapPort : cadrer, sélectionner, surligner, activer couche, libérer. Les fonctions ne se lient pas aux détails de Leaflet.
4. `features/fxx/index.ts` est le point d’accès des autres modules ; données, rendu et styles internes ne sont pas importés arbitrairement depuis une autre fonction.
5. `app` compose les fonctions ; `shared/ui` ne connaît pas la formule d’un indicateur ; `styles/tokens.css` centralise les couleurs.
6. `data/` est produit par le pipeline. Aucune correction d’écran ne change une mesure source. Les scripts de distribution génèrent `public/data/` sans écraser les originaux.

Pas de réorganisation des dossiers historiques `02_donnees`, `03_scripts` ou `04_pipeline/l2` dans cette préparation. Les sorties de calcul futures sont ajoutées avec le producteur responsable, pas dupliquées dans les composants visuels.

## Retouches et réversibilité

Un changement local commence par les tests du module, puis ceux des consommateurs cités dans sa fiche. Une rupture de contrat ajoute version et migration. Garder les fixtures d’ancienne et nouvelle version durant la transition. Les dépendances sont verrouillées à l’étape 1 ; les mises à jour sont des changements dédiés. Git fournit le retour à un état connu sans supprimer les branches d’autres IA.
