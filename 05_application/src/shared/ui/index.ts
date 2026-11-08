// Composants communs (étape 3). Aucun ne dépend de Leaflet, de l’état global ni d’une formule d’indicateur.
export { el, idUnique, svg } from './dom';
export { bouton, champ, cases, type OptionsBouton, type OptionsChamp, type OptionCase } from './controles';
export { onglets, type Onglet } from './onglets';
export {
  LIBELLE_ABSENT,
  banniereFictive,
  echantillon,
  etatChargement,
  etatErreur,
  etatVide,
  legende,
  panneau,
  tableau,
  type Colonne,
  type EntreeLegende,
  type MotifLegende,
} from './affichage';
