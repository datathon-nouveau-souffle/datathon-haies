import type { ScenarioAffichable } from '../contracts/restaurations';
/**
 * Sélecteurs purs. Ils construisent des vues dérivées (nouvelles listes) sans jamais
 * modifier le paquet source, qui est gelé au chargement.
 */
import type { PaquetDonnees } from '../contracts/modele';
import type { Emprise } from '../contracts/ports';
import type { Boisement, Troncon } from '../contracts/v0_2';
import { empriseDe } from '../data/geometrie';
import { comparerInfluence, effetDe, indexPriorites } from '../data/priorites';
import type { EtatApplication, Filtres, VueScenario } from './etat';
import { paquetDe } from './reducteur';

/** Valeur dans [min, max] (bornes facultatives) ; valeur absente (non calculé) : hors plage. */
const dansPlage = (v: number | undefined, min: number | null, max: number | null): boolean => v !== undefined && (min === null || v >= min) && (max === null || v <= max);

export { paquetDe as selectPaquet };

const cacheFiltre = new WeakMap<PaquetDonnees, WeakMap<Filtres, Map<string | null, readonly Troncon[]>>>();

/** Tronçons visibles après filtres, ordre du catalogue. Mémorisé par (paquet, filtres). */
export function selectTronconsFiltres(etat: EtatApplication): readonly Troncon[] {
  const p = paquetDe(etat);
  if (!p) return [];
  const f = etat.filtres;
  let parFiltres = cacheFiltre.get(p);
  if (!parFiltres) cacheFiltre.set(p, (parFiltres = new WeakMap()));
  const deja = parFiltres.get(f)?.get(etat.secteur);
  if (deja) return deja;
  const texte = f.texte.toLowerCase();
  const secteurs = p.extensions.secteurs;
  const secteur = etat.secteur && secteurs.etat === 'disponible' ? secteurs.donnees.secteurs.find(s => s.id === etat.secteur) : null;
  const idsSecteur = secteur ? new Set(secteur.troncons_ids) : null;
  const prio = indexPriorites(p);
  const ordre = (a: Troncon, b: Troncon): number => {
    const x = a.properties, y = b.properties;
    switch (f.tri) {
      case 'catalogue': return 0;
      case 'identifiant': return x.id.localeCompare(y.id, 'fr');
      case 'influence-decroissante': return comparerInfluence(prio, x.id, y.id);
      default: return (f.tri === 'longueur-croissante' ? 1 : -1) * (x.longueur_m - y.longueur_m) || x.id.localeCompare(y.id, 'fr');
    }
  };
  const resultat = Object.freeze(
    p.troncons.filter(
      t =>
        (f.longueurMin===null||t.properties.longueur_m>=f.longueurMin) &&
        (f.longueurMax===null||t.properties.longueur_m<=f.longueurMax) &&
        (!idsSecteur || idsSecteur.has(t.properties.id)) &&
        (f.natures.length === 0 || f.natures.includes(t.properties.nature)) &&
        (f.etats.length === 0 || f.etats.includes(t.properties.etat)) &&
        (f.composanteId === null || t.properties.composante_id === f.composanteId) &&
        (f.effet === 'tous' || effetDe(prio, t.properties.id) === f.effet) &&
        (f.influenceMin === null && f.influenceMax === null || dansPlage(prio?.parId.get(t.properties.id)?.paires_perdues, f.influenceMin, f.influenceMax)) &&
        (texte === '' || t.properties.id.toLowerCase().includes(texte)),
    ).sort(ordre),
  );
  let parSecteur = parFiltres.get(f);
  if (!parSecteur) parFiltres.set(f, (parSecteur = new Map()));
  parSecteur.set(etat.secteur, resultat);
  return resultat;
}

export function selectIdsFiltres(etat: EtatApplication): readonly string[] {
  return selectTronconsFiltres(etat).map(t => t.properties.id);
}

