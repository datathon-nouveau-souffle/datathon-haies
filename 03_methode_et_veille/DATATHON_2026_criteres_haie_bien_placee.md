# Datathon 2026 — Critères d'une haie « bien placée » (v1, 07/11/2026)

Tags : **[Fait]** lu dans une source citée · **[Inférence]** · **[Reco]** · **[Non vérifié]**.
**Limite d'honnêteté** : les pages web ont été lues par un outil qui *résume* (pas le PDF intégral). Plusieurs sources se sont ouvertes sans détail ou ont été bloquées (HAL/INRAE : « Access denied »). Les chiffres sont donc à reconfirmer dans la source avant le pitch.

## Verdict en 6 lignes
1. Le cœur défendable est **un seul indicateur de structure** : la perte (ou le gain) de connectivité d'un tronçon, calculée sur un graphe (indice dPC) en fusionnant « connexions », « rôle stratégique » et « habitats reliés ».
2. La littérature soutient les haies comme corridors **pour les invertébrés, mammifères non volants, plantes et chauves-souris**, moins pour les oiseaux ; mais la preuve d'un effet **sur les populations** reste faible (revue systématique).
3. Les critères de **qualité de la haie** (hauteur, largeur, trous, arbres têtards) sont ceux qui comptent le plus selon la littérature, et ils sont **sans donnée ouverte vérifiée** : à afficher comme limite, pas à inventer.
4. « Espèces à enjeux (ODIN) » est **bloqué au niveau du tronçon** : le portail public est à la maille 5×5, le détail exige un compte.
5. Je propose de **redéfinir « évolution historique »** en « ancienneté de la haie » (présente en 1947 et en 2016) : plus simple et plus défendable.
6. Test de sensibilité (réseau **synthétique**, pas de vraie donnée) : le classement est stable entre pondérations « connexion / équilibre / égal » (rho 0,89 à 0,98) mais **change** si on donne 60 % à une qualité de haie (rho 0,58 à 0,75). Il est instable si la distance de dispersion tombe à 500 m (rho 0,70).

## 0. Fichiers réellement ouverts
Ouverts : `00_PROJET_HAIES_reference.md`, `02_donnees/05_registre_haies.md`, note Astra, réponse Astra et PDF du collègue (hors dépôt, archivés en local), journal, `DATATHON_2026_enjeux_biodiversite_normandie.md` (120 premières lignes), Google Doc « Datathon » (lu via Drive, modifié 07/11 17:26, identique à la section 3 du prompt), catalogue des organisateurs (.docx, recherche par mots-clés seulement). **Non ouverts** : règlement et slides (PDF), `01_contexte_regles_audit.md`, 3 derniers % du fichier enjeux, aucun fichier de données.

## Étape 1 — Ce que dit la science (critère par critère)

