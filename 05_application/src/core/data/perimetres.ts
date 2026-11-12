import type {PaquetDonnees} from '../contracts/modele';
/** Description des univers existants : ne filtre ni ne recalcule le réseau. */
export function perimetres(p: PaquetDonnees) {
  if(p.fictif)return {reseau:'Exemple fictif : aucun périmètre réel déduit de ces géométries.',statistiques:'Statistiques du paquet fictif.'};
  const calcule=p.extensions.priorites.etat==='disponible'||p.extensions.sensibilite.etat==='disponible'||p.extensions.restaurations.etat==='disponible';
  return {
    reseau:calcule?'Les calculs portent sur toute la zone d’étude, y compris au-delà du site Natura 2000. Choisir une commune change l’affichage, pas les calculs.':'Cette carte ancienne sert à comparer ; les calculs portent sur 2016.',
    statistiques:'Les chiffres par secteur et l’historique portent sur le site Natura 2000 seul : leurs totaux diffèrent de ceux des calculs.'
  };
}
