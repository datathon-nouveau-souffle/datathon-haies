# Décision D03 — sensibilité du diagnostic structurel à la tolérance de raccord

Proposée par Rayan, acceptée par Marius le 9 novembre 2026 (« Ok »). Consignée par Claude (pour Marius). Les seuils sont fixés **avant** tout calcul des variantes. Point encore ouvert avant calcul : la règle de raccord exacte (§2), à préciser par C1.

## 1. Question testée

Les haies prioritaires restent-elles les mêmes lorsqu’on autorise de petits écarts entre les tracés pour construire les connexions du réseau ? L’expérience mesure la sensibilité du diagnostic structurel (D01) à la géométrie cartographiée.

## 2. Variantes

| Tolérance de raccord | Rôle |
|---|---|
| 0 m — contacts exacts | Référence D01 actuelle |
| 1 m et 2 m | Effet de petits écarts |
| 5 m | Raccord plus permissif |
| 10 m | Test supplémentaire, présenté séparément |

Grille exploratoire, sans précision des données démontrée. Le seuil de 10 m de la comparaison historique D02 ne justifie pas un raccord du réseau à cette distance. **Avant calcul, C1 précise les contacts concernés (haie–haie, haie–bois) et la règle de raccord** : deux règles différentes « à 2 m » produisent des réseaux différents.

## 3. Éléments conservés

Même cliché 2016, mêmes identifiants de haies et de bois, mêmes catégories, même méthode D01 ; seule la tolérance varie. Calculs hors du navigateur. Pour chaque variante : nombre de paires reliées (dénominateur), paires perdues par haie, valeurs et rangs. Toute évolution du dénominateur est visible ; les pourcentages seuls ne suffisent pas pour comparer.

## 4. Critères de stabilité (conventions fixées avant résultats)

Comparaison de chaque variante à la référence 0 m :

- **Groupe de tête** : les 50 premières haies à effet positif, toutes les égalités au seuil incluses.
- **Recouvrement** : indice de Jaccard ≥ 0,80 (haies communes / haies présentes dans au moins un des deux groupes).
- **Classement** : corrélation de Spearman ≥ 0,90 sur les haies à effet positif dans au moins une des deux variantes ; égalités au rang moyen.
- « **Classement stable dans la plage testée** » seulement si les deux conditions sont satisfaites pour 1, 2 **et** 5 m. Le résultat à 10 m est rapporté séparément.
- Calcul impossible ou incomplet : « **stabilité non évaluée** ».

## 5. Restitution

Entrées et sorties du groupe de tête, changements de rang, haies dont l’effet passe de nul à positif ou inversement. La stabilité ne vaut que pour les variantes testées ; elle ne démontre ni utilisation par une espèce ni pertinence actuelle de travaux.

## Constat préalable sur la référence (fait, 9 novembre)

Sur `04_pipeline/priorite/reference/priorites.json` (0 m) : 397 haies à effet positif ; la 50e valeur est 33 paires ; avec les égalités, le groupe de tête compte **56 haies**. Les ex æquo forment des blocs (12 haies à 64 paires, 11 à 30, 13 à 26) : un décalage d’une seule valeur au seuil peut faire entrer ou sortir un bloc entier. Le Jaccard est donc sensible à ces blocs ; c’est une propriété de la convention, pas un défaut du calcul. Le restituer avec la taille du groupe pour chaque variante.

## Conséquences

- L’étape 15 (F17) peut être préparée : contrat de sortie des variantes et interface sur fixtures. Le calcul réel attend la règle de raccord de C1 (§2).
- Aucune formulation « robuste » n’est affichée avant que les critères du §4 soient évalués sur les vraies variantes.
- Les distances de dispersion (250/500/1 000 m) et le poids des bois ne font pas partie de cette décision : non testés, non validés.
