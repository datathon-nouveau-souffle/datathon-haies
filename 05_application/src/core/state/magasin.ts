/** Magasin minimal (≈ 30 lignes, sans dépendance) autour du réducteur pur. */
import { chargerPaquet, type OptionsChargement } from '../data/charger';
import { ETAT_INITIAL, type Action, type EtatApplication } from './etat';
import { reduire } from './reducteur';

export type Abonne = (etat: EtatApplication, precedent: EtatApplication) => void;

export interface Magasin {
  lire(): EtatApplication;
  envoyer(action: Action): void;
  /** Renvoie la fonction de désabonnement. Les abonnés ne sont notifiés que si l’état change. */
  abonner(abonne: Abonne): () => void;
}

export function creerMagasin(initial: EtatApplication = ETAT_INITIAL): Magasin {
  let etat = initial;
  const abonnes = new Set<Abonne>();
  return {
    lire: () => etat,
    envoyer(action) {
      const precedent = etat;
      etat = reduire(etat, action);
      if (etat !== precedent) for (const a of [...abonnes]) a(etat, precedent);
    },
    abonner(a) {
      abonnes.add(a);
      return () => abonnes.delete(a);
    },
  };
}

/** Enchaîne démarrage → chargement → résultat. Une source plus récente remplace la précédente. */
export async function chargerDans(magasin: Magasin, source: string, options?: OptionsChargement): Promise<void> {
  magasin.envoyer({ type: 'chargement/demarre', source });
  const resultat = await chargerPaquet(source, options);
  magasin.envoyer({ type: 'chargement/termine', source, resultat });
}
