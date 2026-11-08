# Quel périmètre retenir pour le MVP ?

Analyse finale du 8 novembre 2026

**Périmètre de travail retenu à la demande de Yann : voir [les consignes modèle et carte](../../MVP_PERIMETRE.md).** Les téléchargements restent suspendus.

## Recommandation

**Retenir le site Natura 2000 FR2502014 « Bocages et vergers du sud Pays d’Auge », dans l’Orne, avec H11 2016 et ses boisements comme état de référence.** C’est le candidat le mieux documenté et le plus directement exploitable pour la démonstration de connectivité structurelle parmi les périmètres comparés. Cette recommandation confirme le démarrage choisi par l’équipe ; elle ne change pas les lots réseau ou site.

Le site mesure **215,11 km²** sur sa géométrie officielle. Son rectangle englobant mesure 32,09 × 18,35 km : ce rectangle n’est pas la superficie du site. L’intersection avec ADMIN EXPRESS COG 2026 le situe entièrement dans le département 61 et recoupe partiellement **29 communes** (seuil descriptif : plus de 1 m² d’intersection ; quelques franges sont très petites).

![Localisation du candidat H11](CARTE_PERIMETRES.png)

## Périmètre de cette comparaison

La collecte a visé les cinq départements normands. **24 archives sont livrées pour 25 lots WFS configurés**, en plus du socle de Rayan et des petits fichiers D11/D14/D35/D45. À la demande de Yann, les téléchargements sont suspendus pour réduire le périmètre et travailler avec ce qui est déjà disponible. Le bâti régional reste incomplet et non livré ; son cache est conservé. **Le bâti du pilote est déjà dans le socle de Rayan** et la collecte régionale n’est pas nécessaire pour démarrer ce MVP. Voir [la pause documentée](PAUSE_COLLECTE.json).

Les pistes D01–D49 ne sont pas toutes reçues. Un socle régional volumineux n’est pas automatiquement un état géographique homogène prêt pour un graphe. Le [plan réduit](MVP_REDUIT.md) limite le premier réseau à deux couches H11 ; MOS et limite officielle servent à la présentation.

La comparaison porte sur les cinq départements, le site H11 et l’alternative locale AUCAME connue dans la copie historique de Yann. Elle ne constitue pas une optimisation exhaustive sur chaque commune, ni une recherche de la zone biologiquement la plus importante. Les critères sont explicités dans [la méthode](METHODE_CHOIX_PERIMETRE.md).

## Comparaison des données effectivement disponibles

| Périmètre | Points favorables | Limites déterminantes | Usage conseillé |
|---|---|---|---|
| Normandie entière | Haies départementales 2016/2022, haies/forêt/routes/rail/hydro IGN, ZNIEFF, RPG 2024 et fond administratif reçus ; plusieurs archives DREAL dans le socle | Bâti régional incomplet ; millésimes et méthodes hétérogènes ; MOS 2015–2016 reçu seulement pour 14/50/61 ; bruts régionaux encore à préparer ; pas d’appariement temporel validé | Réserve de données et carte de contexte ; trop d’incertitudes pour un classement écologique régional dans ce MVP |
| Calvados (14) | Deux couches de haies, MOS 2015–2016 ; inventaire AUCAME 2012/2016/2020 disponible localement sur son propre territoire | AUCAME ne couvre pas nécessairement tout le département ; grain Calvados non reçu ; relevés annuels Rigal locaux jusqu’en 2013, pas jusqu’en 2020 | Alternative locale pour une démonstration centrée sur l’évolution du bocage, sous conditions ci-dessous |
| Manche (50) | Deux couches de haies, MOS 2015–2016 complet reçu, couches communes IGN/RPG | Grain Manche non reçu ; aucun couple historique haies + boisements à trois dates déjà contrôlé ici comme H11 ; géométries du MOS brut à auditer | Extension envisageable après préparation ciblée |
| Orne (61) entier | MOS 2015–2016, archive grain 2023, haies 2016/2022 et couches communes ; H11 présent dans le département | La cohérence démontrée sur H11 ne s’étend pas automatiquement aux quelque 6 143 km² géométriques du département ; grain 2023 reste un contexte modélisé | Meilleure réserve d’extension autour du pilote ; conserver les dates distinctes |
| Eure (27) | Couches communes IGN/RPG et deux couches de haies reçues | Le service haies 2016 annonce 2 731 569 objets contre 52 293 en 2022 ; cet écart demande une investigation de segmentation/couverture. MOS 2015–2016 non reçu | Ne pas commencer une comparaison historique ici à partir des seuls nombres d’objets |
| Seine-Maritime (76) | Couches communes IGN/RPG et haies 2016/2022 reçues ; relevés Rigal départementaux jusqu’en 2017 dans l’audit local | MOS 2015–2016 non reçu ; le MOS 2009 cité n’est pas reçu et ne remplace pas ce millésime ; coïncidence locale/protocole des relevés faune non validés | Alternative à réexaminer si l’objectif devient prioritairement naturaliste |
| **H11 / FR2502014 (61)** | **Six couches haies/bois 1947/2010/2016 ; état 2016 commun ; MOS 2015–2016 ; contrôles locaux déjà approfondis ; fichiers exacts reçus** | Graphe et franchissements à contrôler ; dates historiques attributaires ambiguës ; faune et qualité biologique des arbres non validées ; contexte IGN plus récent | **Premier MVP structurel recommandé** |

