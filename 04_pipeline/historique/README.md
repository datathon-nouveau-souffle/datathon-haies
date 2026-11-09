# H11 — consultation historique descriptive (D02)

[D02 validée par Rayan](../../docs/mvp/DECISION_D02.md), 9 novembre 2026. Aucun seuil d’appariement ni correspondance temporelle n’est calculé. Les correspondances restent non résolues, y compris les regroupements/découpages potentiels ; aucune apparition/disparition ou candidature déduite. Ce n’est pas un rapport d’appariement validé.

## Reproduire

Depuis la racine, avec l’environnement du socle existant (GeoPandas 1.0.1 / Shapely 2.0.7 / pyproj), commande exécutée :

```sh
python 04_pipeline/historique/preparer.py --socle ../02_donnees/preparees --sortie 05_application/data
```

Adapter le chemin au socle reconstitué selon GUIDE_SOCLE.md. Six GeoPackages H11 1947/2010/2016, périmètre officiel Natura 2000 ; empreintes dans controle.json. Licence H11 Ouverte 2.0 déjà contrôlée pour les six états (registre_socle). Aucune dépendance Python modifiée.

## Méthode et limites

Intersection exacte avec le même périmètre EPSG:2154 pour les six couches. Catégories haie/CR/ZB identiques ; zb normalisé mais nature_source conservée, CR croissillon et ZB haie devenue friche. Linéaire exclusivement Nature=haie, union géométrique ; surface boisée par union. Les objets qui ne font que toucher sans longueur/surface positive sont exclus. Les limites métriques ne sont pas remplacées par un rectangle.

Identifiants source qualifiés par millésime, dates brutes conservées (null/vide/0 ne deviennent jamais une année). L’objet 2010 annee_disp=2000 est présent, signalé dans chronologie.json et consultable ; interprétation indéterminée. Ces couches ne constituent pas le terrain actuel. La référence L2 initiale reste disponible, mais son catalogue d’objets entiers diffère des clichés découpés au périmètre commun ; ne pas comparer ses effectifs aux historiques comme des disparitions.

Pas de réseau ni métrique de connectivité dans les paquets historiques : composante_id/dpc null, scénarios vides, paramètres propres au mode descriptif. Sources datées par millésime. Les géométries de rendu sont simplifiées à 1 m ; repli à l’original dès qu’aire ou longueur varie de plus de 2 %. Mesures et dates restent celles de la géométrie non simplifiée. Ce choix de rendu n’est pas une tolérance d’appariement.

Les archives JSON gzip déterministes contiennent uniquement les six fichiers du contrat par état. Elles sont extraites localement par le build dans public/data/etats, chargées seulement sur choix du millésime. Pas de brut ni GeoPackage ajouté. Le script ne réécrit pas le cœur L2. La chronologie est un complément v1.0 du manifeste v0.3, avec chemins fermés ; les paquets extraits passent le même validateur de cœur.
