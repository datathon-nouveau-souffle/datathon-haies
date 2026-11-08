# MVP réduit — périmètre de travail et données disponibles

**Consignes opérationnelles retenues : [MVP_PERIMETRE.md](../../MVP_PERIMETRE.md).** Le cadrage demandé par Yann retient H11 2016 ; les décisions de méthode du modèle restent ouvertes.

La collecte régionale est suspendue à la demande de Yann. Les 24 archives publiées restent une réserve ; le premier MVP peut utiliser le petit kit H11 2016 décrit dans [SELECTION_MVP.json](SELECTION_MVP.json). Il ne contient aucun nouveau téléchargement.

## Périmètre et seules entrées de départ

Site H11 / Natura 2000 FR2502014, dans l’Orne : 215,11 km² de périmètre officiel. Les sources sont conservées entières avec leur contexte disponible ; le périmètre d’affichage n’impose pas une coupure du réseau.

| Rôle | Couche | État |
|---|---|---|
| Réseau de base | Haies H11 2016, SHP et fichiers associés | Reçus, empreintes conformes ; distinguer Nature=haie, CR, ZB et zb |
| Réseau de base | Boisements H11 2016, SHP et fichiers associés | Reçus, même état de référence |
| Limite de présentation | Périmètre officiel FR2502014, GeoJSON EPSG:2154 | Fourni dans le kit ; 29 communes actuelles partiellement recoupées |
| Contexte facultatif | MOS Orne 2015–2016 sur le pilote | Déjà dans le socle de Rayan ; ne bloque pas le premier diagnostic structurel |

Les GeoPackages préparés décrits dans `04_controles/` et les exports réels du site sont des produits distincts des SHP bruts du kit. Le kit n’affirme pas qu’un graphe est déjà construit.

## Démonstration réalisable avec ces données

1. Afficher le réseau historique et les boisements, sélectionner une haie, afficher sa longueur et sa catégorie.
2. Construire et contrôler les connexions physiques selon des règles écrites ; montrer les composantes obtenues.
3. Précalculer un retrait et comparer l’état initial et l’état modifié avec un indicateur convenu.

Une restauration candidate peut suivre après validation de la méthode et du choix du tracé. Elle doit rester une proposition avec hypothèses, pas une plantation réputée faisable. Aucun indicateur d’impact réel sur les espèces n’est disponible par défaut.

## Travail restant pour les lots de l’équipe

- Équipe : confirmer le périmètre et les conventions ; H11 2016 est déjà le démarrage confirmé dans PLAN_MVP.md. Profil écologique, tolérance et dPC restent ouverts.
- Rayan : contrôler le pipeline sur les sources réelles, les catégories, les effets de bord et les trois cas (liaison entre ensembles, itinéraire alternatif, tronçon isolé), puis produire les exports L2–L4 selon le contrat. Une tolérance de raccord n’est pas une distance de dispersion.
- Marius : connecter la carte et les fiches aux exports du contrat, afficher le millésime et la méthode, garder `null` pour un résultat non calculé. Fixtures fictives et données réelles restent séparées.
- Yann : fournir les sources exactes, licences, contrôles et recommandation de périmètre ; ne pas relancer la collecte sans besoin concret.

## Données laissées de côté pour cette première version

Les gros lots régionaux, RPG/BNV-D/LiDAR et autres millésimes historiques restent disponibles comme réserve. Routes, rail et bâti récents peuvent être ajoutés comme contexte daté après besoin identifié ; le bâti local est déjà dans le socle. Le bâti régional incomplet n’est pas nécessaire pour commencer. Aucun nouveau téléchargement ou nouvelle installation n’est requis par ce plan de réduction.

La [comparaison des périmètres](ANALYSE_PERIMETRES_MVP.md) justifie le choix et présente l’alternative AUCAME/Caen ainsi que les limites temporelles et naturalistes. Cette note est une proposition de cadrage, sans modification des lots réseau ou application.