La présence de la forêt, des obstacles ou du RPG est une disponibilité de source ; elle ne signifie pas que ces objets appartiennent à un même état temporel. Les archives SHAPE-ZIP départementales ont des comptes/CRC contrôlés, sans garantie exhaustive de validité géométrique ni d’unicité inter-tranches.

## Pourquoi H11 est le choix le plus solide pour la V1

1. **Une base haies + boisements de même état de référence.** Le fichier 2016 comporte 18 117 objets linéaires au total, toutes valeurs de `Nature` confondues. Dans le périmètre officiel, 15 057 objets `Nature=haie` présentent une longueur positive, pour environ 1 625,3 km après intersection descriptive. Les autres catégories CR/ZB/zb restent distinctes. Les boisements 2016 touchant le site avec une surface positive sont 577, avec 14,50 km² après union.
2. **Des entrées reproductibles déjà contrôlées.** Le socle reçu passe la vérification des 13 sources ; les 43 empreintes H11 concordent. Les fichiers SHP/SHX/DBF/PRJ des six couches ont également été revérifiés avant les nouvelles mesures. Les 19 copies préparées ont été contrôlées par Rayan ; elles restent distinctes des archives brutes reçues par Yann.
3. **Une matrice paysagère proche de 2016.** La couverture du MOS Orne sur le site est rapportée à 100 % dans les contrôles existants ; les réparations de 245 géométries dans la copie de travail sont tracées. Ce n’est pas une validation biologique des classes.
4. **Un historique disponible sans inventer de suivi.** Les trois états sont présents. Leur comparaison nécessite encore un rapprochement géométrique, une lecture des dates et des différences de précision ; on ne joint pas les années par `id` et on n’interprète pas les écarts de comptes comme une évolution démontrée.
5. **Une emprise maniable et explicable.** Les communes, les sources et les limites sont identifiables. Cela facilite des scénarios précalculés et une démonstration courte, sans charger toute la Normandie dans le navigateur.

Les intersections mesurées se trouvent dans [COUVERTURE_CANDIDAT_H11.json](COUVERTURE_CANDIDAT_H11.json), avec le [contour officiel en EPSG:2154](CANDIDAT_H11_2154.geojson). La présence des six couches historiques est retrouvée dans 24 des 29 communes recoupées ; il s’agit de présence d’objets, **pas d’un taux d’exhaustivité de l’inventaire**.

### Principales portions communales du site

Tableau trié par surface du site dans la commune, pas par priorité écologique. Aucun territoire communal entier n’est recommandé à partir de cette seule intersection.

| Code INSEE 2026 | Commune | Partie du site (km²) | Objets haie 2016 avec longueur positive |
|---|---|---:|---:|
| 61474 | Gouffern en Auge | 50,36 | 3 336 |
| 61150 | Échauffour | 24,71 | 1 864 |
| 61389 | Sainte-Gauburge-Sainte-Colombe | 17,59 | 1 415 |
| 61317 | Orgères | 12,16 | 818 |
| 61138 | Croisilles | 11,41 | 728 |
| 61244 | Mahéru | 8,21 | 711 |
| 61328 | Le Pin-au-Haras | 8,10 | 539 |
| 61268 | Ménil-Hubert-en-Exmes | 7,90 | 619 |

Un objet traversant une frontière peut être compté dans plusieurs communes ; ne pas additionner ces comptes pour retrouver des objets uniques.

## Limites qui restent importantes même sur ce pilote

- **Contexte daté différemment :** routes, rail, bâti et haies IGN du socle sont plus récents que H11 2016. Ils doivent rester des couches de contexte explicitement datées ; les traiter comme obstacles certains en 2016 exigerait une justification ou une sensibilité. Les dates de création en base ne sont pas les dates d’apparition sur le terrain.
- **Bords du réseau :** le périmètre d’affichage n’est pas une consigne de découpe aveugle du graphe. Conserver le contexte historique disponible et tester les effets de bord ; un tampon de 2 km n’est ni une distance de dispersion, ni une preuve que H11 couvre cet extérieur. Ne pas compléter silencieusement un réseau 2016 avec des haies IGN récentes.
- **Habitats Natura détaillés :** couverture rapportée de 0,00455 % du pilote, malgré des milliers d’objets voisins. Cette couche ne constitue pas son inventaire complet d’habitats.
- **Humides et grain :** les 7,82 % de surface représentée par l’inventaire humide ne mesurent pas son exhaustivité. Le grain 2023 couvre le pilote dans les contrôles existants, mais reste un indicateur modélisé et plus récent.
- **Espèces et arbres :** pas d’export ODIN contrôlé ; pas d’inventaire local ouvert vérifié des cavités, têtards ou gestion. Les relevés STOC de l’audit historique ne suffisent pas à valider un impact biologique local ni une tendance causale.
- **Modèle :** profil écologique, tolérance de raccord, franchissements et adoption de dPC restent à valider. Aucun poids de score ou seuil de dispersion n’est choisi par cette analyse.
- **Portée de la démonstration :** l’état de référence est historique. Une recommandation d’intervention actuelle demande une actualisation locale et une vérification de faisabilité ; le choix de H11 ne fournit pas ces validations.