export const selectFiltresActifs = (etat: EtatApplication): boolean =>
  etat.filtres.longueurMin!==null || etat.filtres.longueurMax!==null || etat.filtres.influenceMin!==null || etat.filtres.influenceMax!==null || etat.filtres.effet!=='tous' || etat.secteur !== null || etat.filtres.natures.length > 0 || etat.filtres.etats.length > 0 || etat.filtres.composanteId !== null || etat.filtres.texte !== '';

export type ObjetSelectionne =
  | { readonly genre: 'troncon'; readonly objet: Troncon }
  | { readonly genre: 'boisement'; readonly objet: Boisement };

export function selectObjetSelectionne(etat: EtatApplication): ObjetSelectionne | null {
  const p = paquetDe(etat);
  if (!p || etat.objetId === null) return null;
  const t = p.index.troncons.get(etat.objetId);
  if (t) return { genre: 'troncon', objet: t };
  const b = p.index.boisements.get(etat.objetId);
  return b ? { genre: 'boisement', objet: b } : null;
}

export interface ScenarioActif {
  readonly scenario: ScenarioAffichable;
  readonly vue: VueScenario;
  readonly troncons: readonly Troncon[];
  /** Valeur affichable pour la vue courante ; `null` = non calculée (jamais remplacée par 0). */
  readonly valeur: number | null;
}

export function selectScenarioActif(etat: EtatApplication): ScenarioActif | null {
  const p = paquetDe(etat);
  const id = etat.scenario.id;
  if (!p || id === null) return null;
  const s = p.index.scenarios.get(id);
  if (!s) return null;
  return {
    scenario: s,
    vue: etat.scenario.vue,
    troncons: s.troncons_ids.map(i => p.index.troncons.get(i)).filter((t): t is Troncon => t !== undefined),
    valeur: etat.scenario.vue === 'avant' ? s.indicateur_avant : s.indicateur_apres,
  };
}

/** Emprise d’un ensemble d’identifiants (tronçons ou boisements) ; `null` si vide ou inconnus. */
export function selectEmprise(p: PaquetDonnees, ids: readonly string[]): Emprise | null {
  const geoms: unknown[] = [];
  for (const id of ids) {
    const o = p.index.troncons.get(id) ?? p.index.boisements.get(id);
    if (o) geoms.push(o.geometry.coordinates);
  }
  return empriseDe(geoms);
}

export interface SelectionPersonnelle {
  readonly connus: readonly string[];
  /** Identifiants absents du paquet courant (version différente) : signalés, jamais devinés. */
  readonly inconnus: readonly string[];
}

export function selectSelectionPersonnelle(etat: EtatApplication): SelectionPersonnelle {
  const p = paquetDe(etat);
  if (!p) return { connus: [], inconnus: [...etat.selectionPersonnelle] };
  const connu = (id: string): boolean => p.index.troncons.has(id) || p.index.boisements.has(id);
  return {
    connus: etat.selectionPersonnelle.filter(connu),
    inconnus: etat.selectionPersonnelle.filter(id => !connu(id)),
  };
}

/** Périmètre d’export (F19) : toujours accompagné de la version et du caractère fictif. */
export interface ExportScope {
  readonly mode: 'selection' | 'filtered';
  readonly ids: readonly string[];
  readonly idsInconnus: readonly string[];
  readonly scenariosIds: readonly string[];
  readonly scenariosInconnus: readonly string[];
  readonly fictif: boolean;
  readonly version: PaquetDonnees['version'];
  readonly filtres: Filtres | null;
}

export function selectExportScope(etat: EtatApplication, mode: ExportScope['mode']): ExportScope | null {
  const p = paquetDe(etat);
  if (!p) return null;
  if (mode === 'selection') {
    const s = selectSelectionPersonnelle(etat);
    return { mode, ids: s.connus, idsInconnus: s.inconnus, scenariosIds:etat.selectionScenarios.filter(id=>p.index.scenarios.has(id)),scenariosInconnus:etat.selectionScenarios.filter(id=>!p.index.scenarios.has(id)), fictif: p.fictif, version: p.version, filtres: null };
  }
  return { mode, ids: selectIdsFiltres(etat), idsInconnus: [],scenariosIds:[],scenariosInconnus:[], fictif: p.fictif, version: p.version, filtres: etat.filtres };
}
