/** Lecteur de test : sert un dossier local comme le ferait un serveur statique (404 si absent). */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Lecteur } from '../../src/core/data/charger';

export const DOSSIER_FIXTURES = fileURLToPath(new URL('../../fixtures/', import.meta.url));

export const baseDe = (dossier: string): string => `${pathToFileURL(dossier).href}/`;

export const lecteurFichiers: Lecteur = async url => {
  try {
    return new Response(await readFile(fileURLToPath(url), 'utf8'), { status: 200 });
  } catch {
    return new Response('introuvable', { status: 404 });
  }
};

/** Lecteur qui échoue au niveau réseau pour un fichier donné. */
export const lecteurAvecPanne = (fichier: string): Lecteur => async url => {
  if (url.endsWith(`/${fichier}`)) throw new TypeError('Failed to fetch');
  return lecteurFichiers(url);
};

export const baseFixture = (cas: string): string => baseDe(join(DOSSIER_FIXTURES, cas));

export async function lireFixture(cas: string, fichier: string): Promise<unknown> {
  return JSON.parse(await readFile(join(DOSSIER_FIXTURES, cas, fichier), 'utf8')) as unknown;
}
