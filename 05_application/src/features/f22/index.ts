// F22 — Statuts et disponibilité des résultats (docs/mvp/features/F22.md).
// Logique pure : libellés, bannière fictive et disponibilité des ENTRÉES de chaque fonction.
// « Entrées disponibles » ne signifie pas « fonction développée ». Rendu graphique : étapes 3–4.
import type { Disponibilite, PaquetDonnees, ResultatChargement } from '../../core/contracts/modele';
import type { StatutScenario } from '../../core/contracts/v0_2';
import { erreurs } from '../../core/errors/problemes';

export const LIBELLES_STATUT_SCENARIO: Readonly<Record<StatutScenario, string>> = {
  fictif: 'Donnée fictive de démonstration',
  calcule: 'Calculé selon la méthode convenue — effet biologique non validé',
  non_valide: 'Non validé — en attente de revue',
};

export const BANNIERE_FICTIVE = 'Données fictives de démonstration : aucun chiffre affiché ne décrit le territoire réel.';

/** Les 19 fonctions retenues. F11/F14/F16/F20, F23 et F25–F32 n’existent pas ici. */
export const FONCTIONS = ['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F12', 'F13', 'F15', 'F17', 'F18', 'F19', 'F21', 'F22', 'F24'] as const;
export type IdFonction = (typeof FONCTIONS)[number];

export type EtatEntrees =
  | { readonly etat: 'disponibles' }
  /** Le paquet est lisible mais ne contient pas (encore) ce dont la fonction a besoin. */
  | { readonly etat: 'indisponibles'; readonly raison: string }
  /** Une entrée déclarée n’a pas pu être lue ou est invalide : erreur partielle. */
  | { readonly etat: 'en_erreur'; readonly raison: string };

const ok: EtatEntrees = { etat: 'disponibles' };
const indispo = (raison: string): EtatEntrees => ({ etat: 'indisponibles', raison });

function depuisExtension(d: Disponibilite<unknown>, libelle: string): EtatEntrees {
  switch (d.etat) {
    case 'disponible':
      return ok;
    case 'absente':
      return indispo(`${libelle} : non fourni par ce paquet.`);
    case 'erreur':
      return { etat: 'en_erreur', raison: `${libelle} : ${d.message}` };
    case 'invalide':
      return { etat: 'en_erreur', raison: `${libelle} : fichier refusé (${erreurs(d.problemes).length} erreur(s) de contrat).` };
  }
}


/** Disponibilité des entrées d’une fonction pour un paquet chargé. */
export function entreesFonction(p: PaquetDonnees, f: IdFonction): EtatEntrees {
  switch (f) {
    case 'F01':
    case 'F04':
    case 'F15':
    case 'F18':
    case 'F19':
    case 'F22':
    case 'F24':
      return ok;
    case 'F02':
      return depuisExtension(p.extensions.communes, 'Communes du pilote');
    case 'F06':
      return depuisExtension(p.extensions.secteurs, 'Statistiques du secteur');
    case 'F03':
      return p.boisements.length > 0 || p.extensions.communes.etat === 'disponible' ? ok : indispo('Aucune couche de contexte fournie.');
    case 'F05':
      return p.troncons.some(t => t.properties.composante_id !== null) ? ok : indispo('Aucune composante de réseau calculée (composante_id null partout).');
    case 'F07':
      return p.extensions.chronologie.etat === 'disponible' ? ok : depuisExtension(p.extensions.historique, 'Historique et appariements');
    case 'F08':
      return depuisExtension(p.extensions.mailles,'Mailles descriptives');
    case 'F09':
    case 'F10':
      // Étape 12 : priorités D01 dans l’extension séparée `priorites` ; le champ dpc v0.2 n’est pas réutilisé.
      if (p.extensions.priorites.etat !== 'absente') return depuisExtension(p.extensions.priorites, 'Priorités structurelles (D01)');
      return indispo('Aucune priorité livrée pour ce paquet : l’influence structurelle D01 n’est calculée que sur la référence L2 2016.');
    case 'F12':
      if (p.extensions.candidats.etat !== 'absente') return depuisExtension(p.extensions.candidats, 'Liaisons candidates (D02)');
      return p.troncons.some(t => t.properties.etat === 'candidat_restauration') ? ok : indispo('Aucune liaison candidate livrée pour ce paquet : producteur D02 en attente du socle EPSG:2154.');
    case 'F13':
      return p.scenarios.length > 0 ? ok : p.extensions.restaurations.etat !== 'absente' ? depuisExtension(p.extensions.restaurations, 'Restaurations C1') : indispo('Aucun scénario précalculé dans ce paquet (liste vide, pas une erreur).');
    case 'F17':
      return depuisExtension(p.extensions.sensibilite, 'Sensibilité D03 (règle de raccord et variantes attendues de C1)');
    case 'F21':
      return depuisExtension(p.extensions.sources, 'Sources et provenance');
  }
}

export interface ResumeStatut {
  readonly titre: string;
  readonly detail: string;
  readonly banniereFictive: string | null;
}

/** Résumé lisible d’un résultat de chargement, sans détail technique brut. */
export function resumerChargement(r: ResultatChargement): ResumeStatut {
  switch (r.etat) {
    case 'echec':
      return { titre: 'Données non chargées', detail: r.message, banniereFictive: null };
    case 'invalide': {
      const n = erreurs(r.problemes).length;
      return { titre: 'Paquet refusé', detail: `${n} erreur(s) de contrat : le paquet n’est pas affiché pour éviter des chiffres faux.`, banniereFictive: null };
    }
    case 'pret': {
      const p = r.paquet;
      const v = `contrat ${p.version.coeur}${p.version.manifeste ? ` + extensions ${p.version.manifeste}` : ''}, millésime ${p.version.millesime}`;
      return {
        titre: p.fictif ? 'Paquet fictif chargé' : 'Paquet chargé',
        detail: `${p.troncons.length} tronçon(s), ${p.boisements.length} boisement(s), ${p.scenarios.length} scénario(s) — ${v}.`,
        banniereFictive: p.fictif ? BANNIERE_FICTIVE : null,
      };
    }
  }
}
