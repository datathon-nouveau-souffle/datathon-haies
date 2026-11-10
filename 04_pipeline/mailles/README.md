# Grille descriptive H11 — version 1

D02 autorise la lecture descriptive des clichés, sans qualifier automatiquement apparitions/disparitions. Grille de présentation de 1 000 m en Lambert-93, origine (0,0) ; ce choix technique n’est pas une échelle écologique. Une modification crée une nouvelle version du produit.

## Revue et choix

Module `evolution.py` d’Axel relu sur `origin/claude/project-thread-f9xtgf` : reprise du principe d’intersection par maille et de la formule de différence, sans intégrer la branche. La couverture n’est pas déduite d’un seuil de longueur (ancien `>=2 km`) ; elle est l’aire exacte de maille ∩ périmètre officiel / 1 km². Les catégories et unions sont celles de l’étape 8 ; aucune date brute n’est utilisée pour déduire une disparition.

## Reproduire et contrôler

Commandes exécutées depuis la racine avec l’environnement existant `.venv-socle` :

```sh
python 04_pipeline/mailles/preparer.py --socle ../02_donnees/preparees --sortie 05_application/data/mailles.geojson
python -m unittest discover -s 04_pipeline/mailles -p 'test_*.py'
```

Adapter le chemin aux six fichiers reconstitués selon GUIDE_SOCLE. Les trois états de Nature=haie sont réunis géométriquement avant intersection avec le périmètre officiel et les 293 cellules. Longueurs en mètres, non arrondies ; CR/ZB exclus. Ordre x puis y croissants pour l’attribution unique des lignes sur frontière. Les cellules sans haie restent présentes si leur surface couverte est positive. Une cellule est complète à 1 m² près (tolérance numérique de contrôle, pas tolérance historique) ; sinon partielle. Les géométries diffusées sont les polygones découpés, non simplifiés, reprojetés en 4326.

Δ = L2016 − Lavant (1947 ou 2010). Relative = 100×Δ/Lavant si Lavant>0, sinon null. Palette descriptive : delta <0 brun, >0 vert, =0 gris ; aucune classification de perte biologique. Les valeurs restent consultables en texte et via la liste des IDs. Rien n’est recalculé au zoom. Les métriques sont indépendantes du catalogue L2 initial, qui conserve ses objets entiers.

`controle.json` contient les empreintes d’entrées et les écarts de conservation (inférieurs à 0,000001 m). Deux tests synthétiques couvrent ligne traversante/frontière/superposition et référence zéro/signe. Licence et provenance H11 déjà documentées dans les registres ; aucun brut ni environnement modifié. Aucune correspondance géométrique temporelle ou recommandation de plantation produite.
