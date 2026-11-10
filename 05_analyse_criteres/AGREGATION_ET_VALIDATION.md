# Agrégation, comparabilité et validation

10 novembre 2026. Recommandations de travail. Pas de classement définitif.

## Note globale et valeurs manquantes

Pour un univers de critères et un jeu de poids FIXÉS : `I(h)=Σ w_k*s_k(h)`, avec `w_k≥0`, `Σw_k=1`, `s_k∈[0,1]`.

Les sous-critères sont d’abord regroupés par famille. Les poids sont des préférences de décision, pas des coefficients biologiques démontrés. Les documenter avant de lire le classement final. Une somme est compensatoire : un mauvais résultat peut être compensé par un autre. Les contraintes fortes de restauration (bâti, franchissement non résolu, foncier inconnu) restent des alertes distinctes et ne doivent pas disparaître dans la moyenne.

Si un score manque :

- Couverture pondérée `c(h)=Σw_k` sur les critères renseignés.
- Borne basse `L(h)=Σw_k*s_k(h)` sur les seuls renseignés.
- Borne haute `U(h)=L(h)+(1−c(h))`.
- `score_global=null` tant qu’un critère de poids positif manque.

Ces bornes mathématiques ne remplacent pas une estimation et ne signifient pas que la valeur manquante vaut zéro. Deux notes partielles à critères différents ne sont pas classées ensemble. Une dominance certaine n’est possible que si `L(A)>U(B)`. Éviter de renormaliser les poids pour chaque haie : cela changerait silencieusement la définition de l’indice.

Si une famille est exclue POUR TOUT L’UNIVERS avant le calcul, un nouvel indice peut être défini avec d’autres poids, version et libellé. Exemple : pas de famille espèces dans la première version, choix confirmé par Rayan. Ce cas diffère d’une donnée manquante sur une seule haie.

## Résultat du test exploratoire déjà réalisé

Univers : 121 haies stratifiées, 60 D01 nuls et 61 positifs. Il ne représente pas les proportions du réseau complet. Aucun résultat ci-dessous ne qualifie une priorité de terrain.

Pour isoler les choix de construction, nous avons simulé :

`I_test = w*C + (1−w)*(P_prairies + D)/2`.

H n’est pas calculé ; P_prairies ne comprend que les classes prairies/pelouses naturelles, sans les vergers. D est une diversité descriptive, dont l’inclusion reste à décider. Cette formule de test **n’est pas l’indice proposé comme définitif**.

Plan de comparaison : rayons exploratoires 50/100/250 m ; C_part ou C_log ; poids réseau/paysage 0,3/0,7, 0,5/0,5, 0,7/0,3. Soit 18 variantes. Corrélation de Spearman calculée sur les rangs moyens ; groupes des 20 premiers incluant toutes les égalités à la limite. Aucun seuil d’acceptation ni affirmation de robustesse après lecture des résultats.

Au rayon 100 m et poids réseau/paysage égaux :

| Normalisation de C | Spearman avec D01 | Jaccard des groupes de tête | Haies D01 nulles dans le groupe du prototype |
|---|---:|---:|---:|
| Paires perdues / 2719 | 0,026741 | 0,142857 | 8 sur 20 |
| ln(1+paires perdues) / ln(2720) | 0,800085 | 0,818182 | 0 sur 20 |

Sur les 18 variantes : Spearman de −0,041071 à 0,930597 ; Jaccard de 0,052632 à 0,904762. Ces écarts démontrent une dépendance des résultats aux choix de construction de CE prototype sur CET échantillon. Ils ne justifient pas de choisir la transformation qui ressemble le plus à D01 : l’objectif de l’indice doit être décidé d’abord. Des haies D01 nulles peuvent remonter pour un contexte paysager différent sans que cela prouve une meilleure qualité écologique.

Le simple ratio C est plafonné à 0,102979 sur le réseau observé, alors que P peut approcher 1. Des poids nominaux égaux n’impliquent donc pas des influences effectives égales. La transformation logarithmique change cette influence ; ce changement est normatif et doit être expliqué.

