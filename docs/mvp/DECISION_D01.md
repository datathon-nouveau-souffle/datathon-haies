# D01 — Influence structurelle sur les liaisons entre bois

Décision C0 du 9 novembre 2026, après délégation explicite de Rayan (« fait le toi-même ») et comparaison exécutée. **Méthode retenue pour le MVP : `influence_paires_bois_v1`.** Ce choix porte sur un diagnostic structurel ; il ne valide ni déplacement d’espèce, ni état de terrain, ni recommandation de travaux.

## Explication pour la démonstration

On regarde quels boisements sont reliés par le réseau cartographié. Pour chaque haie, le calcul retire temporairement tous ses segments, puis compte les paires de bois qui ne sont plus reliées. Une haie ressort si le réseau a peu d’alternatives pour maintenir ces liens. Cette opération est interne au calcul : aucune fonction de suppression de haie par l’utilisateur (F11) n’est ajoutée.

**Un résultat nul ne signifie pas une haie sans intérêt écologique.** Une haie peut offrir abri, alimentation ou un chemin plus court sans changer le nombre de paires reliées ; ces qualités ne sont pas mesurées ici.

## Définition complète

- Référence : H11 2016, graphe L2 segmenté, Nature=haie uniquement (CR/ZB exclus), contacts exacts. Aucune distance de dispersion, largeur d’habitat ou probabilité d’espèce adoptée.
- Nœuds : jonctions techniques et un nœud par ID de boisement. Arêtes : segments enfants avec `source_uid` parent, contacts jonction–bois et contacts exacts bois–bois du même réseau L2. Les segments superposés de parents différents restent des alternatives distinctes, comme dans L2.
- Bois : super-nœud de connexité binaire, toutes ses entrées reliées sans modéliser de trajet interne. Ce n’est pas un coût nul de déplacement biologique : aucun chemin métrique n’est utilisé. Les bois sont des objets source distincts, pas des habitats de qualité égale démontrée ; chaque ID est compté une fois. Les contacts entre polygones sont conservés.
- Pour chaque composante, n est son nombre de bois distincts. Référence R = somme de n×(n−1)/2 : paires non ordonnées de bois reliées dans le réseau de référence. Sur ce cliché : **R=2 719**.
- Pour un parent h : retrait de toutes ses arêtes enfants, conservation des bois et de leurs contacts propres ; R_h est recalculé. Paires perdues = R−R_h ; influence = 100×(R−R_h)/R, en **% des paires reliées dans la référence**, si R>0. Si R=0 : valeur null (jamais 0 par substitution).
- Aucun poids surfacique, coût de trajet ou indice de biodiversité. Rang dense décroissant sur le nombre de paires perdues ; valeurs égales partagent le même rang, ordre secondaire par ID pour l’affichage. Univers : les 15 520 parents du catalogue de référence, y compris les zéros calculés.

Le dénominateur n’est ni toutes les paires possibles du territoire, ni une surface, ni le numérateur de PC. La métrique ne doit jamais être appelée dPC ou injectée silencieusement dans le champ `dpc` v0.2. Le cœur applicatif reste inchangé ; le produit séparé et son contrat sont décrits dans `04_pipeline/priorite/README.md`.

## Comparaison exécutée et choix

Le moteur PC d’Axel a été relu sur la branche `claude/project-thread-f9xtgf` (1ecdee0) et réutilisé via sa copie L2 déjà versionnée `axel_graphe.py` (0f767e7). Cette copie rapporte le dPC total ; le pourcentage inter-bois est dérivé explicitement pour la comparaison. Les deux dénominateurs restent séparés.

Le PC modélise des probabilités de liaison et pondère les nœuds selon leur attribut, tandis que les composantes décrivent la présence d’un chemin. Voir le [manuel primaire Conefor, §6.2.3](https://www2.montes.upm.es/personales/saura/pdf/CS22manual.pdf) et la [documentation NetworkX des composantes](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.components.connected_components.html).

Les diagnostics PC utilisent les demi-longueurs d’objets d’Axel et la surface des bois, avec 100/500/1 000 m, p=0,5 et cutoff=3×distance. **Ces nombres sont des essais de comparaison, pas des paramètres d’espèce retenus ni la résolution de D03.** Ils ne sont pas utilisés par la méthode choisie. La distance entre milieux d’objets peut différer du trajet sur des segments et les traversées de bois ne sont pas validées ; adopter PC ici donnerait une précision biologique non étayée.

Sur huit parents ciblés (quatre à forte influence structurelle, quatre à influence nulle), les calculs PC optimisés concordent avec les recalculs complets aux trois distances (24 comparaisons). Pour le parent `…:6271`, influence structurelle=10,298 %, alors que PC total vaut 0 / 2,586 / 3,290 % et PC inter-bois 0 / 6,210 / 7,092 % selon ces trois essais. Cela illustre des définitions différentes, pas la supériorité écologique d’une méthode. L’échantillon ciblé ne démontre pas l’accord des classements sur tous les parents.

La méthode structurelle est retenue parce qu’elle répond à une question vérifiable et explicable sans inventer de distance d’espèce. Elle ne mesure pas la longueur des détours : dans une boucle, une alternative peut maintenir toutes les paires alors que PC change. Les deux mesures ne sont donc pas interchangeables.

## Résultats, contrôles et limites

- 15 520 parents, 16 694 segments, 610 bois ; partition des bois identique à celle livrée par L2 (contrôle par ensembles d’IDs, pas seulement un nombre de composantes).
- 397 parents avec effet structurel positif, 15 123 avec effet nul selon ce modèle. Maximum : 280 paires sur 2 719, soit 10,298 %, partagé notamment par `…:6271` et `…:6621`. Résultats précis et empreintes dans `04_pipeline/priorite/reference/`.
- Liaison unique, alternative, isolée, parent multi-enfants, multi-arêtes, référence nulle et 80 retraits de groupes synthétiques contrôlés. 32 retraits réels répartis dans le catalogue : méthode optimisée identique au recalcul complet. PC : cas réduits et 24 comparaisons réelles concordants.
- Le premier contrôle de partition a détecté l’oubli des arêtes bois–bois dans le nouveau consommateur ; correction avant export final, sans changer L2. Les nombres antérieurs de cette tentative ne sont pas les résultats retenus.

Contacts exacts et représentations des bois restent sensibles à la précision et au découpage des données. D03 doit qualifier la robustesse ; aucun classement ne sera appelé robuste sur la seule base de cette exécution. Obstacles, qualité des haies, gestion et état actuel ne sont pas contrôlés. D02 ne permet toujours aucun candidat automatique sans validation complémentaire des critères géométriques.

**Relais : étape 11 terminée après contrôles et fusion ; arrêt demandé par Rayan. Étape 12 à lancer par Marius pour brancher ces résultats et les explications. Aucun classement réel activé à cette étape.**
