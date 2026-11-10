// @vitest-environment node
/**
 * Intégration : chaque fixture de fixtures/attendus.json donne l’issue attendue ;
 * paquet réel L2 vérifié si HAIES_PAQUET_REEL pointe vers son dossier (lecture seule).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { chargerPaquet } from '../../src/core/data/charger';
import { entreesFonction } from '../../src/features/f22';
import { DOSSIER_FIXTURES, baseDe, baseFixture, lecteurAvecPanne, lecteurFichiers } from './lecteur-fichiers';

interface Attendu {
  etat: 'pret' | 'invalide' | 'echec';
  codes?: string[];
  extensions?: Record<string, string>;
}
const attendus = JSON.parse(readFileSync(join(DOSSIER_FIXTURES, 'attendus.json'), 'utf8')) as Record<string, Attendu>;

describe('fixtures du contrat', () => {
  for (const [cas, attendu] of Object.entries(attendus)) {
    it(`${cas} → ${attendu.etat}${attendu.codes ? ` (${attendu.codes.join(', ')})` : ''}`, async () => {
      const r = await chargerPaquet(baseFixture(cas), { lecteur: lecteurFichiers });
      expect(r.etat).toBe(attendu.etat);
      if (r.etat === 'invalide') {
        const codes = new Set(r.problemes.filter(p => p.gravite === 'erreur').map(p => p.code));
        for (const c of attendu.codes ?? []) expect(codes, `code ${c} attendu`).toContain(c);
        for (const p of r.problemes) expect(p.message.length).toBeGreaterThan(10);
      }
      if (r.etat === 'pret') {
        for (const [nom, etat] of Object.entries(attendu.extensions ?? {}))
          expect(r.paquet.extensions[nom as keyof typeof r.paquet.extensions].etat).toBe(etat);
      }
    });
  }

  it('les fixtures fictives sont signalées comme telles', async () => {
    for (const cas of Object.keys(attendus).filter(c => attendus[c]!.etat === 'pret')) {
      const r = await chargerPaquet(baseFixture(cas), { lecteur: lecteurFichiers });
      expect(r.etat === 'pret' && r.paquet.fictif, cas).toBe(true);
    }
  });

  it('paquet v0.2 sans paquet.json : extensions « absentes », pas en erreur', async () => {
    const r = await chargerPaquet(baseFixture('valid/sans-indicateur'), { lecteur: lecteurFichiers });
    if (r.etat !== 'pret') throw new Error(r.etat);
    expect(r.paquet.version.manifeste).toBeNull();
    for (const e of Object.values(r.paquet.extensions)) expect(e.etat).toBe('absente');
  });

  it('erreur partielle : une extension en panne réseau n’empêche pas le reste', async () => {
    const r = await chargerPaquet(baseFixture('valid/complet'), { lecteur: lecteurAvecPanne('historique.json') });
    if (r.etat !== 'pret') throw new Error(r.etat);
    expect(r.paquet.extensions.historique.etat).toBe('erreur');
    expect(r.paquet.extensions.communes.etat).toBe('disponible');
    expect(entreesFonction(r.paquet, 'F07').etat).toBe('en_erreur');
    expect(entreesFonction(r.paquet, 'F01').etat).toBe('disponibles');
  });

  it('panne réseau sur un fichier du cœur → échec explicite, distinct d’un paquet vide', async () => {
    const r = await chargerPaquet(baseFixture('valid/complet'), { lecteur: lecteurAvecPanne('troncons.geojson') });
    expect(r.etat).toBe('echec');
    if (r.etat === 'echec') {
      expect(r.cause).toBe('reseau');
      expect(r.message).toContain('troncons.geojson');
    }
    const vide = await chargerPaquet(baseFixture('empty/vide'), { lecteur: lecteurFichiers });
    expect(vide.etat).toBe('pret');
  });

  it('JSON tronqué → échec « json », pas un plantage', async () => {
    const r = await chargerPaquet(baseFixture('valid/sans-indicateur'), {
      lecteur: async url => (url.endsWith('/metadata.json') ? new Response('{"schema_version":', { status: 200 }) : lecteurFichiers(url)),
    });
    expect(r.etat === 'echec' && r.cause).toBe('json');
  });
});

const REEL = process.env['HAIES_PAQUET_REEL'];
describe.skipIf(!REEL)('paquet réel L2 (lecture seule, HAIES_PAQUET_REEL)', () => {
  it('est accepté sans indicateur : dpc null, priorités D01 et restaurations C1 séparées', async () => {
    const r = await chargerPaquet(baseDe(REEL!), { lecteur: lecteurFichiers });
    if (r.etat !== 'pret') throw new Error(JSON.stringify(r).slice(0, 2000));
    const p = r.paquet;
    expect(p.fictif).toBe(false);
    expect(p.version.coeur).toBe('0.2'); // manifeste : null (export L2 seul) ou '0.3' (avec paquet.json, étape 5)
    expect(p.troncons.every(t => t.properties.dpc === null)).toBe(true);
    expect(p.scenarios.length).toBe(p.extensions.restaurations.etat === 'disponible' ? p.extensions.restaurations.donnees.scenarios.length : 0);
    expect(p.metadata.indicateur).toBeNull();
    // Avec paquet.json (étape 12), les priorités D01 arrivent par l’extension, jamais par dpc.
    expect(entreesFonction(p, 'F09').etat).toBe(p.extensions.priorites.etat === 'disponible' ? 'disponibles' : 'indisponibles');
    expect(entreesFonction(p, 'F13').etat).toBe(p.scenarios.length ? 'disponibles' : 'indisponibles');
    expect(entreesFonction(p, 'F05').etat).toBe('disponibles');
    console.info(`paquet réel : ${p.troncons.length} tronçons, ${p.boisements.length} boisements, ${p.avertissements.length} avertissement(s)`);
  }, 60_000);
});
