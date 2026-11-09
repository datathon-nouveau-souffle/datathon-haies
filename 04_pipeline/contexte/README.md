# Repères de contexte F03

Routes et hydrographie du socle reçu le7 novembre2026, issues du WFS IGN BD TOPO. Licence Ouverte2.0 relue le9 novembre2026 sur la [fiche publiée par IGN](https://www.data.gouv.fr/datasets/bd-topo-r) et le [texte LO2](https://www.data.gouv.fr/pages/legal/licences/etalab-2-0). Aucun téléchargement supplémentaire : copies existantes préservées.

Ces couches permettent de se repérer autour d’une liaison. Elles sont facultatives, désactivées au départ, sans jointure écologique, trafic, rupture du réseau ou calcul de faisabilité. Une superposition en plan ne distingue pas pont/tunnel/passage au sol. Date de réception2026 ≠ date d’observation ; millésime laissé null. Bois/réseau restent le cliché H11 de2016.

```sh
python3 04_pipeline/contexte/preparer.py --socle /chemin/vers/preparees --sortie 05_application/data
npm --prefix 05_application run build
```

Environnement du socle conservé (GeoPandas1.0.1, Shapely2.0.7). Le script lit geometry/source_uid dans IGN_troncon_de_route.gpkg (20 617 objets) et IGN_troncon_hydrographique.gpkg (3 160). Affichage seulement : simplification5m EPSG:2154, suppression de Z, EPSG:4326 et6décimales. Tous les IDs sont conservés ; aucune mesure de longueur exportée dans ce contexte. Le contrôle documente SHA des entrées et archive. Les attributs non nécessaires au repérage ne sont pas distribués.

Produit compact `data/c1-contexte.json.gz` (595747octets observés). Il est extrait au build et sert l’extension additive contexte1.0. Validation de la forme GeoJSON, unicité des IDs, date/empreinte/source contrôlée, signalement fictif ; erreur de contexte indépendante du cœur. Les sources sont affichées et reprises aux exports. Les repères ne font jamais partie des objets sélectionnés ou des gains du graphe.

## Proposition séparée après revue de PR40

Rayan demande le 9 novembre de sortir ces couches du correctif d’audit. Cette branche part de main9b696db ; contribution en brouillon, aucune intégration acquise. Le JSON effectivement servi mesure4833675octets contre595747octetsgzip ; le chargeur actuel le lit dès le démarrage. **Point ouvert avant tout maintien : chargement différé réel à l’activation**, ou nouvelle simplification validée pour la lecture. La création différée des couches Leaflet ne constitue pas un chargement réseau différé.

La date de récupération est désormais tirée de `02_donnees/registre_telechargements.json` : maximum des dates UTC des pages de la source IGN concernée, donc fin d’acquisition. Registre absent/ambigu, page sans date ou date sans UTC : échec explicite. `--registre` permet un registre alternatif de test ; aucune date de transformation utilisée comme date d’acquisition. Deux tests de provenance réussis ; reconstruction avec le registre courant identique à l’archive existante.
