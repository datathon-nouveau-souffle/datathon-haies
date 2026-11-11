# Haies du bocage normand

L’application aide à explorer les haies du territoire pilote et à comprendre leur rôle dans les liaisons entre boisements. Elle permet de repérer les secteurs et les haies à examiner en priorité, puis d’explorer des tracés candidats à la restauration. La carte de référence repose sur le relevé H11 de la DREAL de 2016.

## Ce que l’on peut faire

- Explorer la carte, rechercher une commune et trier ou filtrer les haies par score. Un clic sur une haie ouvre sa fiche.
- Voir le réseau associé à une haie et repérer les haies dont le retrait simulé sépare des bois.
- Comparer les cartes historiques et consulter les scénarios de restauration avec leur gain estimé en liaisons entre boisements.
- Constituer une sélection, l’exporter, consulter les sources et préparer l’application pour un usage hors connexion.

## Comment les haies sont classées

Le **score individuel** combine trois critères. La contribution aux liaisons entre boisements compte pour 50 %, la part de prairies et pelouses naturelles proches pour 25 % et la diversité des milieux voisins pour 25 %. Les deux derniers critères sont mesurés dans un rayon de 100 mètres.

Le **score global** combine 80 % du score individuel et 20 % de la moyenne pondérée des scores individuels des haies qui la touchent directement dans le même réseau. Pour une haie isolée, le calcul reprend son score individuel avant normalisation. Le résultat est ramené entre 0 et 1 sur l’ensemble de référence de 2016. La carte le représente en six classes de couleur.

Le panneau **Haies clés** propose aussi un classement fondé sur un autre indicateur : le nombre de paires de boisements que le retrait simulé d’une haie déconnecterait. Cet indicateur répond à une question précise sur la structure du réseau.

## Comment l’application a été pensée

La carte reste au centre de l’exploration. La fiche présente les résultats en questions-réponses dans l’onglet **Grand public**, ouvert par défaut. L’onglet **Expert** donne accès aux méthodes, pondérations et limites. Les commandes restent accessibles dans les deux lectures.

L’indice est expérimental. Les contacts entre tracés décrivent le réseau cartographié et les scénarios donnent des estimations. Les décisions de restauration demandent une vérification sur le terrain, notamment parce que la référence date de 2016.

Pour approfondir, voir la [méthode de calcul](05_analyse_criteres/INDICE_IMPLEMENTE.md) et la [définition du voisinage](05_analyse_criteres/QUARTIER_V3.md).
