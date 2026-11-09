#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
// Génère les fixtures FICTIVES du contrat v0.2/v0.3 dans fixtures/ (déterministe, sans réseau).
// Usage : node scripts/generer-fixtures.mjs   (depuis 05_application/)
// Les valeurs (dpc, indicateurs, variantes) sont inventées pour tester l’interface :
// elles ne décrivent AUCUN territoire réel et portent fictif=true partout.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..', 'fixtures');
const R = 6_371_008.8;
const rad = d => (d * Math.PI) / 180;
const dist = ([a, b], [c, d]) => {
  const h = Math.sin(rad(d - b) / 2) ** 2 + Math.cos(rad(b)) * Math.cos(rad(d)) * Math.sin(rad(c - a) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const longueur = pts => pts.slice(1).reduce((s, p, i) => s + dist(pts[i], p), 0);
const r2 = x => Math.round(x * 100) / 100;
const canon = v =>
  Array.isArray(v) ? `[${v.map(canon).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${canon(v[k])}`).join(',')}}` : JSON.stringify(v);
const hash = params => {
  const p = { ...params };
  delete p.parametres_hash;
  return createHash('sha256').update(canon(p), 'utf8').digest('hex');
};
const clone = o => structuredClone(o);

// ── Réseau fictif : deux bois reliés (liaison + itinéraire alternatif), un tronçon isolé, un chemin rural, deux candidats.
const P = (dx, dy) => [Math.round((0.46 + dx) * 1e7) / 1e7, Math.round((48.67 + dy) * 1e7) / 1e7];
const lignes = [
  ['fixture_haies:0', 'haie', 'existant', [P(0.0007, 0), P(0.003, 0)], 'c1', 0.12],
  ['fixture_haies:1', 'haie', 'existant', [P(0.003, 0), P(0.006, 0)], 'c1', 0.31],
  ['fixture_haies:2', 'haie', 'existant', [P(0.006, 0), P(0.0093, 0)], 'c1', 0.12],
  ['fixture_haies:3', 'haie', 'existant', [P(0.003, 0), P(0.0045, 0.002), P(0.006, 0)], 'c1', 0.04],
  ['fixture_haies:4', 'haie', 'existant', [P(0.005, -0.005), P(0.007, -0.005)], 'c2', 0],
  ['fixture_haies:5', 'CR', 'existant', [P(0, -0.0007), P(0, -0.004)], null, null],
  ['fixture_candidats:0', 'haie', 'candidat_restauration', [P(0.007, -0.005), P(0.0093, -0.0005)], null, null],
  ['fixture_candidats:1', 'haie', 'candidat_restauration', [P(0.005, -0.005), P(0.003, 0)], null, null],
];
const carre = (cx, cy, d) => [[P(cx - d, cy - d), P(cx + d, cy - d), P(cx + d, cy + d), P(cx - d, cy + d), P(cx - d, cy - d)]];
const aire = anneau => {
  const lat0 = rad(anneau.reduce((s, p) => s + p[1], 0) / anneau.length);
  let s = 0;
  for (let i = 1; i < anneau.length; i++) {
    const [x1, y1] = anneau[i - 1];
    const [x2, y2] = anneau[i];
    s += rad(x1) * R * Math.cos(lat0) * rad(y2) * R - rad(x2) * R * Math.cos(lat0) * rad(y1) * R;
  }
  return Math.abs(s) / 2;
};

function troncons(avecValeurs) {
  return {
    type: 'FeatureCollection',
    features: lignes.map(([id, nature, etat, pts, comp, dpc]) => ({
      type: 'Feature',
      properties: { id, source_uid: id, nature, etat, longueur_m: r2(longueur(pts)), composante_id: comp, dpc: avecValeurs ? dpc : null },
      geometry: { type: 'LineString', coordinates: pts },
    })),
  };
}

function boisements(avecComposante) {
  return {
    type: 'FeatureCollection',
    features: [
      ['fixture_bois:0', carre(0, 0, 0.0007)],
      ['fixture_bois:1', carre(0.01, 0, 0.0007)],
    ].map(([id, coords]) => ({
      type: 'Feature',
      properties: { id, source_uid: id, surface_m2: r2(aire(coords[0])), composante_id: avecComposante ? 'c1' : null },
      geometry: { type: 'Polygon', coordinates: coords },
    })),
  };
}

function metadata({ indicateur }) {
  const parametres = { tolerance_raccord_m: 0, dmax_m: null, statut: 'valeurs fictives pour tester l’interface' };
  return {
    schema_version: '0.2',
    fictif: true,
    millesime: 2016,
    source: 'Fixture fictive (étape 2, C0)',
    projection_calcul: 'EPSG:2154',
    unite_troncon: 'objet linéaire fictif entier',
    attribution: 'Données inventées pour les tests ; ne pas citer comme résultat.',
    parametres: { ...parametres, parametres_hash: hash(parametres) },
    indicateur: indicateur ? { id: 'demo_fictif', unite: 'sans_unite', libelle: 'Indicateur fictif de démonstration' } : null,
    limites: ['Données entièrement fictives', 'Longueurs approchées (haversine) et non calculées en EPSG:2154'],
  };
}

const T = Object.fromEntries(troncons(false).features.map(f => [f.properties.id, f.properties.longueur_m]));

function scenarios(avecScenarios) {
  return {
    schema_version: '0.2',
    scenarios: avecScenarios
      ? [
          { id: 'fixture_retrait_1', type: 'retrait', troncons_ids: ['fixture_haies:1'], longueur_m: T['fixture_haies:1'], indicateur_avant: 1, indicateur_apres: 0.82, unite: 'sans_unite', statut: 'fictif' },
          { id: 'fixture_restauration_0', type: 'restauration', troncons_ids: ['fixture_candidats:0'], longueur_m: T['fixture_candidats:0'], indicateur_avant: 1, indicateur_apres: 1.09, unite: 'sans_unite', statut: 'fictif' },
        ]
      : [],
  };
}

const sources = {
  schema_version: '0.3',
  sources: [
    { source_id: 'fixture_haies', titre: 'Jeu fictif de haies (fixture)', producteur: 'Équipe Datathon — fixture', licence: 'Licence Ouverte 2.0', statut: 'controlee', url: 'https://example.org/fixture-haies', millesime: 2016, date_recuperation: '2026-11-08', empreinte_sha256: null, transformations: ['génération synthétique'], couches: ['troncons', 'boisements'] },
    { source_id: 'fixture_candidate', titre: 'Ressource seulement repérée (fixture)', producteur: 'Exemple', licence: 'à vérifier', statut: 'candidate', url: 'https://example.org/candidate', millesime: null, date_recuperation: null, empreinte_sha256: null, transformations: [] },
  ],
};

const communes = {
  type: 'FeatureCollection',
  schema_version: '0.3',
  features: [
    { type: 'Feature', properties: { code: '99001', nom: 'Commune fictive A', couverture: 'complete' }, geometry: { type: 'Polygon', coordinates: [[P(-0.002, -0.007), P(0.005, -0.007), P(0.005, 0.003), P(-0.002, 0.003), P(-0.002, -0.007)]] } },
    { type: 'Feature', properties: { code: '99002', nom: 'Commune fictive B', couverture: 'partielle' }, geometry: { type: 'Polygon', coordinates: [[P(0.005, -0.007), P(0.012, -0.007), P(0.012, 0.003), P(0.005, 0.003), P(0.005, -0.007)]] } },
  ],
};

const historique = {
  schema_version: '0.3',
  annees: [1947, 2010, 2016],
  methode: { id: 'fixture', description: 'Appariements inventés pour tester l’affichage (D02 ouverte).', tolerance_m: null },
  appariements: [
    { groupe_id: 'g1', membres: [{ annee: 1947, source_uid: 'fixture_1947:0' }, { annee: 2016, source_uid: 'fixture_haies:1' }], statut: 'apparie' },
    { groupe_id: 'g2', membres: [{ annee: 1947, source_uid: 'fixture_1947:1' }], statut: 'disparu' },
    { groupe_id: 'g3', membres: [{ annee: 2010, source_uid: 'fixture_2010:0' }, { annee: 2016, source_uid: 'fixture_haies:2' }, { annee: 2016, source_uid: 'fixture_haies:3' }], statut: 'ambigu' },
  ],
};

function variantes() {
  const ids = ['fixture_haies:0', 'fixture_haies:1', 'fixture_haies:2', 'fixture_haies:3', 'fixture_haies:4'];
  const v = (variante_id, libelle, parametres, vals) => ({
    variante_id,
    libelle,
    parametres,
    parametres_hash: hash(parametres),
    valeurs: ids.map((source_uid, i) => ({ source_uid, valeur: vals[i], rang: vals[i] === null ? null : [...vals].filter(x => x !== null).sort((a, b) => b - a).indexOf(vals[i]) + 1 })),
  });
  return {
    schema_version: '0.3',
    metric_id: 'demo_fictif',
    unite: 'sans_unite',
    reference_id: 'reference',
    variantes: [
      v('reference', 'Référence fictive', { tolerance_raccord_m: 0 }, [0.12, 0.31, 0.12, 0.04, 0]),
      v('tolerance_5m', 'Tolérance 5 m (fictive)', { tolerance_raccord_m: 5 }, [0.11, 0.29, 0.13, 0.05, null]),
    ],
  };
}

const manifeste = (extra = {}) => ({
  schema_version: '0.3',
  contrat_coeur: '0.2',
  fictif: true,
  fichiers: { troncons: 'troncons.geojson', boisements: 'boisements.geojson', scenarios: 'scenarios.json', metadata: 'metadata.json', sources: 'sources.json', communes: 'communes.geojson', historique: 'historique.json', variantes: 'variantes.json', ...extra },
});

const complet = () => ({
  'paquet.json': manifeste(),
  'troncons.geojson': troncons(true),
  'boisements.geojson': boisements(true),
  'scenarios.json': scenarios(true),
  'metadata.json': metadata({ indicateur: true }),
  'sources.json': sources,
  'communes.geojson': communes,
  'historique.json': historique,
  'variantes.json': variantes(),
});

// Forme du paquet réel L2 actuel : v0.2 seul, dpc null, indicateur null, aucun scénario, aucun candidat.
const sansIndicateur = () => {
  const t = troncons(false);
  t.features = t.features.filter(f => f.properties.etat === 'existant');
  return { 'troncons.geojson': t, 'boisements.geojson': boisements(true), 'scenarios.json': scenarios(false), 'metadata.json': metadata({ indicateur: false }) };
};

const vide = () => ({
  'troncons.geojson': { type: 'FeatureCollection', features: [] },
  'boisements.geojson': { type: 'FeatureCollection', features: [] },
  'scenarios.json': { schema_version: '0.2', scenarios: [] },
  'metadata.json': metadata({ indicateur: false }),
});

const muter = (base, fn) => {
  const f = clone(base);
  fn(f);
  return f;
};

const CAS = {
  'valid/complet': [complet(), { etat: 'pret' }],
  'valid/sans-indicateur': [sansIndicateur(), { etat: 'pret' }],
  'empty/vide': [vide(), { etat: 'pret' }],
  'invalid/id-duplique': [muter(sansIndicateur(), f => f['troncons.geojson'].features.push(clone(f['troncons.geojson'].features[0]))), { etat: 'invalide', codes: ['id_duplique'] }],
  'invalid/scenario-orphelin': [muter(complet(), f => f['scenarios.json'].scenarios[1].troncons_ids.push('fixture_absent:9')), { etat: 'invalide', codes: ['reference_orpheline'] }],
  'invalid/etat-incompatible': [muter(complet(), f => (f['scenarios.json'].scenarios[0].troncons_ids = ['fixture_candidats:1'])), { etat: 'invalide', codes: ['etat_incompatible'] }],
  'invalid/longueur-en-km': [muter(sansIndicateur(), f => (f['troncons.geojson'].features[0].properties.longueur_m /= 1000)), { etat: 'invalide', codes: ['unite_incoherente'] }],
  'invalid/unites-scenarios': [muter(complet(), f => (f['scenarios.json'].scenarios[1].unite = 'm')), { etat: 'invalide', codes: ['unite_incoherente'] }],
  'invalid/empreinte-incoherente': [muter(sansIndicateur(), f => (f['metadata.json'].parametres.tolerance_raccord_m = 5)), { etat: 'invalide', codes: ['empreinte_incoherente'] }],
  'invalid/dpc-sans-indicateur': [muter(sansIndicateur(), f => (f['troncons.geojson'].features[0].properties.dpc = 0)), { etat: 'invalide', codes: ['valeur_sans_indicateur'] }],
  'invalid/fictif-mal-signale': [muter(complet(), f => (f['scenarios.json'].scenarios[0].statut = 'calcule')), { etat: 'invalide', codes: ['fictif_mal_signale'] }],
  'invalid/coordonnees-lambert93': [muter(sansIndicateur(), f => (f['troncons.geojson'].features[0].geometry.coordinates = [[497000.5, 6838000.2], [497160.1, 6838000.9]])), { etat: 'invalide', codes: ['coordonnees_hors_lonlat'] }],
  'invalid/champ-manquant': [muter(sansIndicateur(), f => delete f['troncons.geojson'].features[0].properties.dpc), { etat: 'invalide', codes: ['champ_manquant'] }],
  'invalid/manifeste-chemin-externe': [muter(complet(), f => (f['paquet.json'] = manifeste({ sources: '../secret.json' }))), { etat: 'invalide', codes: ['valeur_interdite'] }],
  'invalid/extension-variantes-invalide': [muter(complet(), f => f['variantes.json'].variantes[1].valeurs.pop()), { etat: 'pret', extensions: { variantes: 'invalide' } }],
  'invalid/extension-sources-absente': [muter(complet(), f => delete f['sources.json']), { etat: 'pret', extensions: { sources: 'erreur' } }],
};

// Étape 6 : homonymes et statistiques explicitement synthétiques.
const secteursFixture = clone(complet());
secteursFixture['communes.geojson'].features.forEach(c => { c.properties.nom = 'École fictive'; });
secteursFixture['paquet.json'].fichiers.secteurs = 'secteurs.json';
const secteurs = {
  schema_version: '1.0', millesime: 2016, projection_calcul: 'EPSG:2154',
  regle: 'union-geometrique-frontiere-code-croissant-v1', sources_ids: ['fixture_haies'],
  secteurs: ['pilote','99001','99002'].map((id,i) => ({ id, nom: i === 0 ? 'Pilote fictif' : 'École fictive', couverture: i === 2 ? 'partielle' : 'complete',
    emprise: [0,48,1,49], longueur_haies_m: i === 2 ? null : 100, nombre_objets: i === 2 ? 0 : 1,
    surface_boisee_m2: i === 2 ? 0 : 100, surface_couverte_m2: 1000,
    troncons_ids: i === 2 ? [] : ['fixture_haies:1'], fragmentation: null })),
};
secteursFixture['secteurs.json'] = secteurs;
CAS['valid/secteurs'] = [secteursFixture, {etat:'pret'}];
CAS['invalid/secteur-orphelin'] = [muter(secteursFixture, f => { f['secteurs.json'].secteurs[0].troncons_ids = ['inconnu']; }), {etat:'pret',extensions:{secteurs:'invalide'}}];

// Étape 12 : priorités structurelles FICTIVES (contrat priorites 1.0). Deux bois → 1 paire de référence.
// haies 0 et 2 : liaison unique (1 paire perdue) ; 1 : alternative par 3 (0) ; 3 : alternative (0) ;
// 4 : isolée (0) ; croissillon 5 : absent du produit → « non calculé ». Valeurs inventées, pas un calcul.
const prioritesFixture = () => {
  const f = sansIndicateur();
  const params = { statut: 'valeurs fictives pour tester l’interface', distance_dispersion_m: null };
  const pp = { 'fixture_haies:0': 1, 'fixture_haies:1': 0, 'fixture_haies:2': 1, 'fixture_haies:3': 0, 'fixture_haies:4': 0 };
  f['paquet.json'] = { schema_version: '0.3', contrat_coeur: '0.2', fictif: true, fichiers: { troncons: 'troncons.geojson', boisements: 'boisements.geojson', scenarios: 'scenarios.json', metadata: 'metadata.json', priorites: 'priorites.json' } };
  f['priorites.json'] = {
    schema_version: '1.0', fictif: true, millesime: 2016, metric_id: 'influence_paires_bois_v1', unite: 'pourcent_paires_reference', reference_paires: 1,
    parametres: { ...params, parametres_hash: hash(params) },
    valeurs: Object.entries(pp).sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1)).map(([source_uid, n]) => ({ source_uid, paires_perdues: n, valeur: 100 * n, rang: n > 0 ? 1 : 2 })),
  };
  return f;
};
CAS['valid/priorites'] = [prioritesFixture(), { etat: 'pret' }];
CAS['invalid/priorites-rang-incoherent'] = [muter(prioritesFixture(), f => (f['priorites.json'].valeurs[0].rang = 2)), { etat: 'pret', extensions: { priorites: 'invalide' } }];
CAS['invalid/priorites-millesime'] = [muter(prioritesFixture(), f => (f['priorites.json'].millesime = 2010)), { etat: 'pret', extensions: { priorites: 'invalide' } }];
CAS['invalid/priorites-reel-dans-fictif'] = [muter(prioritesFixture(), f => (f['priorites.json'].fictif = false)), { etat: 'pret', extensions: { priorites: 'invalide' } }];

// Étape 13 : liaisons candidates FICTIVES (contrat candidats 1.0, méthode D02 T=10 m / <50 %).
// candidat disparu (couverture < seuil, gain calculé), candidat multi-tronçons (gain non calculé),
// indéterminé (raison, couverture null) et exclu (tracé maintenu). Tracés inventés, pas un calcul réel.
const candidatsFixture = () => {
  const f = sansIndicateur();
  const params = { tolerance_m: 10, seuil_couverture: 0.5, source_annees: [1947, 2010], statut: 'valeurs fictives pour tester l’interface' };
  f['paquet.json'] = { schema_version: '0.3', contrat_coeur: '0.2', fictif: true, fichiers: { troncons: 'troncons.geojson', boisements: 'boisements.geojson', scenarios: 'scenarios.json', metadata: 'metadata.json', candidats: 'candidats.json' } };
  f['candidats.json'] = {
    schema_version: '1.0', mode: 'descriptif', millesime_reference: 2016,
    parametres: { ...params, parametres_hash: hash(params) },
    candidats: [
      { id: 'fixture_cand:1947_a', source_annee: 1947, source_uid: 'fixture_1947:0', statut: 'candidat', raison: null, longueur_m: 180, couverture: 0.12, gain_paires: 2, geometry: { type: 'LineString', coordinates: [P(0.002, -0.006), P(0.004, -0.006)] } },
      { id: 'fixture_cand:1947_b', source_annee: 1947, source_uid: 'fixture_1947:1', statut: 'candidat', raison: null, longueur_m: 240, couverture: 0.0, gain_paires: null, geometry: { type: 'MultiLineString', coordinates: [[P(0.006, -0.006), P(0.0075, -0.006)], [P(0.0075, -0.006), P(0.009, -0.0055)]] } },
      { id: 'fixture_cand:2010_amb', source_annee: 2010, source_uid: 'fixture_2010:0', statut: 'indetermine', raison: 'Regroupement plusieurs-à-plusieurs non résolu ; correspondance ambiguë.', longueur_m: 95, couverture: null, gain_paires: null, geometry: { type: 'LineString', coordinates: [P(0.001, -0.003), P(0.001, -0.0045)] } },
      { id: 'fixture_cand:2010_maint', source_annee: 2010, source_uid: 'fixture_2010:1', statut: 'exclu', raison: 'Tracé maintenu : 78 % couvert par le réseau 2016 (±10 m).', longueur_m: 130, couverture: 0.78, gain_paires: null, geometry: { type: 'LineString', coordinates: [P(0.003, -0.001), P(0.0045, -0.001)] } },
    ],
  };
  return f;
};
CAS['valid/candidats'] = [candidatsFixture(), { etat: 'pret' }];
CAS['invalid/candidats-maintenu-en-candidat'] = [muter(candidatsFixture(), f => (f['candidats.json'].candidats[0].couverture = 0.8)), { etat: 'pret', extensions: { candidats: 'invalide' } }];
CAS['invalid/candidats-indetermine-sans-raison'] = [muter(candidatsFixture(), f => (f['candidats.json'].candidats[2].raison = null)), { etat: 'pret', extensions: { candidats: 'invalide' } }];
CAS['invalid/candidats-millesime'] = [muter(candidatsFixture(), f => (f['candidats.json'].millesime_reference = 2010)), { etat: 'pret', extensions: { candidats: 'invalide' } }];
CAS['invalid/candidats-annee-hors-source'] = [muter(candidatsFixture(), f => (f['candidats.json'].candidats[0].source_annee = 1999)), { etat: 'pret', extensions: { candidats: 'invalide' } }];

// Étape 15 : 60 haies fictives, dont huit à égalité au seuil de la 50e.
// Les rapports statistiques sont produits par le même outil hors navigateur que pour C1.
const sensibiliteFixture = () => {
  const f = sansIndicateur();
  const modele = f['troncons.geojson'].features[0];
  f['troncons.geojson'].features = Array.from({ length: 60 }, (_, i) => {
    const t = clone(modele);
    t.properties.id = t.properties.source_uid = `fixture_sens:${String(i).padStart(2, '0')}`;
    return t;
  });
  const b = f['boisements.geojson'].features[0];
  f['boisements.geojson'].features = Array.from({ length: 50 }, (_, i) => { const x = clone(b); x.properties.id = x.properties.source_uid = `fixture_bois:${i}`; return x; });
  f['paquet.json'] = manifeste({ sensibilite: 'sensibilite.json' });
  // Pas d’anciennes extensions dans ce paquet de démonstration.
  for (const cle of ['sources', 'communes', 'historique', 'variantes']) delete f['paquet.json'].fichiers[cle];
  const variantes = [0, 1, 2, 5, 10].map(t => {
    const r = t === 0 ? 1000 : 1100;
    const valeurs = f['troncons.geojson'].features.map((x, i) => {
      let pp = i < 48 ? 100 - i : i < 56 ? 33 : i < 59 ? 0 : 1;
      if (t > 0 && i === 0) pp = 0;
      if (t > 0 && i === 56) pp = 70;
      if (t === 10 && i >= 48 && i < 56) pp = 1;
      return { source_uid: x.properties.id, paires_perdues: pp, valeur: 100 * pp / r, rang: null };
    });
    const denses = [...new Set(valeurs.map(x => x.paires_perdues))].sort((a, b) => b - a);
    for (const x of valeurs) x.rang = denses.indexOf(x.paires_perdues) + 1;
    return { variante_id: `raccord_${t}`, tolerance_m: t, reference_paires: r, valeurs };
  });
  const entree = { schema_version: '1.0', fictif: true, millesime: 2016, metric_id: 'influence_paires_bois_v1', unite: 'pourcent_paires_reference', reference_id: 'raccord_0',
    paquet_parametres_hash: f['metadata.json'].parametres.parametres_hash,
    provenance: { producteur: 'Fixture de démonstration', regle_raccord: 'Règle fictive, sans calcul de raccord ; règle réelle attendue de C1.' }, variantes };
  const outil = new URL('../../04_pipeline/sensibilite/rapporter.py', import.meta.url);
  f['sensibilite.json'] = JSON.parse(execFileSync('python3', [fileURLToPath(outil), '--entree', '-', '--sortie', '-'], { input: JSON.stringify(entree), encoding: 'utf8' }));
  return f;
};
const sensibilite = sensibiliteFixture();
CAS['valid/sensibilite'] = [sensibilite, { etat: 'pret' }];
// Les nulls sont des calculs manquants, et non des zéros.
CAS['valid/sensibilite-incomplete'] = [muter(sensibilite, f => {
  const v = f['sensibilite.json'].variantes.find(v => v.tolerance_m === 2);
  v.valeurs = v.valeurs.map(x => ({ ...x, paires_perdues: null, valeur: null, rang: null }));
  v.reference_paires = null;
  v.comparaison = { jaccard: null, spearman: null };
}), { etat: 'pret' }];
for (const [nom, mutation] of Object.entries({
  'univers': f => f.variantes[1].valeurs.pop(),
  'statistique': f => f.variantes[1].comparaison.spearman = 1,
  'valeur': f => f.variantes[1].valeurs[0].valeur = 999,
  'rang': f => f.variantes[1].valeurs[0].rang = 1,
  'fictif': f => f.fictif = false,
  'regle': f => delete f.provenance.regle_raccord,
  'paquet': f => f.paquet_parametres_hash = '0'.repeat(64),
  'doublon': f => f.variantes[1].tolerance_m = 0,
})) CAS[`invalid/sensibilite-${nom}`] = [muter(sensibilite, f => mutation(f['sensibilite.json'])), { etat: 'pret', extensions: { sensibilite: 'invalide' } }];

// Réécrire uniquement les fichiers connus : préserver les ajouts locaux dans les dossiers de fixtures.
const attendus = {};
for (const [cas, [fichiers, attendu]] of Object.entries(CAS)) {
  const dossier = join(RACINE, cas);
  mkdirSync(dossier, { recursive: true });
  for (const [nom, contenu] of Object.entries(fichiers)) writeFileSync(join(dossier, nom), `${JSON.stringify(contenu, null, 1)}\n`);
  attendus[cas] = attendu;
}
writeFileSync(join(RACINE, 'attendus.json'), `${JSON.stringify(attendus, null, 2)}\n`);
console.log(`${Object.keys(CAS).length} fixtures écrites dans ${RACINE}`);
