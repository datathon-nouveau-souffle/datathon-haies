/**
 * Réducteur pur et total : une action impossible (identifiant inconnu, secteur sans communes…)
 * renvoie l’état inchangé (même référence), sans exception.
 */
import type { PaquetDonnees } from '../contracts/modele';
import { ETAT_INITIAL, FILTRES_VIDES, type Action, type EtatApplication, type Filtres } from './etat';

export function paquetDe(etat: EtatApplication): PaquetDonnees | null {
  return etat.chargement.etat === 'pret' ? etat.chargement.paquet : null;
}

const objetConnu = (p: PaquetDonnees, id: string): boolean => p.index.troncons.has(id) || p.index.boisements.has(id);

function memesFiltres(a: Filtres, b: Filtres): boolean {
  return (
    a.longueurMin===b.longueurMin && a.longueurMax===b.longueurMax && a.influenceMin===b.influenceMin && a.influenceMax===b.influenceMax && a.tri===b.tri && a.effet===b.effet &&
    a.composanteId === b.composanteId &&
    a.texte === b.texte &&
    a.natures.length === b.natures.length &&
    a.natures.every((n, i) => n === b.natures[i]) &&
    a.etats.length === b.etats.length &&
    a.etats.every((e, i) => e === b.etats[i])
  );
}

export function reduire(etat: EtatApplication = ETAT_INITIAL, action: Action): EtatApplication {
  switch (action.type) {
    case 'chargement/demarre':
      return { ...etat, chargement: { etat: 'en_cours', source: action.source } };

    case 'chargement/termine': {
      // Ignore une réponse tardive d’un chargement remplacé entre-temps.
      if (etat.chargement.etat !== 'en_cours' || etat.chargement.source !== action.source) return etat;
      // Nouveau paquet : sélection, scénario, filtres et secteur repartent à zéro ;
      // la sélection personnelle est conservée (identifiants relus contre le nouveau catalogue).
      return {
        ...ETAT_INITIAL,
        selectionPersonnelle: etat.selectionPersonnelle,
        selectionScenarios: etat.selectionScenarios,
        chargement: { source: action.source, ...action.resultat },
      };
    }

    case 'objet/selectionne': {
      if (action.id === etat.objetId) return etat;
      const p = paquetDe(etat);
      if (action.id !== null && (!p || !objetConnu(p, action.id))) return etat;
      return { ...etat, objetId: action.id };
    }

    case 'scenario/choisi': {
      if (action.id === etat.scenario.id) return etat;
      const p = paquetDe(etat);
      if (action.id !== null && (!p || !p.index.scenarios.has(action.id))) return etat;
      return { ...etat, scenario: { id: action.id, vue: 'avant' } };
    }

    case 'scenario/vue':
      if (etat.scenario.id === null || etat.scenario.vue === action.vue) return etat;
      return { ...etat, scenario: { ...etat.scenario, vue: action.vue } };

    case 'filtres/modifies': {
      if([action.filtres.longueurMin,action.filtres.longueurMax,action.filtres.influenceMin,action.filtres.influenceMax].some(v=>v!==undefined&&v!==null&&(!Number.isFinite(v)||v<0)))return etat;
      const suivants: Filtres = { ...etat.filtres, ...action.filtres, texte: (action.filtres.texte ?? etat.filtres.texte).trim() };
      return memesFiltres(suivants, etat.filtres) ? etat : { ...etat, filtres: suivants };
    }

    case 'filtres/reinitialises':
      return etat.filtres === FILTRES_VIDES ? etat : { ...etat, filtres: FILTRES_VIDES };

    case 'secteur/choisi': {
      if (action.code === etat.secteur) return etat;
      if (action.code === null) return { ...etat, secteur: null };
      const communes = paquetDe(etat)?.extensions.communes;
      if (communes?.etat !== 'disponible') return etat;
      if (!communes.donnees.features.some(f => f.properties.code === action.code)) return etat;
      return { ...etat, secteur: action.code };
    }

    case 'selection/ajoutee':
      if (etat.selectionPersonnelle.includes(action.id)) return etat;
      return { ...etat, selectionPersonnelle: [...etat.selectionPersonnelle, action.id] };

    case 'selection/retiree':
      if (!etat.selectionPersonnelle.includes(action.id)) return etat;
      return { ...etat, selectionPersonnelle: etat.selectionPersonnelle.filter(id => id !== action.id) };

    case 'selection/videe':
      return etat.selectionPersonnelle.length===0&&etat.selectionScenarios.length===0?etat:{...etat,selectionPersonnelle:[],selectionScenarios:[]};
    case 'selection/restauree':return {...etat,selectionPersonnelle:[...new Set(action.objets)],selectionScenarios:[...new Set(action.scenarios)]};
    case 'selection/scenario-ajoute':return etat.selectionScenarios.includes(action.id)?etat:{...etat,selectionScenarios:[...etat.selectionScenarios,action.id]};
    case 'selection/scenario-retire':return {...etat,selectionScenarios:etat.selectionScenarios.filter(id=>id!==action.id)};
  }
}
