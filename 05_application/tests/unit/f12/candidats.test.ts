// @vitest-environment node
/** F12 — contrat candidats 1.0 (méthode D02), index et libellés (étape 13, sur fixtures). */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { chargerPaquet } from '../../../src/core/data/charger';
import { validerExtension } from '../../../src/core/data/valider';
import { couvertureTexte, gainTexte, resumerCandidats } from '../../../src/features/f12';
import { entreesFonction } from '../../../src/features/f22';
import { baseFixture, lecteurFichiers } from '../../integration/lecteur-fichiers';

const charger = async (cas: string) => {
  const r = await chargerPaquet(baseFixture(cas), { lecteur: lecteurFichiers });
  if (r.etat !== 'pret') throw new Error(r.etat);
  return r.paquet;
};

describe('F12 — liaisons candidates', () => {
  it('le contrat refuse un tracé maintenu classé candidat, un indéterminé sans raison, un mauvais millésime, une année hors source', () => {
    const base = JSON.parse(readFileSync('fixtures/valid/candidats/candidats.json', 'utf8'));
    const t = new Map<string, never>(); // source_uid historiques ≠ catalogue : le contrat ne les exige pas dans troncons
    const ok = (b: unknown, m = 2016) => validerExtension('candidats', 'candidats.json', b, t, m);
    expect(ok(base).ok).toBe(true);
    const codes = (f: (b: typeof base) => void) => { const c = structuredClone(base); f(c); return ok(c).problemes.filter(p => p.gravite === 'erreur').map(p => p.code); };
    expect(codes(b => (b.candidats[0].couverture = 0.8))).toContain('valeur_interdite'); // ≥ seuil : maintenu, pas candidat
    expect(codes(b => (b.candidats[2].raison = null))).toContain('valeur_interdite'); // indéterminé sans raison
    expect(codes(b => (b.candidats[0].raison = 'x'))).toContain('type_invalide'); // candidat retenu : raison doit être null
    expect(codes(b => (b.candidats[0].longueur_m = 0))).toContain('type_invalide');
    expect(codes(b => (b.candidats[0].source_annee = 1999))).toContain('reference_orpheline');
    expect(codes(b => (b.candidats.push(structuredClone(b.candidats[0])))).includes('id_duplique')).toBe(true);
    expect(ok(base, 2010).ok).toBe(false); // millésime_reference ≠ paquet
  });

  it('résumé : candidats, indéterminés, exclus, par année ; gains non calculés signalés', async () => {
    const p = await charger('valid/candidats');
    const ext = p.extensions.candidats;
    expect(ext.etat).toBe('disponible');
    if (ext.etat !== 'disponible') return;
    const r = resumerCandidats(ext.donnees);
    expect(r).toMatchObject({ candidats: 2, indetermines: 1, exclus: 1, gainsCalcules: 1 });
    expect(r.parAnnee.get(1947)).toBe(2);
    const multi = ext.donnees.candidats.find(c => c.id === 'fixture_cand:1947_b')!;
    expect(multi.geometry.type).toBe('MultiLineString'); // chaîne multi-tronçons conservée
    expect(gainTexte(multi)).toContain('non calculé');
    expect(couvertureTexte(ext.donnees.candidats.find(c => c.statut === 'indetermine')!)).toContain('non mesurée');
  });

  it('F12 disponible avec l’extension ; en erreur si refusée ; pilote réel indisponible (socle en attente)', async () => {
    expect(entreesFonction(await charger('valid/candidats'), 'F12').etat).toBe('disponibles');
    for (const cas of ['invalid/candidats-maintenu-en-candidat', 'invalid/candidats-indetermine-sans-raison', 'invalid/candidats-millesime', 'invalid/candidats-annee-hors-source']) {
      const p = await charger(cas);
      expect(entreesFonction(p, 'F12').etat, cas).toBe('en_erreur');
    }
    const e = entreesFonction(await charger('valid/sans-indicateur'), 'F12');
    expect(e.etat).toBe('indisponibles');
    expect(e.etat === 'indisponibles' && e.raison).toContain('indisponibles pour le moment');
  });
});
