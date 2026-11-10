// @vitest-environment node
/** Contrastes WCAG 2.x mesurés sur les valeurs réelles de tokens.css (aucun chiffre annoncé sans mesure). */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../../src/styles/tokens.css', import.meta.url), 'utf8');
const tokens = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(m => [m[1]!, m[2]!.toLowerCase()]));

const lum = (hex: string): number => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
export const contraste = (a: string, b: string): number => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};
const t = (nom: string): string => {
  const v = tokens[nom];
  if (!v) throw new Error(`token ${nom} absent`);
  return v;
};

// [premier plan, fond, seuil, usage]
const PAIRES: [string, string, number, string][] = [
  ['color-text', 'color-background', 4.5, 'texte courant sur fond'],
  ['color-text', 'color-surface', 4.5, 'texte courant sur panneau'],
  ['color-text', 'color-accent-soft', 4.5, 'texte sur élément sélectionné'],
  ['color-text-secondary', 'color-surface', 4.5, 'texte secondaire sur panneau'],
  ['color-text-secondary', 'color-background', 4.5, 'texte secondaire sur fond'],
  ['color-text-secondary', 'color-accent-soft', 4.5, 'onglet inactif / aide sur sélection'],
  ['color-accent', 'color-surface', 4.5, 'bouton secondaire, lien'],
  ['color-accent', 'color-accent-soft', 4.5, 'bouton au survol'],
  ['color-accent-strong', 'color-surface', 4.5, 'lien au survol'],
  ['color-on-accent', 'color-accent', 4.5, 'bouton principal'],
  ['color-on-accent', 'color-accent-strong', 4.5, 'bouton principal au survol'],
  ['color-warning', 'color-surface', 4.5, 'avertissement sur panneau'],
  ['color-warning', 'color-warning-soft', 4.5, 'bannière fictive, titre d’erreur'],
  ['color-text', 'color-warning-soft', 4.5, 'texte d’erreur'],
  ['color-control-border', 'color-surface', 3, 'bord de contrôle (1.4.11)'],
  ['color-control-border', 'color-background', 3, 'bord de contrôle sur fond'],
  ['color-accent', 'color-surface', 3, 'anneau de focus sur panneau'],
  ['color-accent', 'color-background', 3, 'anneau de focus sur fond'],
  ['map-haie', 'color-background', 3, 'trait de haie sur fond de carte'],
  ['map-candidat', 'color-background', 3, 'tirets de candidat'],
  ['map-chemin', 'color-background', 3, 'pointillés de chemin'],
  ['map-priorite', 'color-background', 3, 'haie mise en évidence (F09)'],
  ['map-priorite', 'map-bois', 1.5, 'haie mise en évidence au contact d’un bois'],
  ['color-water', 'color-background', 3, 'cours d’eau'],
  // Refonte option B : éléments graphiques de carte (1.4.11) sur le fond et sur le blanc de l’export
  ['map-haie', 'color-surface', 3, 'trait de haie sur fond blanc (export)'],
  ['map-cle-faible', 'color-background', 3, 'haie clé, classe faible (3 px)'],
  ['map-cle-forte', 'color-background', 3, 'haie clé, classe forte (6 px)'],
  ['map-bois-contour', 'color-background', 3, 'contour de boisement'],
  ['map-candidat', 'color-surface', 3, 'tirets de candidat sur fond blanc'],
  ['map-selection', 'color-background', 3, 'haie ouverte dans la fiche'],
  ['map-maille-partielle', 'color-background', 3, 'contour de maille de bord'],
  ['map-diff-non-calcule', 'color-surface', 3, 'points « non calculé » des différences'],
  ['map-densite-5', 'color-background', 3, 'classe de densité la plus forte'],
  ['map-rampe-1', 'color-background', 3, 'A1 : palier le plus clair de la rampe'],
  ['map-rampe-1', 'color-surface', 3, 'A1 : palier clair sur blanc (export)'],
  ['map-rampe-5', 'color-background', 3, 'A1 : palier le plus foncé'],
  ['map-non-calcule', 'color-background', 3, 'A1 : non calculé (tirets)'],
];

describe('contrastes des tokens', () => {
  for (const [avant, fond, seuil, usage] of PAIRES) {
    it(`${usage} : ${avant} / ${fond} ≥ ${seuil}:1`, () => {
      expect(contraste(t(avant), t(fond))).toBeGreaterThanOrEqual(seuil);
    });
  }
  it('séparateur pâle : décoratif seulement (< 3:1 assumé, jamais seul repère d’un contrôle)', () => {
    expect(contraste(t('color-border'), t('color-surface'))).toBeLessThan(3);
  });
});
