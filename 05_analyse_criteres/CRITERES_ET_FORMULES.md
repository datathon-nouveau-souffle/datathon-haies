# Critères et formules proposées

10 novembre 2026. **Propositions à discuter, pas de classement final ni de pondération adoptée.** Choix confirmé par Rayan : indice général de contexte bocager ; profils d’espèces plus tard. L’historique reste hors note. Ce document ne modifie ni D01 ni l’application.

## 1. Ce que signifie une note

Une valeur entre 0 et 1 permet une comparaison sur une définition donnée. Elle n’est ni une probabilité de présence animale, ni une proportion de biodiversité protégée. Les scores de critères différents ne deviennent pas automatiquement équivalents parce qu’ils ont le même intervalle.

Univers recommandé pour l’étude : les 15520 objets `Nature=haie` H11 de 2016, leurs identifiants conservés. Le graphe de référence reste celui de l’ensemble H11 ; ne pas le découper au périmètre officiel sans recalcul scientifique explicite. Statistiques territoriales et réseau doivent conserver leurs dénominateurs distincts. L’application et les géométries arrondies de sa carte ne sont pas des entrées métriques : utiliser les GeoPackages Lambert 93.

Un score manquant vaut `null`, accompagné d’une raison. Une géométrie hors couverture ne vaut pas 0. Un zéro observé sur une couche non exhaustive signifie seulement « aucun objet cartographié dans cette couche ».

