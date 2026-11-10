# Indice de contexte bocager — dossier de travail

**Audit réalisé et propositions prêtes à discuter. Aucun classement définitif produit.**

Rayan a confirmé : indice général de contexte bocager d’abord, profils d’espèces plus tard. Marius et l’équipe s’occupent du design ; aucun changement de l’IHM dans cette étude.

## Résultats principaux

- 19 couches locales effectivement contrôlées ; géométries préparées valides, identifiants uniques.
- 9 fiches officielles data.gouv relues, MOS Orne et Licence Ouverte 2.0 également vérifiés.
- MOS couvrant le pilote ; habitats Natura 2000 détaillés limités à 0,00455 % de sa surface : pas d’inventaire général possible avec cette seule couche.
- ODIN exportable avec le compte de Rayan : contrôle de 3875 observations à Gacé. Précision souvent absente, localisations fréquemment agrégées : pas de note espèces par haie prête à l’emploi.
- 121 haies et 363 voisinages testés sur les géométries originales, sans note globale officielle.
- 18 simulations montrent une forte dépendance du prototype aux normalisations et pondérations : le choix n’est pas une formalité d’affichage.
- 13 scénarios de restauration mais 12 tracés géométriques distincts : un doublon 1947/2010 vérifié sur les originaux.
- 11 tests de fonctions mathématiques réussis. Données et application préexistantes préservées.

## Lecture conseillée

1. [AUDIT_DONNEES.md](AUDIT_DONNEES.md) : ce qui existe réellement, licences, champs, couvertures et limites.
2. [CRITERES_ET_FORMULES.md](CRITERES_ET_FORMULES.md) : propositions 0–1, sens de 0/1, critères prêts ou conditionnels.
3. [AGREGATION_ET_VALIDATION.md](AGREGATION_ET_VALIDATION.md) : poids familiaux proposés, valeurs manquantes, simulations et protocole.
4. [EXEMPLES_IHM.md](EXEMPLES_IHM.md) : explications calculées pour deux exemples réels, sans intervention sur le design.
5. [SOURCES_ET_JUSTIFICATIONS.md](SOURCES_ET_JUSTIFICATIONS.md) : sources primaires et portée exacte.
6. [REPRISE.md](REPRISE.md) : commandes, état courant et prochaine action pour une autre personne ou IA.

## Ce qu’il faut trancher avant le calcul final

- Ce que l’indice valorise exactement : rôle dans les liaisons, contexte de prairies/vergers, hétérogénéité, ou combinaison explicite.
- La variante de surface d’habitats, la normalisation des connexions, les classes et rayons de voisinage.
- Le sens de la diversité : davantage de classes ne signifie pas automatiquement davantage de biodiversité.
- Le maintien de l’eau et des obstacles comme contexte/alertes ou leur inclusion dans un objectif distinct justifié.
- Les poids par famille et les règles de comparabilité. Pas de remplacement des données manquantes par zéro.

Les scripts et résultats sont fournis pour poursuivre sans repartir de zéro. L’absence de note finale est volontaire : le prompt exige de présenter les choix avant ce classement.
