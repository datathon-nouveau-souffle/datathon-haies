#!/usr/bin/env node
// Copie d’affichage : data/ (exports des producteurs, intouchés) → public/data/ (servi par le site).
// - Coordonnées arrondies à 6 décimales (≈ 0,1 m à 49° N) : affichage seulement ; les mesures
//   (longueur_m, surface_m2) restent celles calculées par le producteur en EPSG:2154.
// - JSON sans espaces ; la transformation est ajoutée à la provenance de la copie (sources.json).
// - Contrôles minimaux ici (fichiers présents, identifiants uniques et conservés) ; la validation
//   complète du contrat est faite par l’application au chargement et par
//   tests/integration/donnees-reelles.test.ts sur cette copie.
// Sans data/ complet (développement sur fixtures), public/data/ est retiré et le script s’arrête sans erreur.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(RACINE, 'data');
const CIBLE = join(RACINE, 'public', 'data');
const COEUR = ['troncons.geojson', 'boisements.geojson', 'scenarios.json', 'metadata.json'];
export const DECIMALES = 6;
const TRANSFORMATION = `Copie d’affichage : coordonnées arrondies à ${DECIMALES} décimales (≈ 0,1 m), JSON compact ; mesures inchangées`;

const facteur = 10 ** DECIMALES;
const arrondir = c => (typeof c === 'number' ? Math.round(c * facteur) / facteur : c.map(arrondir));
const ko = n => `${(n / 1024).toFixed(0)} Ko`;

function echouer(message) {
  console.error(`preparer-donnees : ${message}`);
  process.exit(1);
}

/** Vide la copie générée en gardant le README suivi par Git. */
const vider = () => {
  if (!existsSync(CIBLE)) return;
  for (const f of readdirSync(CIBLE)) if (f !== 'README.md') rmSync(join(CIBLE, f), { recursive: true, force: true });
};

if (!COEUR.every(f => existsSync(join(SOURCE, f)))) {
  vider();
  console.log('preparer-donnees : data/ incomplet (développement sur fixtures) ; public/data/ non généré.');
  process.exit(0);
}

// Produits C1 compacts versionnés ; extraction exacte avant les contrôles et la copie.
for (const nom of ['sensibilite', 'candidats', 'restaurations', 'contexte']) {
  const archive = join(SOURCE, `c1-${nom}.json.gz`);
  if (existsSync(archive)) writeFileSync(join(SOURCE, `${nom}.json`), gunzipSync(readFileSync(archive)));
}
const lire = f => JSON.parse(readFileSync(join(SOURCE, f), 'utf8'));
const fichiers = existsSync(join(SOURCE, 'paquet.json')) ? Object.values(lire('paquet.json').fichiers) : COEUR;
vider();
mkdirSync(CIBLE, { recursive: true });

let brut = 0;
let compact = 0;
let compactGz = 0;
for (const f of new Set(['paquet.json', ...fichiers])) {
  if (!existsSync(join(SOURCE, f))) echouer(`${f} déclaré mais absent de data/.`);
  const texteSource = readFileSync(join(SOURCE, f), 'utf8');
  let json = JSON.parse(texteSource);
  if (f.endsWith('.geojson')) {
    const ids = json.features.map(x => (x.properties.id ?? x.properties.code));
    if (new Set(ids).size !== ids.length) echouer(`${f} : identifiants dupliqués.`);
    json = { ...json, features: json.features.map(x => ({ ...x, geometry: { ...x.geometry, coordinates: arrondir(x.geometry.coordinates) } })) };
    if (json.features.map(x => (x.properties.id ?? x.properties.code)).join('\n') !== ids.join('\n')) echouer(`${f} : identifiants modifiés.`);
  }
  if (f === 'sources.json') json = { ...json, sources: json.sources.map(s => ({ ...s, transformations: [...s.transformations, TRANSFORMATION] })) };
  const sortie = JSON.stringify(json);
  writeFileSync(join(CIBLE, f), sortie);
  brut += Buffer.byteLength(texteSource);
  compact += Buffer.byteLength(sortie);
  compactGz += gzipSync(sortie, { level: 9 }).length;
}
const meta = lire('metadata.json');
const indices = join(SOURCE, 'indices-contexte.json.gz');
if (existsSync(indices)) {
  const details = gunzipSync(readFileSync(indices));
  const { valeurs } = JSON.parse(details.toString('utf8'));
  writeFileSync(join(CIBLE, 'indices-scores.json'), JSON.stringify(valeurs.map(v => [v.id, v.score])));
  writeFileSync(join(CIBLE, 'indices-contexte.json'), details);
}
console.log(
  `preparer-donnees : ${meta.source} ${meta.millesime} (fictif=${meta.fictif}) → public/data/ : ${ko(brut)} → ${ko(compact)} (${ko(compactGz)} compressé gzip).`,
);

// Paquets historiques préparés : archives locales, aucun téléchargement au build.
if (existsSync(join(SOURCE,'chronologie.json'))) {
 const chronologie=lire('chronologie.json');
 for(const e of chronologie.etats) {
  if(![1947,2010,2016].includes(e.annee) || e.archive !== `h11-${e.annee}.json.gz` || e.dossier !== `etats/${e.annee}/`) echouer('Chemin historique refusé');
  const contenus=JSON.parse(gunzipSync(readFileSync(join(SOURCE,e.archive))).toString('utf8'));
  const cible=join(CIBLE,e.dossier);mkdirSync(cible,{recursive:true});
  for(const [nom,v] of Object.entries(contenus)) {
   if(!['paquet.json','metadata.json','troncons.geojson','boisements.geojson','sources.json','scenarios.json'].includes(nom)) echouer('Fichier historique inattendu');
   writeFileSync(join(cible,nom),JSON.stringify(v));
  }
 }
}
