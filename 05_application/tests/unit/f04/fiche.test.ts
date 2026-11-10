// @vitest-environment node
import { beforeAll, describe, expect, it } from 'vitest';
import type { PaquetDonnees } from '../../../src/core/contracts/modele';
import { chargerPaquet } from '../../../src/core/data/charger';
import { contenuFiche, valeurCalculee } from '../../../src/features/f04';
import { baseFixture, lecteurFichiers } from '../../integration/lecteur-fichiers';

let complet: PaquetDonnees;
let sansIndicateur: PaquetDonnees;
const charger = async (cas: string): Promise<PaquetDonnees> => {
  const r = await chargerPaquet(baseFixture(cas), { lecteur: lecteurFichiers });
  if (r.etat !== 'pret') throw new Error(cas);
  return r.paquet;
};
beforeAll(async () => {
  complet = await charger('valid/complet');
  sansIndicateur = await charger('valid/sans-indicateur');
});
const troncon = (p: PaquetDonnees, id: string) => ({ genre: 'troncon' as const, objet: p.index.troncons.get(id)! });
const valeur = (lignes: readonly { libelle: string; valeur: string | null; absent?: string }[], libelle: RegExp) => lignes.find(l => libelle.test(l.libelle));

describe('F04 — contenu de la fiche', () => {
  it('null → non calculé ; 0 → « 0 (calculé) » ; valeur → nombre', () => {
    expect(valeurCalculee(null, 'sans_unite')).toBeNull();
    expect(valeurCalculee(0, 'sans_unite')).toBe('0 (calculé)');
    expect(valeurCalculee(0.31, 'sans_unite')).toBe('0,31');
    expect(valeurCalculee(0.31, '%')).toBe('0,31 %');
  });

  it('haie existante : identité, longueur, référence datée, attributs séparés des résultats', () => {
    const c = contenuFiche(complet, troncon(complet, 'fixture_haies:1'));
    expect(c.titre).toBe('Haie 1'); // nom court ; identifiant complet en bas de fiche
    expect(c.reference).toContain('référence 2016');
    expect(c.reference).toContain('Aucune affirmation sur son état actuel');
    expect(valeur(c.source, /Longueur/)?.valeur).toMatch(/^\d+\s?m$/);
    expect(valeur(c.calcules, /Indicateur fictif/)?.valeur).toBe('0,31');
    expect(c.source.some(l => /hauteur|largeur/i.test(l.libelle))).toBe(false);
    expect(valeur(c.provenance, /Nature des données/)?.valeur).toBe('Fictives (démonstration)');
  });

  it('dPC = 0 calculé distinct de null', () => {
    expect(valeur(contenuFiche(complet, troncon(complet, 'fixture_haies:4')).calcules, /Indicateur/)?.valeur).toBe('0 (calculé)');
    const cr = valeur(contenuFiche(complet, troncon(complet, 'fixture_haies:5')).calcules, /Indicateur/);
    expect(cr?.valeur).toBeNull();
    expect(cr?.absent).toBe('non calculé');
  });

  it('sans indicateur : la raison D01 est donnée', () => {
    const l = valeur(contenuFiche(sansIndicateur, troncon(sansIndicateur, 'fixture_haies:0')).calcules, /Indicateur/);
    expect(l?.valeur).toBeNull();
    expect(l?.absent).toContain('aucun indicateur livré');
  });

  it('candidat : jamais présenté comme haie existante', () => {
    const c = contenuFiche(complet, troncon(complet, 'fixture_candidats:0'));
    expect(c.sousTitre).toContain('non existante');
    expect(c.reference).toContain('Ce n’est pas une haie existante');
  });

  it('boisement : surface et composante', () => {
    const c = contenuFiche(complet, { genre: 'boisement', objet: complet.index.boisements.get('fixture_bois:0')! });
    expect(c.titre).toBe('Boisement 0');
    expect(valeur(c.source, /Surface/)?.valeur).toMatch(/m²|ha/);
    expect(c.composanteId).toBe('c1');
  });
});
