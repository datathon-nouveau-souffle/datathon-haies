# Indice expérimental — 10 novembre 2026

Demande de Rayan : implémenter les critères calculables et leur restitution. Première version exploratoire, sans validation écologique ni classement officiel.

## Reproduction

Depuis le parent du dépôt :

```sh
.venv-socle/bin/python depot-organisation/05_analyse_criteres/scripts/calculer_indice.py --socle 02_donnees/preparees --application depot-organisation/05_application
```

Puis `npm run build` dans `05_application`. Les sources restent en lecture seule. Le fichier gzip de résultats est décompressé au build, servi localement et inclus dans la copie hors connexion. Le fichier produit contient les empreintes SHA256 des sources et les paramètres. Aucune donnée ODIN personnelle n'est utilisée.

## Choix exploratoires explicites

Voisinage de 100 m autour de la ligne H11 originale en Lambert 93. Ce rayon est une échelle d'analyse paysagère exploratoire, sans signification de dispersion animale.

- Connexions C = ln(1+paires perdues)/ln(1+2719), poids 0,50.
- Prairies P = surface de l'union des classes MOS « Prairies naturelles » et « Pelouses naturelles » dans le voisinage / surface du voisinage, poids 0,25.
- Diversité D = entropie des proportions surfaciques des classes MOS niveau 3 / ln(nombre de classes du jeu), poids 0,25.
- Score = 0,50 C + 0,25 P + 0,25 D. La diversité est ici valorisée par préférence exploratoire ; cette valorisation n'est pas universelle pour les espèces.

Les deux critères paysagers partagent une famille de poids 0,50. Ces préférences sont dérivées du prototype documenté dans AGREGATION_ET_VALIDATION.md. Elles restent à tester et à valider par l'équipe. Le score n'est ni une probabilité ni une mesure de qualité écologique. Les sources et justifications conceptuelles sont dans SOURCES_ET_JUSTIFICATIONS.md.

Couverture MOS mesurée sur l'union des intersections. Un voisinage incomplet rend ses deux critères manquants et le score global nul au sens JSON (`null`), jamais zéro. Une marge de 1e-6 absorbe les écarts numériques. Les poids ne sont pas renormalisés individuellement. Bornes et contributions sont conservées.

## État réel et limites

15 520 haies calculées, 15 520 scores complets dans ce cliché. Eau : distance au cours d'eau cartographié le plus proche et part de l'inventaire humide. Routes : nombre de contacts XY. Ces descripteurs ne contribuent pas au score ; aucun franchissement, effet hydraulique ou déplacement de faune n'est déduit.

Habitats : les boisements restent décrits par le réseau associé ; aucun nouveau score surfacique H n'est ajouté, afin de conserver une définition claire et de ne pas doubler implicitement C. Espèces, structure physique des haies et qualité des habitats : non calculées. Historique hors score. Les scénarios de restauration conservent leurs gains et leurs longueurs existants ; aucun score composite de restauration n'est publié.

La fiche 2016 affiche le score et ses trois contributions, les poids, la couverture, les descripteurs eau/routes et les limites. Les cartes historiques et les fixtures n'affichent pas ces scores. Le chargement échoué laisse le reste de la fiche utilisable.

À poursuivre : sensibilité sur les 15 520 haies (rayons, poids, normalisations), qualification des obstacles, choix de la définition de H et validation de la valorisation paysagère. La comparabilité écologique et la robustesse ne sont pas établies par le seul contrôle numérique.
