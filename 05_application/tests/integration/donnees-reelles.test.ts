// @vitest-environment node
/**
 * Étape 5 — copie d’affichage du pilote réel (`public/data/`, générée par `npm run donnees`).
 * Ignoré si absente. Vérifie : contrat complet, effectifs du cliché L2 documenté, empreinte,
 * identifiants et mesures identiques à `data/`, sources couvrant toutes les couches.
 */
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { chargerPaquet } from '../../src/core/data/charger';
import { catalogue } from '../../src/features/f21';
import { entreesFonction } from '../../src/features/f22';
import { baseDe, lecteurFichiers } from './lecteur-fichiers';

const COPIE = fileURLToPath(new URL('../../public/data/', import.meta.url));
const SOURCE = fileURLToPath(new URL('../../data/', import.meta.url));
const lire = (d: string, f: string) => JSON.parse(readFileSync(d + f, 'utf8')) as { features: { properties: Record<string, unknown> }[] };

describe.skipIf(!existsSync(`${COPIE}troncons.geojson`))('pilote réel — copie d’affichage', () => {
  it('passe le contrat v0.2 + extension sources v0.3, cliché L2 documenté', async () => {
    const r = await chargerPaquet(baseDe(COPIE), { lecteur: lecteurFichiers });
    if (r.etat !== 'pret') throw new Error(JSON.stringify(r).slice(0, 1500));
    const p = r.paquet;
    expect(p.fictif).toBe(false);
    expect(p.version).toMatchObject({ coeur: '0.2', manifeste: '0.3', millesime: 2016, parametres_hash: 'cb423ff20342903dd054d319df0e35b7c721ec89d2322e389ef9d4f62d0a9827' });
    expect([p.troncons.length, p.boisements.length, p.scenarios.length]).toEqual([15_520, 610, 13]);
    expect(p.avertissements).toEqual([]);
    expect(p.troncons.every(t => t.properties.dpc === null)).toBe(true);
    const c = catalogue(p);
    expect(c.alerte).toBeNull();
    expect(c.couchesSansSource).toEqual([]);
    expect(entreesFonction(p, 'F21').etat).toBe('disponibles');
    expect(p.metadata.indicateur).toBeNull();
    expect(entreesFonction(p, 'F09').etat).toBe('disponibles');
    expect(p.extensions.priorites.etat).toBe('disponible');
    for (const n of ['candidats', 'sensibilite', 'restaurations'] as const) expect(p.extensions[n].etat).toBe('disponible');
    expect(p.extensions.candidats.etat === 'disponible' && p.extensions.candidats.donnees.candidats.length).toBe(6389);
  }, 60_000);

  it('identifiants et mesures identiques aux exports du producteur (seules les coordonnées sont arrondies)', () => {
    for (const f of ['troncons.geojson', 'boisements.geojson']) {
      const a = lire(SOURCE, f).features.map(x => x.properties);
      const b = lire(COPIE, f).features.map(x => x.properties);
      expect(b).toEqual(a);
    }
  });
});
