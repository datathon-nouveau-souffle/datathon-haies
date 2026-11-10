# Reproduire les données et les calculs

## Ouvrir la démonstration sans recalcul

Le [livrable publié](../README.md) embarque les données effectivement utilisées. Les archives compactes dans `05_application/data/` servent au build ; `public/data/` et `dist/` sont des copies générées. Les fixtures servent aux tests, pas aux résultats réels.

## Reconstituer le socle et les produits

Le [GUIDE_SOCLE](../GUIDE_SOCLE.md) explique les copies locales, champs et commandes du socle. Avant un calcul, lire [CHAMPS_UTILISATION](../02_donnees/CHAMPS_UTILISATION.md), les registres et D01–D03. Les gros bruts et GeoPackages reçus ne sont pas tous versionnés ; le manifeste conserve URL, dates et SHA. Certains services vivants peuvent ne plus fournir les mêmes octets : ne pas actualiser silencieusement le cliché de référence.

| Chaîne | Instructions faisant autorité |
|---|---|
| Acquisition et préparation du socle | [GUIDE_SOCLE](../GUIDE_SOCLE.md), `03_scripts/telecharger.py`, `03_scripts/preparer_socle.py` |
| Segmentation et diagnostic de référence | [L2](../04_pipeline/l2/README.md) |
| Priorités D01 | [Priorité](../04_pipeline/priorite/README.md) |
| Historique descriptif | [Historique](../04_pipeline/historique/README.md) |
| Candidats, restaurations et variantes réelles | [C1](../04_pipeline/c1/README.md) |
| Statistiques et grille | [Secteurs](../04_pipeline/secteurs/README.md), [mailles](../04_pipeline/mailles/README.md) |
| Repères routes/hydrographie | [Contexte](../04_pipeline/contexte/README.md) |
| Rapports de sensibilité | [Sensibilité](../04_pipeline/sensibilite/README.md) |

Les scripts `02_donnees/telecharger.py` et `03_scripts/telecharger.py` ne sont pas des doublons : le premier lit le catalogue `sources.csv`, le second reconstruit le socle avec contrôles d’empreinte et refus d’écrasement. Ne pas les intervertir.

Installer les dépendances dans un environnement isolé, sans remplacer celui des autres lots :

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r 04_pipeline/l2/requirements.txt
```

Les commandes de calcul et leurs entrées exactes se trouvent dans chaque README ci-dessus. Ne pas lancer toute la collecte régionale pour simplement ouvrir le MVP. La [traçabilité](mvp/audit/UTILISATION_DONNEES.md) distingue calcul, contexte visuel, préparation et exclusion ; le catalogue D01–D49 ne signifie pas 49 bases consommées.

## Assembler une nouvelle livraison

Suivre les [instructions de livraison](../06_livrables/LIRE_MOI.md) : commit propre, `npm run paquet:local`, puis assembleur depuis la racine. Le contrôle compare build, commit, manifeste, tailles, SHA et licence. Produire dans un nouveau dossier local, sans écraser un paquet remis. La release finale existante reste immuable ; une nouvelle version se publie séparément après décision explicite.