Fichiers : `resultats/comparaison_exploratoire.json`, `scripts/comparer_prototypes.py`. Aucun indice complet des 15 520 haies n’a été produit ou publié.

## Protocole avant une note définitive

1. Geler la question : préservation d’une haie existante ou restauration d’un tracé ; ne pas comparer ces objets ensemble.
2. Versionner l’univers, les IDs, les géométries, les sources, les dates et leurs empreintes. Utiliser les originaux métriques et préserver la référence 2016.
3. Décrire chaque critère : hypothèse, unité, sens, formule, classes, rayon, source scientifique, limites et raison de null. Les propositions CRITERES_ET_FORMULES ne sont pas encore des décisions.
4. Valider les unions de surfaces, cardinalités de jointure et emprises. Pour un voisinage incomplet, publier la couverture ; ne pas assimiler « hors source » à « absent ». Ne pas fixer après coup un seuil qui améliore le classement.
5. Tester des cas connus : liaison unique, chemin alternatif, haie sans bois associé ; prairie homogène, mosaïque incluant bâti ; haie dans inventaire humide qualifié et dans photo-interprétation seule ; route en pont et route au sol, cas inconnu.
6. Examiner les distributions, zéros, nulls, effets de longueur et corrélations C/H/P/D. Rechercher les dépendances conceptuelles même en l’absence d’une forte corrélation statistique. Réduire les doublons ou caper le poids familial.
7. Fixer les pondérations et les variantes à tester AVANT le classement final. Référence à poids familiaux égaux, puis deux préférences documentées. Ne pas qualifier des poids de « scientifiques » sans base justifiée.
8. Étendre le calcul au réseau entier ; comparer au D01 sur exactement les mêmes haies. Spearman, Kendall avec égalités si disponible, groupe de tête avec égalités, entrées/sorties et amplitude de rang. Les 121 haies servent à la faisabilité, pas à certifier le réseau.
9. Répéter selon normalisation, rayon, qualification des milieux humides, population incluse et sensibilité du graphe D03. Vérifier les effets de bord ; la marge technique d’environ 2 km n’est pas une dispersion biologique.
10. Examiner des exemples qui montent, descendent ou restent stables, sans sélectionner uniquement des exemples favorables au récit. Une explication découle des contributions de l’indice effectivement choisi, pas d’un texte générique.
11. Pour les restaurations : inclure les gains nuls dans l’étude, garder les indéterminés distincts, regrouper les mêmes tracés interannées tout en conservant leur provenance ; comparer gains/longueur et éventuel front de Pareto. Les gains isolés ne s’additionnent pas.
12. Relire avec l’équipe, publier version et limites. Aucune équivalence avec une expertise terrain ou une mesure de biodiversité réelle.

## Contrat de sortie conseillé

Fichier séparé de `dpc`, par exemple `indices_contexte_v1.json`, avec : version scientifique, type d’objet, millésime du réseau, millésimes des contextes, hash des paramètres, sources et empreintes, critères/formules, pondérations familiales, scores bruts et normalisés, raisons de null, couverture, contributions, bornes et score global éventuellement null, drapeaux de vérification et explications.

`dpc` demeure inchangé. Les nouvelles valeurs ne doivent pas être recopiées dans un champ sémantiquement différent. Les paramètres de chaque scénario restent traçables indépendamment des scores des haies existantes. Le contrat d’affichage sera transmis à Marius après les choix scientifiques ; aucun code de l’IHM n’est changé ici.

## Contrôles exécutés

11 tests de normalisation : bornes, zéro/null, dénominateur nul, entrées incohérentes, monotonie des deux transformations C, entropie à K fixe, somme des poids, score complet, score manquant, intervalle, dominance et poids nul. Voir preuves/tests_normalisation.log. Ces tests valident le comportement des fonctions, pas les hypothèses écologiques.
