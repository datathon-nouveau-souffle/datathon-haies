import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const modeleWorker = readFileSync(join(RACINE, 'src/offline/worker.js'), 'utf8');
export const hash = b => createHash('sha256').update(b).digest('hex');
export function construireManifeste(fichiers, modele = modeleWorker) {
  const liste = [...fichiers].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([chemin, contenu]) => ({ chemin, octets: contenu.length, sha256: hash(contenu) }));
  return { schema_version: '1.0', version: hash(JSON.stringify(liste) + modele), octets: liste.reduce((n, f) => n + f.octets, 0), fichiers: liste };
}
export const workerPour = m => modeleWorker.replace('__MANIFESTE__', JSON.stringify(m));
export function fichiersDistribution(racine = join(RACINE, 'dist')) {
  const resultat = new Map();
  const visiter = dossier => {
    for (const nom of readdirSync(dossier)) {
      const chemin = join(dossier, nom);
      if (statSync(chemin).isDirectory()) visiter(chemin);
      else if (!['haies-sw.js', 'offline-manifest.json', 'README.md'].includes(nom) && !nom.endsWith('.gz')) resultat.set(relative(racine, chemin).split('\\').join('/'), readFileSync(chemin));
    }
  };
  visiter(racine);
  return resultat;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const m = construireManifeste(fichiersDistribution());
  writeFileSync(join(RACINE, 'dist/offline-manifest.json'), JSON.stringify(m));
  writeFileSync(join(RACINE, 'dist/haies-sw.js'), workerPour(m));
  console.log(`Copie hors ligne : ${m.fichiers.length} fichiers, ${m.octets} octets ; version ${m.version.slice(0, 12)}.`);
}
