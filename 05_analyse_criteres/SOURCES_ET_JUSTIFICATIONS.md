# Sources et portée des justifications

Consultation : 10 novembre 2026. Les liens ci-dessous sont des sources primaires ou des organismes producteurs. Les propositions de formules et de pondérations du projet restent des choix à valider.

| Source | Ce qu’elle étaye ici | Ce qu’elle ne valide pas |
|---|---|---|
| [OCDE/UE/JRC, 2008, Handbook on Constructing Composite Indicators](https://doi.org/10.1787/9789264043466-en) | Organisation de la construction d’un indice, normalisation, dépendances, pondérations et sensibilité | Valeurs de nos poids, choix de nos rayons ou interprétation biologique |
| [Davies et Pullin, 2007, Landscape Ecology](https://kar.kent.ac.uk/28300/) | Distinction entre corridors potentiels, usages observés et preuves sur les populations | Une validation générale du graphe H11 pour toutes les espèces ; revue ancienne à compléter pour un profil ciblé |
| [Saura et Pascual-Hortal, 2007, Landscape and Urban Planning](https://doi.org/10.1016/j.landurbplan.2007.03.005), [copie auteur](https://www2.montes.upm.es/personales/saura/pdf/saura_and_pascualhortal_2007_laup.pdf) | Intérêt de distinguer quantité d’habitat, connexions et importance par retrait d’un élément | Notre formule H_perte n’est pas le PC/dPC de l’article : elle reste un ratio binaire de paires pondérées ; aucune dispersion calibrée n’est ajoutée |
| [Lecoq et al., 2022, Journal of Ecology](https://doi.org/10.1111/1365-2745.13911) | Étude de la quantité d’habitats et de l’hétérogénéité du paysage pour les assemblages végétaux de haies/prairies | Une fonction de préférence universelle, une distance biologique de 100 m ou une équivalence entre bâti et milieux semi-naturels |
| [Baudry et al., 2022, Sciences Eaux & Territoires](https://revue-set.fr/article/view/7083) | Articulation entre caractéristiques des haies et réseau bocager ; métriques évaluées avec des groupes biologiques définis | Nos données IGN n’ont pas les relevés de structure nécessaires au PGDH ; les neuf critères de physionomie cités dans cet article ne sont pas les neuf thèmes du Google Doc |
| [DREAL Normandie, fonctions des haies](https://www.normandie.developpement-durable.gouv.fr/les-differentes-fonctions-des-haies-a6515.html) | Rôle de la disposition des haies, pente et talus dans la discussion sur l’eau | Un effet hydrologique chiffré à partir de la seule proximité d’un cours d’eau ; page indexée consultée, ouverture directe refusée 403 |
| [Cerema, obstacles aux continuités, janvier 2026](https://www.cerema.fr/fr/actualites/identification-priorisation-obstacles-aux-continuites) | Besoin d’identifier et qualifier les obstacles et les possibilités de défragmentation | Une pénalité routière générique déduite d’une intersection en plan |
| [ODIN, tutoriels](https://odin.anbdd.fr/static_pages/tutoriels) | Fonctionnement de la recherche, des exports et des métadonnées | L’exhaustivité des observations ou une précision individuelle garantie |
| [ANBDD, références techniques](https://www.anbdd.fr/biodiversite/connaissance/le-sinp-regional/references/), [charte ODIN v 2.2](https://www.anbdd.fr/charte_odin_v2-2-2/) | Cadre d’accès et de diffusion à distinguer selon la sensibilité ; charte retrouvée depuis la page officielle | L’assimilation d’un accès utilisateur à une autorisation de publier des localisations sensibles précises |

La page CHLOE/INRAE du grain bocager a été retrouvée mais son ouverture directe a échoué. L’article de Baudry et al. est la source méthodologique lue ici pour ce contexte. La documentation propre du produit Orne et son millésime restent déterminants ; ne pas convertir ses classes DN en score sans les relire.

## Fiches des données relues

Les neuf fiches data.gouv suivantes ont répondu 200 via l’API officielle ; licence lov 2 enregistrée. Réponses complètes, dates et SHA dans preuves/sources_live.json et fiche_live_*.json.

- [H11 haies et bois du pilote](https://www.data.gouv.fr/datasets/haies-et-zones-boisees-du-site-natura-2000-fr2502014-bocages-et-vergers-du-sud-pays-dauge-normandie).
- [BD TOPO IGN](https://www.data.gouv.fr/datasets/bd-topo-r).
- [BD Haie IGN](https://www.data.gouv.fr/datasets/bd-haie).
- [BD Forêt IGN](https://www.data.gouv.fr/datasets/bd-foret-r).
- [Habitats Natura 2000 version 20260325](https://www.data.gouv.fr/datasets/carte-de-synthese-des-habitats-dans-les-sites-natura-2000-de-normandie-occidentale-14-50-61-version-20260325).
- [Zones humides Normandie](https://www.data.gouv.fr/datasets/zones-humides-normandie).
- [Grain bocager Orne 2023](https://www.data.gouv.fr/datasets/grain-bocager-5m-4-classes-2023-orne-normandie).
- [Corridors SRCE Basse-Normandie](https://www.data.gouv.fr/datasets/srce-corridors-basse-normandie).
- [Périmètres Natura 2000 Directive Habitats](https://www.data.gouv.fr/datasets/natura-2000-directive-habitats-zsc-sic-psic-normandie).

Le [MOS Orne](https://www.datanormandie.fr/visualisation/information/?id=b362594f-cd73-486d-96e5-1c77a88f3c7d) a été relu sur sa propre fiche (HTTP200 par requête directe) ; licence affichée Licence Ouverte v 2.0. Le texte [Etalab LO2](https://www.etalab.gouv.fr/wp-content/uploads/2017/04/ETALAB-Licence-Ouverte-v2.0.pdf) est conservé dans les preuves. Attributions et dates restent à reporter dans les résultats dérivés.

## Sources de cadrage

Le Google Doc « Datathon » a été exporté depuis l’onglet existant avec les droits du compte de Rayan, sans modification. Son URL et une copie locale sont conservées dans la reprise. Le catalogue DOCX fourni par les organisateurs a été extrait pour lecture. Les limites des registres antérieurs sont réévaluées quand les fichiers ou l’export ODIN apportent une preuve nouvelle ; un statut ancien ne devient pas automatiquement vrai aujourd’hui.
