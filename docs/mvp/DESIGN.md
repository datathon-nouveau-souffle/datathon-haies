# Direction de design — sobre, épurée et travaillée

Préférence explicite de Rayan : couleurs discrètes, aucune couleur vive destinée à attirer l’œil. La carte et les informations utiles constituent le contenu principal.

## Direction retenue

Fond gris très clair légèrement verdâtre, panneaux blancs, texte sombre et accent sauge désaturé. Eau en bleu ardoise ; avertissements en brun terre sombre, accompagnés d’un libellé et d’un pictogramme. Aucun dégradé décoratif, grande bannière promotionnelle, ombre lourde ou animation permanente. Les indications importantes restent contrastées et compréhensibles.

| Rôle | Valeur initiale | Usage |
|---|---|---|
| Fond | #f7f8f6 | espace général |
| Surface | #ffffff | panneaux et listes |
| Texte | #24312e | titres et contenu |
| Texte secondaire | #5b6761 | métadonnées lisibles |
| Accent | #486557 | action sélectionnée et focus |
| Accent pâle | #e7ede8 | surface sélectionnée |
| Séparateur | #d9dfda | structure décorative seulement |
| Bord de contrôle | #7b8981 | délimitation fonctionnelle |
| Eau | #5d7584 | couche et légende |
| Avertissement | #7b4e3d | texte/icône d’attention |

Ces couleurs sont centralisées dans `05_application/src/styles/tokens.css`. Les séparateurs pâles ne servent pas de seul repère pour un contrôle. Mesurer chaque paire réelle texte/fond et état de focus ; viser WCAG AA (4,5:1 texte courant et 3:1 grands textes/composants concernés). La palette n’est pas une certification de l’interface entière.

## Composition

En bureau : barre haute compacte avec nom/secteur, carte dominante, panneau latéral de largeur régulière pour recherche, liste et détail. Le détail utilise le même espace ou une zone clairement distincte ; pas d’empilement de fenêtres. Sur petit écran : bascule explicite carte/liste et détail accessible, sans forcer la lecture dans une moitié minuscule de carte.

```text
┌ Nom du projet        Secteur / année       Sources ┐
├ Recherche / vues ┬─────────────────────────────────┤
│ Filtres         │                                 │
│ Liste ou fiche  │              Carte              │
│                 │                       Légende   │
└ Sélection       ┴─────────────────────────────────┘
```

Typographie système locale, taille de texte courant cible 16 px, labels généralement 14 px ; échelle courte et poids mesurés, alignement à gauche, chiffres alignés dans les tableaux. Espacements basés sur 4/8/12/16/24/32 px ; bordures légères, rayons modérés. Ne pas mettre les labels en majuscules pour décorer.

## Carte et états

Haies et bois dans des tons proches mais différenciés par densité/épaisseur et légende ; candidats en tirets et ajout clairement identifié. Une priorité n’apparaît que si le calcul existe. Palette historique divergente peu saturée, échelle et valeur lisibles. Ne jamais transmettre catégorie/statut uniquement par couleur. Le fond est facultatif et reste discret.

Focus visible, zones d’action confortables, boutons nommés, ordre clavier cohérent, tableaux/listes en alternative à la carte, mouvement réduit respecté. Les erreurs indiquent l’action possible ; la donnée fictive reste signalée malgré la sobriété visuelle. Chaque évolution de design passe par capture bureau/mobile et contrôle clavier. Impression sur fond blanc avec unités et provenance.

## Moment de validation

Étape 3 : présenter disposition et composants avant les fonctions détaillées. Une retouche par Rayan est intégrée à cette étape et aux variables communes. Étapes suivantes : ajustements locaux avec contrôles ciblés, sans nouvelle direction graphique implicite.

**Étape 3 réalisée (8 novembre, Claude/C0).** Tokens dans `05_application/src/styles/tokens.css` (palette ci-dessus inchangée, plus `accent-strong` #3a5246, `warning-soft` #f6efeb et quatre teintes de couches). Contrastes remesurés par test à chaque `npm test`. Composants et disposition visibles sur `?composants` et `?paquet=<dossier>`. Une retouche demandée passe par les tokens et les composants communs.
