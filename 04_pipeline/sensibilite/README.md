# Rapport de sensibilité D03 — étape 15

Le raccord réel est en attente de C1 : cet outil **ne construit aucun graphe** et ne décide pas des contacts à raccorder. Il prend les résultats de C1 pour chaque tolérance et ajoute Jaccard/Spearman. Aucune distance de dispersion ou pondération des bois.

## Entrée C1 et contrat

Le format typé et le contrat exécutable sont dans `05_application/src/core/contracts/sensibilite.ts` et `src/core/data/valider-sensibilite.ts`, documentés dans `05_application/contracts/README.md` (étape 15). L’entrée a la structure du produit final, sans `comparaison` dans les variantes ni `provenance.entree_sha256` (ils sont ajoutés par cet outil). Le producteur fournit les valeurs et rangs denses ; ils sont conservés. Pour un calcul manquant : les trois champs `paires_perdues`, `valeur`, `rang` valent null ; l’ID reste présent.

Toutes les variantes portent le même univers de haies existantes Nature=haie, mêmes bois/cliché/catégories/méthode ; seuls les raccords changent. Avant un calcul réel C1 doit décrire les contacts concernés, les projections/splits/fusions, le traitement des égalités de distance et l’attribution des raccords aux parents lors de leur retrait interne. Une phrase générique « à 2 m » ne définit pas cette règle. Le présent lot n’en propose aucune. La référence 0 m doit correspondre au produit D01 du paquet ; règle, version du producteur et empreinte SHA-256 de son entrée identifient la production. La qualification des données sources relève de C1 ; une empreinte ne prouve pas une validation scientifique.

## Commandes

Python 3.9+, bibliothèque standard uniquement, depuis la racine :

```sh
python3 -m unittest discover -s 04_pipeline/sensibilite -p 'test_*.py'
python3 04_pipeline/sensibilite/rapporter.py --entree /chemin/variantes-c1.json --sortie /chemin/nouveau-rapport.json
```

La deuxième commande illustre l’usage futur de C1 ; elle n’a pas été exécutée sur des variantes réelles. Refus d’écraser un fichier de sortie existant. Les fixtures utilisent entrée/sortie standard (`-`), leur génération n’exécute aucun raccord et n’écrit pas dans `data/`.

## Définition du rapport

- Top 50 sur les valeurs strictement positives, égalités au seuil incluses. Si moins de 50 positives : toutes les positives. Jaccard = intersection / union ; union vide → null.
- Spearman = corrélation de Pearson des rangs moyens sur l’union des IDs à effet positif dans les deux variantes, après alignement des IDs. Les zéros des autres haies ne gonflent pas la corrélation. Moins de deux éléments ou variance nulle → null.
- Univers incomplet, calcul manquant ou nombre de paires reliées nul/non calculé : les deux coefficients valent null. L’application refuse les IDs manquants : utiliser des lignes avec null, pas des univers différents.
- Chaque variante possède son dénominateur ; les numérateurs et dénominateurs sont montrés séparément. Les rangs denses fournis sont distincts des rangs moyens internes de Spearman.
- Stabilité globale : seuils D03 satisfaits aux trois tolérances 1, 2 et 5 m. 10 m ne participe pas. Données manquantes → non évaluée. Les fixtures ne qualifient jamais le pilote.

Les six tests Python couvrent égalités/top 56, corrélation avec égalités, séries constantes et petits effectifs, permutation des IDs, union des positifs, données manquantes, référence nulle, conservation des entrées et dénominateurs distincts. Le validateur TypeScript contrôle indépendamment les coefficients exportés (tolérance numérique 1e-9), les valeurs, rangs et univers ; cette vérification n’est pas un calcul de graphe.
