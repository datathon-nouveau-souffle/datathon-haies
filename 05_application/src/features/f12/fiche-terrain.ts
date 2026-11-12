import type { PaquetDonnees } from '../../core/contracts/modele';
import type { Candidat, FichierCandidats } from '../../core/contracts/v0_3';
import { longueur, nombre } from '../../shared/format/nombres';
import { bouton, el } from '../../shared/ui';
import { telecharger } from '../f19';

const CONTROLES = [
  'Présence ou absence de la haie sur le tracé',
  'Continuité aux deux extrémités',
  'Obstacles et conditions de franchissement',
  'Accès et conditions de visite',
  'Maîtrise foncière et accords à vérifier',
];

/** `grandPublic` : l’écran n’affiche que la haie, sa longueur et le gain ; identifiant, source et hypothèse restent dans la fiche téléchargée. */
export function ficheTerrain(p: PaquetDonnees, f: FichierCandidats, c: Candidat, grandPublic = false): HTMLElement {
  const details = el('details', { class: 'fiche-terrain' }, el('summary', {}, 'Préparer la visite terrain'));
  details.addEventListener('toggle', () => {
    if (!details.open || details.childElementCount > 1) return;
    const gain = c.gain_paires === null ? 'Non calculé' : `${nombre(c.gain_paires, 0)} liaison(s) entre bois`;
    const publiques: [string, string][] = [
      ['Haie présente sur la carte de', String(c.source_annee)],
      ['Longueur', longueur(c.longueur_m) ?? 'Non calculée'],
      ['Liaisons entre bois rétablies (simulation)', gain],
    ];
    const donnees: [string, string][] = [
      ['Identifiant du candidat', c.id],
      ['Source du tracé', `${c.source_uid} · cliché ${c.source_annee}`],
      ['Réseau de référence', `${p.metadata.source} · ${f.millesime_reference}`],
      ['Longueur', longueur(c.longueur_m) ?? 'Non calculée'],
      ['Gain structurel simulé', c.gain_paires === null ? 'Non calculé' : `${nombre(c.gain_paires, 0)} paire(s) de boisements reliée(s)`],
      ['Hypothèse', `Rétablissement isolé du tracé historique. Couverture calculée à ${longueur(f.parametres.tolerance_m)} près, avec un seuil strict de ${nombre(100 * f.parametres.seuil_couverture, 0)} %.`],
    ];
    const attributs = (complet = true) => el('dl', { class: 'fiche-attributs' }, ...(complet ? donnees : publiques).flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]));
    const limite = 'Le gain décrit le réseau simulé. Vérifiez sur place l’état actuel, les obstacles et la faisabilité.';
    const motif = el('textarea', { rows: '2' });
    const observations = el('textarea', { rows: '3' });
    const controles = CONTROLES.map(libelle => ({
      libelle,
      choix: el('select', {}, ...['À vérifier', 'Vérifié', 'Obstacle ou doute'].map(v => el('option', { value: v }, v))),
    }));
    const statut = el('p', { role: 'status' });
    const exporter = bouton({ libelle: 'Télécharger la fiche terrain', surClic: () => {
      const corps = el('main', {}, el('h1', {}, 'Fiche de visite terrain'), attributs(), el('p', {}, limite),
        el('h2', {}, 'Motif de sélection'), el('p', {}, motif.value.trim() || 'À renseigner'),
        el('h2', {}, 'Points à vérifier'), el('ul', {}, ...controles.map(({ libelle, choix }) => el('li', {}, `${libelle} — ${choix.value}`))),
        el('h2', {}, 'Observations'), el('p', {}, observations.value.trim() || 'À renseigner'));
      const document = `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fiche de visite terrain</title><style>body{font:16px system-ui;max-width:48rem;margin:2rem auto;padding:0 1rem}dt{font-weight:650}dd{margin:0 0 .5rem;overflow-wrap:anywhere}p{white-space:pre-wrap}li{margin-block:.4rem}@media print{body{margin:0}}</style>${corps.outerHTML}</html>`;
      telecharger(document, 'text/html;charset=utf-8', `fiche-terrain-${c.id.replace(/[^a-zA-Z0-9_-]/g, '-')}.html`);
      statut.textContent = 'Fiche terrain téléchargée.';
    } });
    details.append(attributs(!grandPublic), el('p', { class: 'aide' }, grandPublic ? 'Vérifiez sur place l’état actuel, les obstacles et la faisabilité.' : limite),
      el('label', {}, 'Motif de sélection', motif),
      el('fieldset', {}, el('legend', {}, 'Points à vérifier'), ...controles.map(({ libelle, choix }) => el('label', {}, libelle, choix))),
      el('label', {}, 'Observations', observations),
      el('p', { class: 'aide' }, 'Téléchargez la fiche pour conserver votre saisie.'), exporter, statut);
  });
  return details;
}