| Critère équipe | Ce que disent les sources | Niveau | Source |
|---|---|---|---|
| Connexions (corridors) | Méta-analyse : les corridors augmentent les déplacements d'environ **+50 %** entre fragments (78 expériences, 35 études) ; effet plus fort pour invertébrés, vertébrés non aviaires, plantes que pour oiseaux ; les corridors **naturels existants** marchent mieux que les créés. **Mais** la revue systématique sur les haies (26 études) juge les preuves **insuffisantes** pour dire qu'elles maintiennent des populations viables : résultats surtout anecdotiques | Démontré pour le *mouvement* (tous corridors) ; **faible** pour les haies et les populations | [Gilbert-Norton 2010](https://digitalcommons.usu.edu/wild_facpub/777) ; [Davies & Pullin 2007](https://hedgelink.org.uk/resource/are-hedgerows-effective-corridors-between-fragments-of-woodland-habitat-an-evidence-based-approach/) ; [revue CEE](https://conservationevidencejournal.com/individual-study/347) |
| Habitats reliés / contexte | Les haies ne fonctionnent pas isolées : le contexte paysager (autres habitats semi-naturels, matrice agricole, herbicides) conditionne leur valeur. Recommandé : associer haies et autres habitats | Moyen | [Hinsley & Bellamy 2000](https://hedgelink.org.uk/resource/the-influence-of-hedge-structure-management-and-landscape-context-on-the-value-of-hedgerows-to-birds-a-review/) ; revue CEE |
| Rôle stratégique (nœuds) | L'indice PC (graphe) a une composante « connecteur » qui mesure l'importance d'un élément comme *pas japonais* (exemple : sittelle, Galice). Je n'ai **pas pu lire** la définition exacte de dPC | Méthode établie en écologie du paysage ; pas testée sur des haies ici | [Saura et al., JRC](https://publications.jrc.ec.europa.eu/repository/handle/JRC49180) ; [Graphab](https://thema.umlp.fr/productions/software/graphab/en/home.html) (GPL, libre, cité Foltête 2012 et 2021) |
| Distances de déplacement | **Chauve-souris** (grand rhinolophe) : présence dans une haie plus probable si l'écart entre haies < **38 m**, chute au-delà de **50 m**. **Muscardin** : individus en transit < 500 m dans les haies (valeur « < » à vérifier, rapport préliminaire de 1999) ; il a traversé une petite route entre deux haies. **Carabe forestier** (*Abax parallelepipedus*) : déplacements plus intenses dans un bosquet que dans une haie peu couverte ; aucune distance chiffrée lue. **Petits mammifères, oiseaux** : [Non vérifié], aucune distance sourcée trouvée | Moyen (chauves-souris, radiopistage + acoustique) ; faible (muscardin) | [Pinaud 2018](https://hedgelink.org.uk/research/modelling-landscape-connectivity-for-greater-horseshoe-bat-using-an-empirical-quantification-of-resistance/) ; [Bright 1999](https://ptes.org/wp-content/uploads/2014/06/Bright-1999-Hedgerows-and-biodiversity-formulation-management-for-dormice.pdf) ; [carabe](https://hedgelink.org.uk/?p=4470) |
| Espèces à enjeux | Site Natura 2000 FR2502014 : espèces annexe II = **pique-prune, lucane cerf-volant, grand capricorne** (insectes du bois mort). Le DOCOB ne traite pas les chauves-souris. Pique-prune sur 6 essences (chêne, frêne, aulne, peuplier noir, pommier, poirier) | Fait (site) | [INPN](https://inpn.mnhn.fr/site/natura2000/FR2502014/tab/especes?lg=en) ; [DOCOB](https://www.donnees.normandie.developpement-durable.gouv.fr/pdf/N2000/FR2502014DOCOB.pdf) |
| Diversité des milieux voisins | Pas de source dédiée lue. Indirect : le contexte paysager compte (Hinsley & Bellamy). **[Non vérifié]** que « plus de classes voisines = mieux » | Faible | — |
| Évolution historique | Pas de source lue sur l'effet de la perte de liaisons anciennes. La règle de Hooper (nb d'espèces ligneuses / 30 yards × 110 ≈ âge) est un ordre de grandeur rudimentaire | Faible | [NAEE](https://naee.org.uk/hoopers-hedgerow-history-hypothesis/) |
| Obstacles | Éclairage : les petits rhinolophes **évitent** les haies éclairées (lampes sodium) et font des détours. Route : muscardin observé traversant une petite route (anecdotique) | Moyen (lumière) ; faible (routes) | [Stone et al. 2009](https://www.bristol.ac.uk/news/2009/6400.html) |
| Eau | OFB : haies denses associées à des bénéfices sur l'eau (réserve en eau du sol +5 à 10 %, dérive de pesticides −10 à 90 %) mais **aucun chiffre biodiversité**. L'étude INRAE (Viaud 2019) n'a pas pu être lue (bloquée) | Faible pour la biodiversité ; service ≠ biodiversité | [OFB](https://ofb.gouv.fr/que-nous-apportent-les-haies-et-le-bocage) |
| Gain par longueur | Pas de source : c'est un calcul interne | — | — |

**Désaccords et nuances [Fait]** : (1) Gilbert-Norton conclut « les corridors valent la peine » ; Davies & Pullin concluent « preuves insuffisantes » pour les haies : ils ne mesurent pas la même chose (mouvement vs persistance de population). (2) Aucune structure de haie ne profite à tous les taxons ; une gestion uniforme peut nuire à certaines espèces menacées ([étude structurelle](https://hedgelink.org.uk/resource/the-influence-of-hedgerow-structural-condition-on-wildlife-habitat-provision-in-farmed-landscapes/)). (3) Les corridors sont moins déterminants pour les oiseaux.

**[Inférence] sur le pilote** : le DOCOB décrit le site FR2502014 comme **21 540 ha, 38 communes de l'Orne**, alors que le registre note pour H11 une emprise lat. 48,18–48,97 / lon. −0,86–0,98 (bien plus large). À vérifier en ouvrant le shapefile avant de dire « pilote Calvados/Pays d'Auge ». **MAJ 07/11 soir** : fichiers ouverts, emprise réelle ≈ 32 × 18 km (lon 0,075–0,517 / lat 48,654–48,815) ; les bornes larges du registre étaient erronées (voir `H11_controle_resultats.md`). Le rapport avec la limite officielle du site (21 540 ha) reste non vérifié.

## Étape 1 bis — Critères oubliés **[Proposé]**

| # | Critère proposé | Ce qu'il apporte en plus | Source | Données |
|---|---|---|---|---|
| P1 | **Structure de la haie** : hauteur, largeur, volume, présence d'arbres, trous | Facteur n° 1 pour les oiseaux (hauteur/largeur/arbres) ; muscardin : haies larges, hautes, non taillées | Hinsley & Bellamy ; Bright 1999 | **Aucune donnée ouverte vérifiée** : la fiche BD Haie ne décrit ni hauteur ni largeur. Relevé terrain ou MNH/LiDAR **[Non vérifié]** |
| P2 | **Arbres âgés / têtards / vergers** | Cavités pour pique-prune, chouette, pigeon colombin ; têtards : cavités en 70-120 ans contre 150-400 ans | DOCOB FR2502014 ; OFB | Aucun inventaire ouvert vérifié. Terrain |
| P3 | **Ancienneté** (présente en 1947 et en 2016) | Une haie ancienne et continue est un proxy de maturité ; remplace « évolution historique » | Hooper (faible) ; H11 | H11 (pilote seulement) |
| P4 | **Éclairage** à proximité | Barrière pour les rhinolophes | Stone 2009 ; Pinaud 2018 (non mentionné dans le résumé lu) | Jeux « trame noire » existent sur data.gouv ; **couverture Normandie non vérifiée** (page non ouverte) |
| P5 | **Proximité de réservoirs** (Natura 2000, ZNIEFF, TVB) | Ancrer les nœuds du graphe dans des habitats reconnus | Hinsley & Bellamy | INPN, SRCE : licences non lues |
| P6 | **Écart entre deux haies (trou)** | Définit à quelle distance un tronçon est « restaurable » | Pinaud 2018 : 38 m / 50 m | Calculé |
| P7 | **Relief / pente** | Utile pour le service « eau », pas pour la biodiversité | Viaud 2019 (non lu) | RGE ALTI, LO v2.0 lue |
| P8 | **Protection PLU** (H10) | Indicateur de menace, pas d'importance | — | H10 LO v2.0 |
| P9 | Orientation / ombrage | **Aucune source trouvée** : à écarter | — | — |

## Étape 2 — Définitions opérationnelles (valeurs de départ)

- **C1 Connexion + rôle stratégique (fusionnés)** : `dPC(e) = 100 × (PC_avant − PC_sans_e) / PC_avant`, avec `PC = Σij ai·aj·exp(−α·dij) / A²` (a = surface d'habitat, d = plus court chemin en m). Un tronçon sans alternative a un dPC élevé, un tronçon redondant proche de 0 : le « rôle stratégique » est **dedans**, pas ajouté. Unité : %. Paramètres : **dmax** 500 m (muscardin, Bright 1999, à vérifier), plage 250-1000 m ; **tolérance géométrique** : à mesurer sur le fichier, plage 2-20 m **[Reco, non sourcée]** ; k = 0,05 par convention **[Non vérifié]**. Calcul : Python/networkx ou Graphab.
- **C2 Habitats reliés** : surface boisée (ha) de la composante connectée. À utiliser comme **attribut des nœuds de C1** (poids ai) et en affichage, pas comme score additionnel (sinon double compte).
- **C3 Espèces à enjeux** : nb d'espèces patrimoniales par maille. **Bloqué au niveau tronçon.**
- **C4 Milieux voisins** : nb de classes d'occupation du sol dans un tampon de 50 m **hors boisements** (déjà dans C2). Tampon : à tester 25-100 m. Preuve faible.
- **C5 Ancienneté** : 1 si la haie existe en 1947 et en 2016 (H11), sinon 0 ; « liaisons perdues » = haies de 1947 absentes en 2016, candidates à la restauration.
- **C6 Obstacles** : nb de croisements route/bâtiment par tronçon candidat (BD TOPO).
- **C7 Eau** : tronçon à moins de 20 m d'un cours d'eau (BD TOPO), indicateur booléen **séparé du score biodiversité**.
- **C8 Gain par longueur** : `ΔdPC(tronçon planté) / longueur (m)`. Pas des euros.

**Recouvrements** : C1 contient « rôle stratégique » ; C2 est l'attribut `a` de C1 ; C4 exclut les boisements de C2 ; C5 et C8 réutilisent le même graphe.

## Étape 3 — Données

| Critère | Jeu | Licence lue ce jour | Statut |
|---|---|---|---|
| C1, C8 | H5 BD Haie nationale (lignes, à ouvrir en priorité) ; H3 linéaire DRAAF ; ATTENTION H7 = « emprise écologique » (surfaces), pas des lignes : à vérifier avant tout usage dans le graphe | H5 : **LO 2.0** (fiche data.gouv, mais **aucun champ décrit**, millésime non précisé) ; H7 : LO v2.0 (registre) | Utilisable après ouverture du fichier |
| C2 | **BD Forêt V2** (IGN) | **LO 2.0** ; élaborée 2007-2018 ; France entière ; les poids listés (112 Ko) sont ceux des fiches, pas des données | À télécharger |
| C4 | Occupation du sol Calvados/Manche/Orne 2015-16 (organisateurs) ; RPG | RPG : LO (registre) ; OSCOM : **non lue** ; OCS GE : fiche non ouverte | **Non vérifié** |
| C5 | H11 | LO v2.0 (registre) | Emprise à contrôler |
| C6, C7 | **BD TOPO v3.5** (IGN) | **LO 2.0** ; hydrographie, bâti, transport ; maj 6/11/2026 | À télécharger |
| C7 relief | **RGE ALTI** (IGN) | **LO 2.0** ; 1 m et 5 m ; « arrêt des mises à jour en 2024 » | Hors score |
| C3 | ODIN | Licence **non indiquée** dans la source lue ; portail public = maille 5×5, détail avec compte + demande pour les données sensibles | **Bloqué** (tronçon) |
| P4 | Trame noire (data.gouv) | Non lue | Non vérifié |
| P1, P2 | Aucun | — | **Bloqué** : relevé terrain |

Aucune donnée personnelle attendue dans BD TOPO, BD Forêt, RGE ALTI, BD Haie (les fiches n'en parlent pas : absence de mention ≠ vérification). ODIN : attention aux noms d'observateurs.

## Étape 4 — Grille finale

| Critère | Origine | Définition | Calcul | Preuve | Faisabilité 12/11 | Phrase à un élu |
|---|---|---|---|---|---|---|
| C1 Connexion + rôle | Équipe (1+3) | Perte de connectivité si on retire le tronçon | dPC (%) | Moyen (méthode) / faible (haies→populations) | **Oui** si fichier haies propre | « Si on perd ce tronçon, combien de boisements deviennent difficiles à rejoindre pour un petit animal ? » |
| C2 Habitats reliés | Équipe (2) | Surface boisée atteignable | ha de la composante | Moyen | **Oui** | « Ce tronçon relie deux bois totalisant X ha. » |
| C3 Espèces | Équipe (4) | Espèces patrimoniales | — | Faible | **Non** | « Les observations ne couvrent pas tout : on ne conclut pas à l'absence. » |
| C4 Milieux voisins | Équipe (5) | Diversité autour | nb classes hors bois | Faible | Si OSCOM lisible | « Ce que la haie borde : prairie, culture… » |
| C5 Ancienneté | Équipe (6), redéfini | Haie présente 1947 et 2016 | booléen H11 | Faible-moyen | Oui (pilote) | « Une haie ici depuis plus de 70 ans. » |
| C6 Obstacles | Équipe (7) | Coupures sur le tracé | nb croisements | Faible | Oui | « La plantation devra traverser 1 route. » |
| C7 Eau | Équipe (8) | Proximité d'un cours d'eau | booléen 20 m | Faible (bio) | Oui | « Haie en bord d'eau : à regarder à part, pour l'eau. » |
| C8 Gain/longueur | Équipe (9) | Gain par mètre planté | ΔdPC/m | Dérivé de C1 | **Oui** | « Pour 100 m de haie, on gagne X de connexion. » |
| P1 Structure | [Proposé] | Hauteur/largeur/trous | terrain | **Fort** (littérature) | **Non** | « Une haie haute et large abrite plus, mais il faut la mesurer. » |
| P2 Arbres âgés | [Proposé] | Têtards, vieux arbres | terrain | Moyen | Non | « Les vieux arbres creux sont irremplaçables. » |
| P4 Éclairage | [Proposé] | Lumière à moins de x m | raster | Moyen | Non vérifié | « Une haie éclairée est évitée par certaines chauves-souris. » |
| P5 Réservoirs | [Proposé] | Distance aux zones protégées | distance | Moyen | À vérifier | « Plus la haie touche un site protégé, plus elle compte. » |
| P8 PLU | [Proposé] | Protégée ou non | booléen H10 | n/a | Oui | « Ce tronçon est/n'est pas protégé : contexte, pas score. » |

**Groupes** — **Cœur** : C1 (avec C2 comme poids de nœuds), C8, C6 (indicateur simple). Justif. : seuls calculables avec des données licenciées et un graphe défendable. **Enrichissement** : C5, C4, C7, P5, P8. **À écarter ou reporter** : C3 (bloqué), P1/P2/P4 (pas de données, à citer en limites), P7 hors score, P9 (aucune source).

**Combinaison (code : `sensibilite.py`, réseau synthétique de 79 tronçons, 4 pondérations, 22 tronçons à dPC > 0)** — rang normalisé de dPC, surface atteinte, eau, « qualité » synthétique :

| Paire de pondérations | Spearman | Recouvrement top 10 % |
|---|---|---|
| connexion 70 % vs équilibre | 0,95 | 86 % |
| connexion 70 % vs égal | 0,89 | 86 % |
| équilibre vs égal | 0,98 | 100 % |
| connexion vs qualité 60 % | 0,58 | 71 % |
| équilibre vs qualité 60 % | 0,70 | 71 % |
| égal vs qualité 60 % | 0,75 | 71 % |

5 tronçons sur 7 restent dans le top 10 % sous les 4 pondérations. Sensibilité à dmax : rho = 0,70 à 500 m contre 1500 m, 1,00 à 1000 et 3000 m. **Lecture honnête** : le classement est stable tant que la connexion pèse au moins 25 % ; il bouge quand un critère de qualité domine. Sur un réseau synthétique avec une « qualité » aléatoire, cela montre le mécanisme, **pas un résultat sur la Normandie**. Je recommande **d'afficher dPC seul** plutôt qu'un score pondéré.

## Étape 5 — Avocat du diable
1. **« Une connexion sur carte prouve-t-elle qu'une espèce l'utilise ? »** Non. Gilbert-Norton montre +50 % de mouvement pour les corridors en général, Davies & Pullin jugent la preuve pour les haies insuffisante. On parle de connectivité *potentielle*.
2. **« Votre dmax, pourquoi 500 m ? »** Vient d'un seul rapport préliminaire sur le muscardin, à vérifier. On teste 250-1000 m et on montre la plage. Instabilité observée à 500 m sur le test synthétique.
3. **« Où est la qualité de la haie ? »** Absente : pas de donnée ouverte vérifiée (hauteur, largeur, arbres). Chaque haie est traitée comme équivalente, c'est la principale limite.
4. **« Pourquoi un graphe sans espèce ? »** Étape 1 = structure physique, étape 2 = profil écologique. Aucun groupe n'est choisi « pour le récit » ; les chauves-souris (38/50 m) et le muscardin (500 m) donnent des échelles très différentes.
5. **« Vos 1947/2010/2016 sont comparables ? »** Photo-interprétation sur un seul site Natura 2000 ; cohérence entre dates non vérifiée, emprise à contrôler (21 540 ha, Orne, selon le DOCOB). On présente l'ancienneté, pas une tendance.

## Vérifié / non vérifié
**Vérifié (via pages résumées)** : licences LO 2.0 de BD Forêt, BD Haie nationale, BD TOPO, RGE ALTI ; Graphab GPL ; résultats de Gilbert-Norton, Davies & Pullin, Hinsley & Bellamy, Pinaud 2018, Stone 2009 (résumés) ; espèces annexe II du site FR2502014. **Testé** : code de sensibilité (réseau synthétique). **Non vérifié** : définition de dPC (article non lu), toutes les distances sauf chauves-souris/muscardin, licence ODIN/OSCOM/OCS GE/trame noire/INPN, étude Viaud (bloquée), existence de données de structure des haies, emprise de H11.

## Trois décisions à prendre
1. **Profil écologique du graphe** : groupe (petits mammifères forestiers ~500 m ? chauves-souris ~38-50 m ?) et plage de dmax.
2. **Garder ou non C3 (espèces) et la qualité (P1) comme « limites affichées »**, faute de données.
3. **Confirmer le pilote** après ouverture du shapefile H11 (emprise, millésimes) ; sinon repli sur H7/H5 + BD Forêt sur un secteur du Calvados.

## Sources
Voir les liens dans les tableaux ci-dessus.
