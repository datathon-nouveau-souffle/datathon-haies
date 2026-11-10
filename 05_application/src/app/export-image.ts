/**
 * Écran G — export image : aperçu, taille, titre, téléchargement PNG.
 * Mise en page sur un canevas, sans bibliothèque : carte visible (couches vectorielles seulement),
 * légende des couches actives, échelle, source et licence, année, mise en garde 2016.
 * Le fond IGN n’est jamais inclus (licence et requêtes externes).
 */
import { el } from '../shared/ui';

export interface EntreeImage { readonly libelle: string; readonly trait: { readonly couleur: string; readonly largeur: number; readonly tirets: number[] } | { readonly remplissage: string; readonly contour: string } }
export interface DonneesImage {
  readonly carte: HTMLCanvasElement;
  readonly titre: string;
  readonly legende: readonly EntreeImage[];
  /** Dégradé A1 si la coloration est active (paliers et bornes). */
  readonly rampe?: { readonly paliers: readonly string[]; readonly bornes: readonly string[]; readonly titre: string } | undefined;
  readonly echelle?: { readonly texte: string; readonly largeurPx: number; readonly largeurCartePx: number } | undefined;
  readonly source: string;
  readonly annee: number;
  readonly mentions: readonly string[];
}

export const TAILLES = { ecran: { libelle: '1600 × 1000 px', l: 1600, h: 1000 }, a4: { libelle: 'A4 paysage (150 dpi)', l: 1754, h: 1240 } } as const;
export type Taille = keyof typeof TAILLES;

const TEXTE = '#24312e', SECONDAIRE = '#5b6761', BORD = '#d9dfda';

