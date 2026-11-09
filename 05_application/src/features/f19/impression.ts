import type { Rapport } from './rapport';
import { empriseDe } from '../../core/data/geometrie';

const html = (v: unknown): string => String(v ?? 'non calculé').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const exact = (v: number | null | undefined): string => v == null ? 'non calculé' : String(v);

/** SVG autonome issu des géométries de la portée ; transformation d’affichage uniquement. */
export function carteRapport(r: Rapport): string {
  const objets = [...r.objets, ...r.geometries_scenarios.map(t => ({ id: t.properties.id, genre: 'scenario', geometry: t.geometry }))];
  const bbox = empriseDe(objets.map(o => o.geometry.coordinates));
  if (!bbox) return '<p>Aucun objet géographique dans cette portée.</p>';
  const [x0, y0, x1, y1] = bbox;
  const cos = Math.cos((y0 + y1) / 2 * Math.PI / 180);
  const dx = Math.max((x1 - x0) * cos, 0.00001), dy = Math.max(y1 - y0, 0.00001);
  const k = Math.min(720 / dx, 320 / dy);
  const point = (p: readonly number[]): string => `${(40 + (720 - dx * k) / 2 + (p[0]! - x0) * cos * k).toFixed(3)},${(40 + (320 - dy * k) / 2 + (y1 - p[1]!) * k).toFixed(3)}`;
  const dessiner = (c: unknown): string[] => {
    if (!Array.isArray(c) || !c.length) return [];
    if (Array.isArray(c[0]) && typeof c[0][0] === 'number') return [c.map(p => point(p as number[])).join(' ')];
    return c.flatMap(dessiner);
  };
  // Les coordonnées ont déjà été validées par le contrat ; chaque anneau garde son chemin.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400" role="img" aria-label="Carte des objets et scénarios de la portée exportée"><rect width="800" height="400" fill="#f7f8f6"/>${objets.map(o => {
    const ferme = o.geometry.type.includes('Polygon');
    const chemins = dessiner(o.geometry.coordinates).map(p => 'M' + p.replaceAll(' ', ' L') + (ferme ? ' Z' : '')).join(' ');
    return `<path data-id="${html(o.id)}" d="${chemins}" fill="${ferme ? '#8fa596' : 'none'}" fill-rule="evenodd" stroke="#3f5a4d" stroke-width="${ferme ? 1 : 2}"${o.genre === 'scenario' ? ' stroke-dasharray="6 4"' : ''}><title>${html(o.id)}</title></path>`;
  }).join('')}</svg><p class="aide">Carte schématique, nord en haut, sans fond distant. Traits pleins : objets exportés ; tirets : tracés des scénarios sélectionnés ; surfaces : bois. Aucun métrage déduit de ce dessin.</p>`;
}

export function rapportHtml(r: Rapport): string {
  const lignes = r.objets.map(o => `<tr><th scope="row">${html(o.id)}</th><td>${html(o.genre)}</td><td>${html('longueur_m' in o.properties ? exact(o.properties.longueur_m) + ' m' : exact(o.properties.surface_m2) + ' m²')}</td><td>${html(exact(o.priorite?.paires_perdues))}</td><td>${html(exact(o.priorite?.valeur))}</td><td>${html(exact(o.priorite?.rang))}</td></tr>`).join('');
  const detail = r.objets.length === 1 ? r.objets[0]?.explication : null;
  const statut = r.metadata.fictif ? 'Données fictives de démonstration : aucun chiffre ne décrit le territoire réel.' : 'Données du paquet réel ; résultats structurels, effet biologique non validé.';
  const titre = `Haies du bocage — ${r.portee.mode === 'selection' ? 'Ma sélection' : 'Résultats filtrés'}`;
  const date = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Paris' }).format(new Date(r.exporte_le));
  const sensibilite = r.sensibilite ? `<p>${r.sensibilite.fictif ? 'Exemple fictif ; stabilité du pilote non évaluée.' : 'Rapport D03 du producteur.'}</p><table><thead><tr><th>Raccord</th><th>Paires reliées</th><th>Jaccard</th><th>Spearman</th></tr></thead><tbody>${r.sensibilite.variantes.map(v => `<tr><td>${v.tolerance_m} m${v.tolerance_m === 10 ? ' (à part)' : ''}</td><td>${html(exact(v.reference_paires))}</td><td>${html(exact(v.comparaison.jaccard))}</td><td>${html(exact(v.comparaison.spearman))}</td></tr>`).join('')}</tbody></table><p>Producteur : ${html(r.sensibilite.provenance.producteur)} ; règle : ${html(r.sensibilite.provenance.regle_raccord)} ; empreinte : ${html(r.sensibilite.provenance.entree_sha256)}.</p>` : '<p>Stabilité non évaluée : aucun rapport disponible.</p>';
  const sources = r.sources.sources.map(s => `<li><strong>${html(s.titre)}</strong> — ${html(s.producteur)} ; licence ${html(s.licence)} (${html(s.statut)}) ; millésime ${html(s.millesime)} ; récupération ${html(s.date_recuperation)}.<br>${html(s.url)}<br>Transformations : ${html(s.transformations.join(' ; '))}</li>`).join('');
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${html(titre)}</title><style>${STYLE_RAPPORT}</style></head><body><main><h1>${html(titre)}</h1><p class="statut">${html(statut)}</p><p>État ${r.metadata.millesime} ; export ${html(date)} (heure de Paris). ${r.objets.length} objet(s), ${r.scenarios.length} scénario(s). Secteur : ${html(r.secteur ?? 'pilote')}.</p><p>Portée : ${r.portee.mode === 'selection' ? 'Ma sélection' : 'Résultats filtrés'}. Filtres : ${html(JSON.stringify(r.portee.filtres))}. Références absentes : ${html([...r.portee.idsInconnus, ...r.portee.scenariosInconnus].join(', ') || 'aucune')}.</p>${carteRapport(r)}<h2>Objets exportés</h2><p>Valeurs exactes du producteur, unités en en-tête. Influence : % des ${html(r.priorites_methode?.reference_paires ?? null)} paires reliées dans la référence D01.</p><table><thead><tr><th>Identifiant</th><th>Type</th><th>Longueur / surface</th><th>Paires perdues</th><th>Influence %</th><th>Rang dense</th></tr></thead><tbody>${lignes}</tbody></table>${detail ? `<h2>${html(detail.titre)}</h2>${[...detail.faits, ...detail.reserves].map(ph => `<section class="phrase"><p>${html(ph.texte)}</p><ul>${ph.refs.map(ref => `<li>${html(ref.champ)} = ${html(ref.valeur)}</li>`).join('')}</ul></section>`).join('')}` : ''}<h2>Scénarios sélectionnés</h2><p>Scénarios isolés : leurs gains ne sont pas additionnés.</p>${r.scenarios.map(s => `<section><h3>${html(s.id)}</h3><p>${html(s.type)} — ${html(s.statut)} ; ${html(s.longueur_m)} m ; avant ${html(exact(s.indicateur_avant))}, après ${html(exact(s.indicateur_apres))}, unité ${html(s.unite)}.</p><p>Tronçons : ${html(s.candidat ? `${s.candidat.source_uid} (${s.candidat.source_annee})` : s.troncons_ids.join(', '))}</p></section>`).join('') || '<p>Aucun scénario dans cette portée.</p>'}<h2>Sources et paramètres</h2><p>${html(r.metadata.source)}</p>${r.sources.alerte ? `<p>${html(r.sources.alerte)}</p>` : ''}<ul>${sources}</ul><p>Paramètres du cœur : ${html(JSON.stringify(r.metadata.parametres))}</p><p>Méthode D01 : ${html(r.priorites_methode ? JSON.stringify(r.priorites_methode) : 'non calculé')}</p><p>Méthode de restauration C1 : ${html(r.restaurations_methode ? JSON.stringify(r.restaurations_methode) : 'non fournie')}</p><h2>Sensibilité D03</h2>${sensibilite}<h2>Définitions et limites</h2>${Object.values(r.definitions).map(d => `<section><h3>${html(d.terme)}</h3><p>${html(d.definition)} ${html(d.interpretation)}</p></section>`).join('')}<ul>${[...r.metadata.limites, ...r.limites_export].map(l => `<li>${html(l)}</li>`).join('')}</ul></main></body></html>`;
}
export const STYLE_RAPPORT = `:root{color-scheme:light}body{margin:24px;font:16px/1.5 system-ui,sans-serif;color:#24312e;background:white}main{max-width:1050px;margin:auto}h1{font-size:24px}h2{font-size:20px;margin-top:28px}h3{font-size:16px}p,li,th,td{overflow-wrap:anywhere}svg{width:100%;max-height:360px}table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:12px}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #999;padding:7px}thead{display:table-header-group}.statut{border:1px solid #7b4e3d;padding:12px}.aide{font-size:13px}.phrase{break-inside:avoid}.phrase ul{font-size:12px}@page{size:A4;margin:15mm}@media print{body{margin:0;font-size:10pt}h1,h2,h3{break-after:avoid}table{font-size:8pt}tr,svg{break-inside:avoid}p,li{orphans:3;widows:3}svg{max-height:70mm}}`;
