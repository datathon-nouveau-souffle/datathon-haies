/**
 * Contrôle de lisibilité (Grand public) sur les vraies données du pilote, rendu jsdom.
 * Mesure, pour l’accueil, la fiche et chaque panneau (sections dépliées) : mots, codes internes,
 * phrases de plus de 15 mots. Les valeurs ne sont jamais modifiées ici : lecture seule du DOM.
 * Ignoré si la copie d’affichage `public/data/` est absente (`npm run donnees`).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

const COPIE = join(process.cwd(), 'public', 'data') + '/';
const ok = existsSync(`${COPIE}troncons.geojson`);

/** Codes internes interdits en Grand public (prompt de refonte, critère 1). */
export const CODES_INTERDITS = /\bF\d{2}\b|\bD0[1-3]\b|\bH11\b|\bL2\b|\bC1\b|\bCR\b|\bZB\b|dPC|EPSG|Lambert|L93-|Jaccard|Spearman|\bnull\b|drealnorm_|H11_haies_|\.json\b|cliché|millésime|composante/gu;

/** Texte lu par un humain : éléments `hidden` ignorés, sections `details` comptées comme dépliées. */
export function texteVisible(n: Node): string {
  if (n.nodeType === 3) return n.textContent ?? '';
  if (!(n instanceof Element)) return '';
  if (n.hasAttribute('hidden') || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return '';
  const bloc = /^(P|LI|H[1-6]|DT|DD|TR|SECTION|DIV|BUTTON|LABEL|SUMMARY|CAPTION|LEGEND|OL|UL|TABLE|ARTICLE)$/.test(n.tagName);
  return (bloc ? '\n' : ' ') + [...n.childNodes].map(texteVisible).join('') + (bloc ? '\n' : ' ');
}
const mots = (t: string): string[] => t.split(/\s+/u).filter(w => /[\p{L}\p{N}]/u.test(w));
export const phrasesLongues = (t: string): { phrase: string; mots: number }[] =>
  [...new Set(t.split(/\n+|(?<=[.!?…])\s+/u).map(x => x.replace(/\s+/gu, ' ').trim()).filter(Boolean))]
    .map(phrase => ({ phrase, mots: mots(phrase).length })).filter(x => x.mots > 15);

describe.skipIf(!ok)('lisibilité Grand public — pilote réel', () => {
  const rapport: Record<string, { mots: number; codes: string[]; longues: { phrase: string; mots: number }[] }> = {};
  let racine: HTMLElement;
  const attendre = async (cond: () => boolean, ms = 20000): Promise<void> => {
    const t0 = Date.now();
    while (!cond()) { if (Date.now() - t0 > ms) throw new Error('délai dépassé'); await new Promise(r => setTimeout(r, 50)); }
  };

  beforeAll(async () => {
    vi.stubGlobal('fetch', async (u: string | URL | Request) => {
      const chemin = new URL(String(u instanceof Request ? u.url : u), 'http://localhost/').pathname.replace(/^\/data\//u, '');
      const f = `${COPIE}${chemin}`;
      return existsSync(f) ? new Response(readFileSync(f, 'utf8'), { status: 200 }) : new Response('introuvable', { status: 404 });
    });
    document.body.innerHTML = '<div id="app"></div>';
    racine = document.querySelector<HTMLElement>('#app')!;
    const { mountCoquille } = await import('../../src/app/coquille');
    mountCoquille(racine, 'data/', 'http://localhost/');
    await attendre(() => racine.querySelectorAll('.panneau-section button, .panneau-section details').length > 0);
    await new Promise(r => setTimeout(r, 1500));
  }, 60000);

  const textes: string[] = [];
  const mesurer = (nom: string, noeud: Node): void => {
    const t = texteVisible(noeud);
    textes.push(`## ${nom}\n${t.replace(/\n\s*\n+/gu, '\n').trim()}`);
    rapport[nom] = { mots: mots(t).length, codes: [...new Set(t.match(CODES_INTERDITS) ?? [])], longues: phrasesLongues(t) };
  };
  const ouvrir = (id: string): HTMLElement => {
    racine.querySelector<HTMLButtonElement>(`.rail-entree[data-panneau="${id}"]`)!.click();
    return racine.querySelector<HTMLElement>(`.panneau-section[data-panneau="${id}"]`)!;
  };

  it('accueil, panneaux et fiche : 0 code interne', async () => {
    mesurer('accueil', racine.querySelector('.entete')!);
    for (const id of ['explorer', 'cles', 'restaurer', 'historique', 'selection', 'sources']) mesurer(id, ouvrir(id));
    // Fiche de la première haie clé (Haies clés, Grand public).
    ouvrir('cles').querySelector<HTMLButtonElement>('button.lien-objet')!.click();
    await attendre(() => !racine.querySelector<HTMLElement>('.fiche-flottante')!.hidden && /Liaisons coupées/u.test(racine.querySelector('.fiche-flottante')!.textContent ?? ''));
    await new Promise(r => setTimeout(r, 800));
    mesurer('fiche', racine.querySelector('.fiche-flottante')!);
    if (process.env['LISIBILITE_SORTIE']) writeFileSync(process.env['LISIBILITE_SORTIE'], JSON.stringify(rapport, null, 1));
    if (process.env['LISIBILITE_TEXTE']) writeFileSync(process.env['LISIBILITE_TEXTE'], textes.join('\n\n=====\n\n'));
    for (const [nom, r] of Object.entries(rapport)) if (['accueil', 'cles', 'restaurer', 'fiche'].includes(nom)) expect(r.codes, nom).toEqual([]);
  }, 90000);
});
