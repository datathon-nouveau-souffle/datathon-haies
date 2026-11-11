import type { PaquetDonnees } from '../../core/contracts/modele';

export async function chargerCoucheContexte(p: PaquetDonnees, id: 'routes' | 'hydrographie') {
  const resultat = await p.chargerContexte?.();
  if (resultat?.etat !== 'disponible') return { erreur: 'Contexte indisponible (fichier refusé ou non chargé).' } as const;
  if (!resultat.donnees.couches.some(couche => couche.id === id)) return { erreur: 'Couche indisponible.' } as const;
  return { donnees: resultat.donnees } as const;
}
