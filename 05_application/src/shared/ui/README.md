# src/shared/ui

Composants communs (étape 3), sans framework ni dépendance : fabriques DOM qui renvoient des éléments. Tout texte est inséré par `textContent`. Aucun composant ne connaît Leaflet, l’état global ou une formule d’indicateur.

| Composant | Fichier | Garanties |
|---|---|---|
| `bouton` (principal, secondaire, discret, bascule `aria-pressed`, désactivé) | `controles.ts` | hauteur 40 px, focus visible, libellé explicite |
| `champ` (texte, recherche) | `controles.ts` | `label` relié, aide par `aria-describedby`, `autocomplete="off"` |
| `cases` (groupe de filtres) | `controles.ts` | `fieldset` + `legend`, case et libellé dans une même cible |
| `onglets` | `onglets.ts` | motif APG : flèches, Début/Fin, tabindex mobile, panneaux reliés |
| `panneau`, `legende`, `tableau` | `affichage.ts` | légende par forme de trait (jamais la couleur seule) ; `null` affiché « non calculé », jamais 0 ; nombres alignés |
| `etatChargement`, `etatVide`, `etatErreur`, `banniereFictive` | `affichage.ts` | l’erreur est annoncée (`role="alert"`) et propose une action ; bannière fictive persistante |

Formats français (longueurs, surfaces, comptes) : `src/shared/format/nombres.ts` (`Intl.NumberFormat`, espaces insécables). Galerie de tous les états : `?composants` (`src/app/galerie.ts`).
