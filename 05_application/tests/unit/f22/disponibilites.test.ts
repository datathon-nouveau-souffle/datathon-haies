// @vitest-environment node
/** F22 : disponibilité des entrées, libellés et résumé de chargement. */
import { describe, expect, it } from 'vitest';
import { chargerPaquet } from '../../../src/core/data/charger';
import { BANNIERE_FICTIVE, FONCTIONS, LIBELLES_STATUT_SCENARIO, entreesFonction, resumerChargement } from '../../../src/features/f22';
import { baseFixture, lecteurFichiers } from '../../integration/lecteur-fichiers';

const charger = (cas: string) => chargerPaquet(baseFixture(cas), { lecteur: lecteurFichiers });

describe('F22', () => {
  it('couvre exactement les 19 fonctions retenues', () => {
    expect(FONCTIONS).toHaveLength(19);
    for (const exclue of ['F11', 'F14', 'F16', 'F20', 'F23', 'F25', 'F32']) expect(FONCTIONS).not.toContain(exclue);
  });

  it('« calculé » n’est jamais présenté comme validé biologiquement', () => {
    expect(LIBELLES_STATUT_SCENARIO.calcule).toContain('non validé');
  });

  it('paquet de forme L2 (sans indicateur) : priorités et scénarios indisponibles, carte disponible', async () => {
    const r = await charger('valid/sans-indicateur');
    if (r.etat !== 'pret') throw new Error(r.etat);
    expect(entreesFonction(r.paquet, 'F01').etat).toBe('disponibles');
    const f09 = entreesFonction(r.paquet, 'F09');
    expect(f09).toMatchObject({ etat: 'indisponibles' });
    expect(f09.etat === 'indisponibles' && f09.raison).toContain('influence structurelle');
    expect(entreesFonction(r.paquet, 'F13')).toMatchObject({ etat: 'indisponibles' });
    expect(entreesFonction(r.paquet, 'F12')).toMatchObject({ etat: 'indisponibles' });
    expect(entreesFonction(r.paquet, 'F21')).toMatchObject({ etat: 'indisponibles' });
  });

  it('paquet complet : extensions et scénarios disponibles ; contrats futurs annoncés comme tels', async () => {
    const r = await charger('valid/complet');
    if (r.etat !== 'pret') throw new Error(r.etat);
    for (const f of ['F02', 'F03', 'F05', 'F07', 'F12', 'F13', 'F21'] as const) expect(entreesFonction(r.paquet, f).etat, f).toBe('disponibles');
    // Étape 12 : un dpc fictif ne suffit plus ; F09/F10 lisent seulement l’extension priorites (D01).
    for (const f of ['F06', 'F08', 'F09', 'F10', 'F17'] as const) expect(entreesFonction(r.paquet, f).etat, f).toBe('indisponibles');
  });

  it('priorités D01 : disponibles avec l’extension, en erreur si elle est refusée', async () => {
    const r = await charger('valid/priorites');
    if (r.etat !== 'pret') throw new Error(r.etat);
    for (const f of ['F09', 'F10'] as const) expect(entreesFonction(r.paquet, f).etat, f).toBe('disponibles');
    for (const cas of ['invalid/priorites-rang-incoherent', 'invalid/priorites-millesime', 'invalid/priorites-reel-dans-fictif']) {
      const x = await charger(cas);
      if (x.etat !== 'pret') throw new Error(x.etat);
      expect(entreesFonction(x.paquet, 'F09').etat, cas).toBe('en_erreur');
      expect(entreesFonction(x.paquet, 'F01').etat, cas).toBe('disponibles');
    }
  });

  it('extension invalide → « en erreur » pour sa seule fonction', async () => {
    const r = await charger('invalid/sensibilite-statistique');
    if (r.etat !== 'pret') throw new Error(r.etat);
    expect(entreesFonction(r.paquet, 'F17').etat).toBe('en_erreur');
    expect(entreesFonction(r.paquet, 'F01').etat).toBe('disponibles');
  });

  it('résumé : bannière fictive persistante ; paquet refusé sans chiffre', async () => {
    const ok = resumerChargement(await charger('valid/complet'));
    expect(ok.banniereFictive).toBe(BANNIERE_FICTIVE);
    expect(ok.detail).toContain('8 tronçon(s)');
    const ko = resumerChargement(await charger('invalid/id-duplique'));
    expect(ko.titre).toBe('Données refusées');
    expect(ko.banniereFictive).toBeNull();
  });
});
