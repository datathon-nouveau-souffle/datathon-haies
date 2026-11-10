import { perimetres } from '../../core/data/perimetres';
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { EtatApplication } from '../../core/state/etat';
import { selectExportScope, type ExportScope } from '../../core/state/selecteurs';
import { indexPriorites } from '../../core/data/priorites';
import { catalogue, DEFINITIONS } from '../f21';
import { expliquer } from '../f10';

/** Instantané de la portée : aucune limite de 200 lignes, aucune agrégation des gains. */
export function creerRapport(p: PaquetDonnees, e: EtatApplication, mode: ExportScope['mode'], date = new Date().toISOString()) {
  const portee = selectExportScope(e, mode);
  if (!portee) throw new Error('Aucune donnée chargée.');
  const pr = indexPriorites(p);
  const objets = portee.ids.map(id => {
    const t = p.index.troncons.get(id), b = p.index.boisements.get(id);
    const o = t ?? b!;
    return { id, genre: t ? 'troncon' : 'boisement', properties: o.properties, geometry: o.geometry,
      priorite: t ? pr?.parId.get(id) ?? null : null,
      explication: t && portee.ids.length === 1 ? expliquer(p, t) : null };
  });
  const scenarios = portee.scenariosIds.map(id => p.index.scenarios.get(id)!);
  return {
    schema_version: '1.0', exporte_le: date, portee, secteur: e.secteur,
    metadata: p.metadata, sources: catalogue(p), definitions: DEFINITIONS,
    priorites_methode: pr ? { metric_id: pr.fichier.metric_id, unite: pr.fichier.unite, reference_paires: pr.fichier.reference_paires, parametres: pr.fichier.parametres } : null,
    sensibilite: p.extensions.sensibilite.etat === 'disponible' ? { fictif: p.fictif, reference_id: p.extensions.sensibilite.donnees.reference_id, provenance: p.extensions.sensibilite.donnees.provenance, variantes: p.extensions.sensibilite.donnees.variantes.map(v => ({ id: v.variante_id, tolerance_m: v.tolerance_m, reference_paires: v.reference_paires, comparaison: v.comparaison })) } : null,
    objets, scenarios, perimetres:perimetres(p),
    restaurations_methode: p.extensions.restaurations.etat === 'disponible' ? { ...p.extensions.restaurations.donnees, scenarios: undefined } : null,
    geometries_scenarios: [...[...new Set(scenarios.flatMap(s => s.troncons_ids))].map(id => p.index.troncons.get(id)!), ...scenarios.filter(s => s.candidat).map(s => ({ properties: { id: s.candidat!.id }, geometry: s.candidat!.geometry }))],
    limites_export: ['Carte schématique sans fond distant ; coordonnées du paquet d’affichage, mesures du producteur conservées.', '2016 ne décrit pas le terrain actuel. Aucun effet biologique ni travaux validés.', 'Les gains de scénarios isolés ne sont jamais additionnés.', 'Les explications détaillées par phrase sont incluses pour une fiche à un seul objet ; les définitions accompagnent aussi les listes.', 'CSV : null = non calculé ; cellules textuelles sensibles aux formules préfixées par une apostrophe ; id_json conserve chaque identifiant exact.'],
  } as const;
}
export type Rapport = ReturnType<typeof creerRapport>;
export const rapportJson = (r: Rapport): string => JSON.stringify(r, null, 2) + '\n';

/** Les nombres restent numériques, même négatifs ; seules les chaînes sont neutralisées. */
export function celluleCsv(v: unknown): string {
  let texte = v === null || v === undefined ? 'non calculé' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  if (typeof v === 'string' && (/^[\s\u0000-\u001f\ufeff]*[=+@-]/u.test(v) || /^[\t\r\n]/u.test(v))) texte = "'" + texte;
  return '"' + texte.replaceAll('"', '""') + '"';
}
export function rapportCsv(r: Rapport): string {
  const colonnes = ['ligne_type', 'id', 'id_json', 'nature', 'etat', 'longueur_m', 'surface_m2', 'dpc', 'paires_perdues', 'influence_pourcent', 'rang_dense', 'indicateur_avant', 'indicateur_apres', 'unite', 'statut', 'details_json'] as const;
  const lignes: Record<string, unknown>[] = [{ ligne_type: 'contexte', details_json: {
    schema_version: r.schema_version, exporte_le: r.exporte_le, portee: r.portee, secteur: r.secteur, metadata: r.metadata,
    perimetres:r.perimetres, priorites_methode: r.priorites_methode, sensibilite: r.sensibilite, limites: r.limites_export, sources_alerte: r.sources.alerte,
  } }];
  for (const o of r.objets) lignes.push({ ...o.properties, ligne_type: o.genre, id_json: JSON.stringify(o.id),
    paires_perdues: o.priorite?.paires_perdues ?? null, influence_pourcent: o.priorite?.valeur ?? null, rang_dense: o.priorite?.rang ?? null,
    unite: 'longueur_m / surface_m2 / influence_pourcent', details_json: { source_uid: o.properties.source_uid ?? o.id, explication: o.explication } });
  for (const s of r.scenarios) lignes.push({ ...s, ligne_type: 'scenario', id_json: JSON.stringify(s.id), details_json: { type: s.type, troncons_ids: s.troncons_ids, candidat: s.candidat ?? null, metric_id: s.metric_id ?? null, parametres: r.restaurations_methode } });
  for (const s of r.sources.sources) lignes.push({ ligne_type: 'source', id: s.source_id, id_json: JSON.stringify(s.source_id), statut: s.statut, details_json: s });
  lignes.push({ ligne_type: 'definitions', details_json: r.definitions });
  return '\ufeff' + [colonnes.map(celluleCsv).join(';'), ...lignes.map(l => colonnes.map(c => celluleCsv(l[c] ?? null)).join(';'))].join('\r\n') + '\r\n';
}