## Alternative conditionnelle : AUCAME / Caen Normandie Métropole

La copie historique locale comporte les inventaires 2012/2016/2020 : 40 729 / 40 113 / 39 257 objets, avec continuité, strate et milieux voisins. Cela en fait une alternative sérieuse si l’équipe privilégie une carte d’évolution récente du bocage et ces attributs. Cette source ne doit pas être étendue à tout le Calvados sans vérifier son emprise d’inventaire.

L’audit local trouve un recouvrement potentiel avec huit carrés STOC Rigal dans des fenêtres de diagnostic de 2 km ; ces fenêtres ne sont pas les emprises officielles de suivi. Dans le Calvados, les relevés annuels de ce dépôt se terminent en 2013 : ils ne justifient pas une analyse biologique des changements jusqu’en 2020. À Fontenay-le-Marmion, le prototype local a un recouvrement exploratoire en 2012, mais la précision des points et l’effort de suivi restent à valider.

Cette alternative demande de confirmer les droits exacts de redistribution AUCAME (source annoncée en open data), partager son cliché dans le dépôt commun, contrôler la comparabilité des trois inventaires et reconstruire le socle de calcul. **Elle est moins immédiatement prête que H11 pour l’objectif structurel actuel.** Sources de l’audit historique : [AUCAME](https://polesmetropolitains.fr/caen-metropole/schema-de-coherence-territoriale-et-amenagement/mise-en-oeuvre-schema/trame-verte-et-bleue-et-haies/) et [dépôt Rigal](https://doi.org/10.5061/dryad.c2fqz616h). Aucun relevé naturaliste individuel n’est redistribué avec ce rapport.

## Passage au MVP proposé

- À l’équipe : confirmer ou discuter cette recommandation ; elle ne modifie pas `PLAN_MVP.md` à elle seule.
- À Rayan : conserver H11 2016 + boisements, documenter le traitement de CR/ZB/zb et les effets de bord, contrôler le réseau puis les trois cas prévus avant les indicateurs/scénarios.
- À Marius : afficher le millésime 2016 et la portée structurelle, distinguer contexte récent et état de référence, utiliser les exports de contrat ; un indicateur non calculé reste `null`.
- Côté données : conserver la réserve régionale, les licences/empreintes et les copies dérivées tracées. La copie des prairies RPG sans identifiants d’exploitation est la seule version de cette couche destinée au partage.

## Sources et reproductibilité

- Réceptions : [WFS_RECUS.md](WFS_RECUS.md), [livraisons_github.json](livraisons_github.json), [socle reçu](RECEPTION_SOCLE.json), [archives régionales du socle](ARCHIVES_REGIONALES_DANS_SOCLE.json).
- Mesures nouvelles : [script d’intersection H11](scripts/analyser_couverture_h11.py), [contrôles D46](D46_CONTROLE.json) et [script de carte](scripts/carte_perimetres.py). Calculs métriques sur géométries reçues, sans simplification ; carte simplifiée uniquement pour affichage. La surface officielle mesurée concorde avec le contrôle existant à la précision numérique.
- Vérification des invariants : [contrôle de l’analyse](CONTROLE_ANALYSE_PERIMETRES.json), reproduit par [ce script](scripts/verifier_analyse_perimetres.py).
- Contrôles antérieurs repris comme résultats rapportés : [couverture et dates](../../04_controles/couverture_et_dates.json), [résultats](../../04_controles/RESULTATS_CONTROLES.md), [synthèse des copies préparées](../../04_controles/SYNTHESE.md). Les pourcentages MOS/grain/habitats/humides ne sont pas présentés comme de nouvelles mesures de cette analyse.
- Les audits AUCAME/STOC du 23 octobre sont conservés dans la copie historique de Yann ; leurs résultats sont des éléments antérieurs, pas un nouvel audit exhaustif des données faunistiques disponibles en Normandie.

Cette recommandation porte sur la cohérence et la faisabilité des données du MVP. Elle ne classe pas les territoires selon leur valeur écologique et ne mesure pas l’effet réel d’une plantation.