/** Mise en page : titre en haut, carte à gauche, légende à droite, pied avec échelle, source et réserves. */
export function composerImage(d: DonneesImage, taille: Taille): HTMLCanvasElement {
  const { l, h } = TAILLES[taille];
  const c = document.createElement('canvas');
  c.width = l; c.height = h;
  const x = c.getContext('2d')!;
  const police = (px: number, gras = false): string => `${gras ? '600 ' : ''}${px}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, l, h);
  const marge = Math.round(l * 0.03), colonne = Math.round(l * 0.22), pied = Math.round(h * 0.12), haut = Math.round(h * 0.08);

  x.fillStyle = TEXTE; x.font = police(Math.round(h * 0.032), true); x.textBaseline = 'top';
  x.fillText(d.titre, marge, marge, l - 2 * marge);

  // Carte « contenue » dans sa zone, cadre fin.
  const zone = { x: marge, y: marge + haut, l: l - 3 * marge - colonne, h: h - 2 * marge - haut - pied };
  const ech = Math.min(zone.l / d.carte.width, zone.h / d.carte.height);
  const cl = d.carte.width * ech, ch = d.carte.height * ech;
  const cx = zone.x + (zone.l - cl) / 2, cy = zone.y + (zone.h - ch) / 2;
  x.drawImage(d.carte, cx, cy, cl, ch);
  x.strokeStyle = BORD; x.lineWidth = 1; x.strokeRect(cx + 0.5, cy + 0.5, cl - 1, ch - 1);

  // Légende.
  let ly = zone.y;
  const lx = l - marge - colonne, corps = Math.round(h * 0.017);
  x.font = police(Math.round(h * 0.02), true); x.fillStyle = TEXTE; x.fillText('Légende', lx, ly); ly += Math.round(h * 0.035);
  x.font = police(corps);
  for (const e of d.legende) {
    const milieu = ly + corps / 2;
    if ('remplissage' in e.trait) {
      x.fillStyle = e.trait.remplissage; x.strokeStyle = e.trait.contour; x.lineWidth = 1.5;
      x.fillRect(lx, milieu - 8, 36, 16); x.strokeRect(lx, milieu - 8, 36, 16);
    } else {
      x.strokeStyle = e.trait.couleur; x.lineWidth = Math.max(1.5, e.trait.largeur * 1.5); x.setLineDash(e.trait.tirets.map(t => t * 1.5));
      x.beginPath(); x.moveTo(lx, milieu); x.lineTo(lx + 36, milieu); x.stroke(); x.setLineDash([]);
    }
    x.fillStyle = TEXTE; x.fillText(e.libelle, lx + 48, ly, colonne - 48);
    ly += Math.round(corps * 1.9);
  }
  if (d.rampe) {
    ly += corps;
    x.font = police(corps, true); x.fillText(d.rampe.titre, lx, ly, colonne); ly += Math.round(corps * 1.7);
    const g = x.createLinearGradient(lx, 0, lx + colonne, 0);
    d.rampe.paliers.forEach((p, i) => g.addColorStop(i / (d.rampe!.paliers.length - 1), p));
    x.fillStyle = g; x.fillRect(lx, ly, colonne, 14); ly += 20;
    x.font = police(corps); x.fillStyle = TEXTE;
    const [a, b, z] = d.rampe.bornes;
    x.textAlign = 'left'; x.fillText(a ?? '', lx, ly); x.textAlign = 'center'; x.fillText(b ?? '', lx + colonne / 2, ly); x.textAlign = 'right'; x.fillText(z ?? '', lx + colonne, ly); x.textAlign = 'left';
  }

  // Pied : échelle, source, année et réserves.
  let py = h - marge - pied + Math.round(pied * 0.12);
  if (d.echelle && d.echelle.largeurCartePx > 0) {
    const longueur = d.echelle.largeurPx * (cl / d.echelle.largeurCartePx);
    x.strokeStyle = TEXTE; x.lineWidth = 2; x.beginPath(); x.moveTo(marge, py + 10); x.lineTo(marge, py + 16); x.lineTo(marge + longueur, py + 16); x.lineTo(marge + longueur, py + 10); x.stroke();
    x.font = police(corps); x.fillStyle = TEXTE; x.fillText(d.echelle.texte, marge + longueur + 10, py + 4);
  }
  py += Math.round(corps * 2);
  x.font = police(corps); x.fillStyle = SECONDAIRE;
  for (const ligne of [`Source : ${d.source}. Référence ${d.annee}.`, ...d.mentions]) { x.fillText(ligne, marge, py, l - 2 * marge); py += Math.round(corps * 1.5); }
  return c;
}

/** Fenêtre modale : aperçu à gauche, options à droite. `preparer` renvoie les données à l’ouverture (carte visible à cet instant). */
export function boutonExportImage(preparer: () => DonneesImage | null): HTMLElement {
  const ouvrir = el('button', { type: 'button', class: 'bouton' }, 'Préparer une image de la carte…');
  const message = el('p', { class: 'aide', role: 'status' });
  const apercu = el('img', { class: 'apercu-image', alt: 'Aperçu de l’image exportée' });
  const titre = el('input', { type: 'text', 'aria-label': 'Titre de l’image' });
  const tailles = el('fieldset', { class: 'choix-fond' }, el('legend', {}, 'Taille'),
    ...(Object.keys(TAILLES) as Taille[]).map((k, i) => el('label', { class: 'case' }, el('input', { type: 'radio', name: 'taille-image', value: k, checked: i === 0 ? true : undefined }), TAILLES[k].libelle)));
  const telecharger = el('button', { type: 'button', class: 'bouton bouton--principal' }, 'Télécharger (PNG)');
  const fermer = el('button', { type: 'button', class: 'bouton' }, 'Fermer');
  const dialogue = el('dialog', { class: 'dialogue-image', 'aria-labelledby': 'titre-image' },
    el('h2', { id: 'titre-image' }, 'Exporter une image de la carte'),
    el('div', { class: 'dialogue-corps' }, apercu,
      el('div', { class: 'dialogue-options' }, el('label', {}, 'Titre', titre), tailles,
        el('p', { class: 'aide' }, 'Contenu : la carte visible à l’ouverture. Le fond IGN n’est jamais inclus.'),
        el('div', { class: 'rangee' }, telecharger, fermer))));
  let donnees: DonneesImage | null = null;
  const taille = (): Taille => (tailles.querySelector<HTMLInputElement>('input:checked')?.value ?? 'ecran') as Taille;
  const rendre = (): HTMLCanvasElement | null => donnees ? composerImage({ ...donnees, titre: titre.value || donnees.titre }, taille()) : null;
  const actualiser = (): void => { const c = rendre(); if (c) apercu.src = c.toDataURL('image/png'); };
  ouvrir.addEventListener('click', () => {
    donnees = preparer();
    if (!donnees) { message.textContent = 'Carte pas encore prête : réessayez dans un instant.'; return; }
    message.textContent = '';
    titre.value = donnees.titre;
    actualiser();
    if (!dialogue.isConnected) document.body.append(dialogue);
    dialogue.showModal();
    titre.focus();
  });
  titre.addEventListener('input', actualiser);
  tailles.addEventListener('change', actualiser);
  telecharger.addEventListener('click', () => {
    const c = rendre(); if (!c) return;
    c.toBlob(b => {
      if (!b) return;
      const url = URL.createObjectURL(b);
      const lien = el('a', { href: url, download: `haies-carte-${taille()}.png` });
      document.body.append(lien); lien.click(); lien.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    }, 'image/png');
  });
  fermer.addEventListener('click', () => dialogue.close());
  dialogue.addEventListener('close', () => ouvrir.focus());
  return el('section', { class: 'export-image', 'aria-labelledby': 'titre-export-image' }, el('h3', { id: 'titre-export-image' }, 'Image de la carte'), ouvrir, message);
}