Le cadre méthodologique est inspiré de l’[OCDE/JRC2008](https://www.oecd.org/en/publications/handbook-on-constructing-composite-indicators-methodology-and-user-guide_9789264043466-en.html) : construire le cadre conceptuel, examiner les variables, choisir normalisation et agrégation puis tester la sensibilité. Les formules opérationnelles ci-dessous sont des propositions propres au projet ; ce guide ne valide pas leur sens écologique.

## 2. Critères du projet

### C — Connexions et rôle stratégique

**Prêt : résultat D01 existant.** Pour une haie h, `x_h` = nombre de paires de bois reliées dans G mais plus reliées dans G−h. On retire ensemble les segments de cette haie. Une liaison disposant d’un autre chemin peut avoir x=0 ; cela ne signifie pas absence d’intérêt écologique.

Normalisation physique proposée :

`C_part(h) = x_h / R`, avec R=2719 paires dans la référence.

0 : aucune paire séparée ; 1 : toutes les paires de référence séparées. Si R=0 : null. Le maximum observé est 280/2719=0,102979, pas 1. **Ne pas forcer artificiellement une haie à 1 pour l’apparence.**

Alternative de sensibilité, non adoptée :

`C_log(h) = ln(1+x_h) / ln(1+R)`.

Elle conserve 0 et 1 théoriques, mais réduit le poids des grandes valeurs : le maximum observé devient 0,712959. C’est un changement de préférence, pas une correction écologique démontrée. Un min-max observé `x/280` ferait dépendre l’échelle de la meilleure haie du cliché ; une transformation par rang perdrait les écarts absolus. Comparer ces choix avant de retenir une formule. Avec 97,44 % de zéros, aucune transformation monotone ne crée une information absente.

Justification : mesure structurelle des chemins du réseau. La [revue de Davies et Pullin 2007](https://kar.kent.ac.uk/28300/) distingue les usages possibles comme corridors et les limites des preuves sur les populations ; elle ne valide pas notre graphe pour toutes les espèces.

### H — Surface des habitats reliés

**Calcul à développer et tester, pas encore produit.** Les bois H11 du même millésime sont exploitables ; les habitats Natura 2000 détaillés ne permettent pas un inventaire général. Ne pas remplacer le réseau H11 par la forêt IGN de période différente sans décision.

Deux lectures possibles, à départager :

1. **Contexte d’habitats reliés** : `H_contexte(h) = A(comp_G(h)) / A(ensemble des bois H11)`. A est la surface de l’union des bois, pas la somme aveugle de polygones. 0 si la composante ne contient aucun bois ; 1 si elle contient toute la surface boisée du réseau. Toutes les haies d’une même composante peuvent partager cette valeur : ce n’est pas une contribution causale de chaque haie.
2. **Influence pondérée par les surfaces** : attribuer à chaque bois i son aire A_i, vérifier les recouvrements, puis `H_perte(h) = somme[A_i*A_j pour les paires séparées par h] / somme[A_i*A_j pour toutes les paires initialement reliées]`. Unité avant division : m⁴ ; ratio sans unité. 0 : aucune surface-paire séparée ; 1 : toutes les surfaces-paires de référence séparées. Dénominateur nul : null. Cette variante favorise les liaisons entre grands bois et reste une hypothèse d’habitats boisés, sans qualité ni distance interne.

**H_perte et C sont deux variantes de la même famille connexion.** Les tester comme alternatives ou partager un poids familial fixe ; ne pas les présenter comme deux preuves écologiques indépendantes. Une grande surface n’est pas une preuve de qualité pour toute espèce.

### P — Milieux ouverts du contexte bocager

**Croisement techniquement faisable, convention de sélection à valider.** Pour un voisinage B_r(h), utiliser la surface de l’union des polygones MOS retenus, divisée par la surface du voisinage effectivement couverte et renseignée.

Proposition explicite de nomenclature : prairies naturelles `CS2.2.1.1`, pelouses naturelles `CS2.2.1.2`, vergers hautes tiges `US1.1.1.3.1.1`. La dernière sélection porte sur l’USAGE du sol ; les deux premières sur sa COUVERTURE. Ne pas les confondre. L’union évite les doubles comptes. Les libellés et codes ont été contrôlés sur le MOS local.

`P_r(h) = aire(union des milieux retenus ∩ B_r(h)) / aire(B_r(h) couverte par le MOS)`.

0 : aucun de ces milieux cartographié ; 1 : tout le voisinage couvert appartient à cette sélection. Sens proposé : contexte de prairies et de vergers plus représenté. **Ce n’est pas une note de qualité ou d’intensité des pratiques agricoles** : « prairie naturelle » est une classe cartographique ; les vergers ne renseignent ni cavités ni âge.

Le rayon r reste ouvert. Le sondage 50/100/250 m sert à tester la faisabilité et la sensibilité ; aucune de ces distances n’est présentée comme distance de dispersion validée. L’[étude de Lecoq et al.2022](https://doi.org/10.1111/1365-2745.13911) examine quantité d’habitats et hétérogénéité pour des assemblages végétaux : justification d’étudier ces dimensions, pas validation universelle de notre rayon ou de nos classes.

### D — Diversité des couvertures voisines

**Descripteur calculable ; sens dans la note à décider.** Fixer K=6 classes MOS de niveau 3, avant calcul : zones imperméables, perméables, eau, formations arborées, arbustives, herbacées. La casse des libellés ne crée pas de classes supplémentaires ; utiliser les codes.

Pour les proportions surfaciques p_k dans B_r(h) couvert et renseigné :

`D_r(h) = − somme[p_k*ln(p_k)] / ln(K)`, avec `0*ln(0)=0`.

0 : une seule classe ; 1 : répartition égale entre les 6 classes. **Garder K fixe pour tout le monde** ; diviser par le nombre de classes présentes rendrait artificiellement comparables deux milieux équilibrés et six milieux équilibrés. Absence de couverture : null.

Une mosaïque incluant du bâti peut obtenir plus de diversité qu’une prairie homogène. D n’est donc pas automatiquement « favorable ». P et D sont des dimensions de la même famille paysage : leur éventuelle combinaison doit partager un budget familial et être testée. L’étude de Lecoq ne justifie pas de donner un bonus général à l’artificialisation.

### E — Relations avec l’eau

**Descripteurs disponibles, pas de bénéfice hydrologique calculé.**

- `E_contact(h) = longueur(h ∩ union des zones humides retenues)) / longueur(h)` : part du linéaire dans les zones cartographiées ; h de longueur nulle : null.
- `E_voisinage,r(h) = aire(B_r(h) ∩ union des zones humides retenues)) / aire(B_r(h))` : part du voisinage dans cet inventaire. La couverture spatiale de l’inventaire n’est pas son exhaustivité.
- `d_eau(h)` : distance minimale aux tronçons hydrographiques retenus et qualifiés ; conserve le type (cours d’eau, fossé, autre), le caractère fictif et l’état.
- Variante normalisée descriptive, **si une échelle d 0 est justifiée** : `E_distance=exp(−d_eau/d0)`. 1 à contact ; décroissance vers 0 ; d 0 non fixé. Une distance minimale peut refléter un seul point de contact et non tout le linéaire.

L’audit distingue les catégories terrain/réglementaire, photo-interprétation/non défini, eau libre et zones dégradées ; les réunir ne produit pas une qualification identique. Le sondage montre que cette distinction change fortement les valeurs.

La [DREAL sur les fonctions des haies](https://www.normandie.developpement-durable.gouv.fr/les-differentes-fonctions-des-haies-a6515.html) mentionne notamment l’orientation par rapport à la pente et le talus pour l’action sur les écoulements. Sans relief, sol, sens des flux et état de la haie, proximité de l’eau ≠ filtration ou protection mesurée. **Recommandation initiale : E en contexte visible, hors agrégation tant que l’objectif de valorisation n’est pas choisi.**

### O — Obstacles et compatibilité

**Données géométriques disponibles, obstacle fonctionnel non validé.** Produire nombre d’intersections XY avec routes/rails, longueur de recouvrement avec bâti, nature/état/position verticale et distance minimale. Séparer objet au sol, pont/tunnel et cas indéterminé ; dédupliquer des intersections de segments décrivant un même ouvrage.

Un éventuel `O_exposition = longueur(h ∩ union des emprises/barrières QUALIFIÉES)) / longueur(h)` est borné 0–1. Son complément 1−O décrit l’absence de cette exposition cartographiée, **pas une probabilité de franchissement**. Aucune largeur de chaussée ou zone tampon universelle n’est fixée ici. Les routes sont des axes ; sans largeur qualifiée, leur aire d’emprise n’est pas connue par la seule ligne.

Pour une restauration, un croisement potentiellement problématique est d’abord un **drapeau de vérification**, pas un malus compensable par une bonne note ailleurs. Un bâtiment n’informe pas du foncier. Les travaux du [Cerema](https://www.cerema.fr/fr/actualites/identification-priorisation-obstacles-aux-continuites) intègrent les infrastructures et la défragmentation ; ils ne donnent pas une pénalité universelle applicable à nos lignes sans qualification.

### S — Espèces à enjeux

**Hors de la note générale pour cette phase, choix de Rayan.** L’export ODIN de contrôle fonctionne, mais il mêle points, polygones, précisions absentes, observations anciennes et validations hétérogènes. Voir AUDIT_DONNEES.md.

Plus tard : sélectionner des groupes cibles, définir fenêtre temporelle et validité, résoudre taxons et statuts, contrôler précision/sensibilité et dédoublonner par UUID. Une formule possible serait une proportion d’espèces cibles documentées dans un voisinage compatible avec leur précision, sur une liste cible fixée. Un zéro ne serait interprétable qu’avec un effort d’inventaire documenté ; sinon null ou simple mention d’observations. Pas de densité d’observations utilisée comme qualité d’habitat. Ne jamais remplacer un polygone communal par son centroïde pour noter une haie.

### R — Gain de restauration et longueur

**Produits disponibles, univers distinct des haies existantes.** Pour le scénario s : gain `g_s = paires_apres − R`, longueur ajoutée `L_s>0`.

- Gain brut : `g_s`, en paires de bois ; comparer au même R et aux mêmes paramètres.
- Efficience : `q_s=g_s/L_s`, en paires par mètre. Multiplier par 1000 donne les paires par km, sans changer le classement. Pas un coût financier.
- Normalisation proposée : `R_eff(s)=q_s/(q_s+q0)` avec q 0>0 **fixé et justifié avant classement**. 0 si gain nul ; 0,5 pour q=q 0 ; tend vers 1. q 0 non fixé : conserver q brut en attendant.
- Alternative descriptive : `g_s/(R+g_s)`, bornée 0–1, part des paires après restauration correspondant au gain ; elle ne doit pas être confondue avec une perte de référence.

Les 13 scénarios proposés ont un gain positif ; `candidats.json` conserve aussi les 6211 gains nuls des 6224 candidats. **Ne pas calibrer uniquement sur les 13 positifs** et ne pas convertir les 165 cas indéterminés en zéros. Origine : anciens tracés candidats sous D02, examinés isolément. Exclure l’historique de la note n’interdit pas cette utilisation des tracés. Gain et gain/mètre restent corrélés : envisager un front de Pareto gain/longueur avant une somme pondérée. Aucun cumul des gains de scénarios isolés.

## 3. Recommandation de départ et choix ouverts

Construire un **profil de critères**, puis un prototype d’indice soumis à validation. C est prêt ; H nécessite un calcul ; P/D nécessitent le choix du voisinage et du sens de valorisation. E/O/S restent disponibles comme informations ou alertes selon leur niveau de qualification. L’historique ne contribue à aucun poids.

Proposition de structure pour une expérimentation, sans adoption :

`T = (C + H)/2` ; `B = (P + D)/2` ; `I = w_T*T + w_B*B`.

T représente la famille réseau/habitats boisés ; B le contexte paysager. **Ne pas calculer cette formule comme indice officiel avant de trancher H et D**. Alternative préférable si corrélations fortes : un seul représentant par famille. Dans B, tester également P seul plutôt que P+D. Tester E comme famille supplémentaire uniquement si l’équipe choisit explicitement un indice de contexte lié à l’eau, sans prétendre mesurer son effet.

Scénarios de préférences pour une analyse de sensibilité, non présentés comme pondérations scientifiques : équilibre T/B=0,5/0,5 ; structure=0,7/0,3 ; paysage=0,3/0,7. Les sous-poids doivent être affichés : multiplier les sous-critères dans une famille ne doit pas augmenter implicitement son importance.

Décisions nécessaires : H_contexte ou H_perte ; C_part ou C_log ; classes P ; inclusion et sens de D ; voisinage et traitement des bords ; familles retenues et poids ; format des alertes E/O ; population de scénarios de restauration et paramètre q 0. Les décisions de Rayan sur indice général et espèces plus tard sont déjà acquises.

## Compléments de justification et de contrôle

Pour H, la distinction entre habitat disponible, surfaces et importance par retrait s’appuie conceptuellement sur [Saura et Pascual-Hortal 2007](https://doi.org/10.1016/j.landurbplan.2007.03.005). H_perte demeure une proposition binaire de paires pondérées, **pas** un calcul du PC/dPC probabiliste de l’article.

Deux scénarios positifs historiques (1947:11982 et 2010:10564) représentent exactement le même tracé, y compris dans les géométries originales. Les 13 entrées proposées correspondent à 12 géométries distinctes. La déduplication de projets doit conserver les deux provenances et ne pas additionner les gains.
