import type {PaquetDonnees} from '../contracts/modele';
/** Description des univers existants : ne filtre ni ne recalcule le réseau. */
export function perimetres(p: PaquetDonnees) {
  if(p.fictif)return {reseau:'Exemple fictif : aucun périmètre réel déduit de ces géométries.',statistiques:'Statistiques du paquet fictif.'};
  const calcule=p.extensions.priorites.etat==='disponible'||p.extensions.sensibilite.etat==='disponible'||p.extensions.restaurations.etat==='disponible';
  return {
    reseau:calcule?'Réseau de calcul : étude H11 complète, objets entiers, y compris au-delà du site officiel. Le choix d’une commune filtre l’affichage, sans recalculer ce réseau ni ses gains.':'Ce cliché descriptif ne reprend pas le réseau ni les priorités de référence 2016.',
    statistiques:'Statistiques et historique descriptif : tracés découpés au périmètre officiel Natura 2000 FR2502014. Leurs totaux ne portent pas sur le même univers que le réseau H11 entier.'
  };
}
