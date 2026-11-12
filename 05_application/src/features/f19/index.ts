import type { PaquetDonnees } from '../../core/contracts/modele';
import type { EtatApplication } from '../../core/state/etat';
import { chargerIndice, chargerScores, classesActives, changementsScores, reessaisScores } from '../../core/data/indices';
import { el, bouton } from '../../shared/ui';
import { creerRapport, porteeRapport, rapportCsv, rapportJson } from './rapport';
import { rapportHtml } from './impression';

export function telecharger(contenu: string, type: string, nom: string): void {
  const url = URL.createObjectURL(new Blob([contenu], { type }));
  const lien = el('a', { href: url, download: nom });
  document.body.append(lien); lien.click(); lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function panneauExport(p: PaquetDonnees, lire: () => EtatApplication) {
  const choix = el('select', { 'aria-label': 'Portée de l’export' }, el('option', { value: 'selection' }, 'Ma sélection'), el('option', { value: 'filtered' }, 'Résultats filtrés'));
  const compte = el('p', { class: 'compte-export', role: 'status' });
  const retour = el('p', { class: 'message-export', role: 'status' });
  const panneau = el('details', { class: 'exports' }, el('summary', {}, 'Exporter / imprimer'), el('label', {}, 'Portée', choix), compte,
    el('p', { class: 'aide' }, 'Ma sélection conserve aussi les objets masqués par les filtres et les scénarios choisis. Résultats filtrés exporte toutes les haies correspondantes, sur toutes les pages. CSV : valeurs exactes, null signalé ; JSON : géométries et valeurs sources.'));
  const eligibilite = p.version.millesime === 2016 && !p.fictif;
  let resume: ReadonlyMap<string, number | null> | undefined;
  const boutons: HTMLButtonElement[] = [];
  const action = (libelle: string, format: 'csv' | 'json' | 'html' | 'print'): HTMLButtonElement => {
    const b = bouton({ libelle, surClic: () => {
      boutons.forEach(x => x.disabled = true);
      retour.textContent = 'Préparation de l’export…';
      // Rend le statut visible avant la sérialisation d’un catalogue complet.
      const mode = choix.value === 'selection' ? 'selection' : 'filtered';
      const etat = lire();
      const classes = [...classesActives];
      requestAnimationFrame(() => setTimeout(async () => {
        try {
          const indice = eligibilite ? await chargerIndice().catch(() => null) : null;
          const r = creerRapport(p, etat, mode, undefined, indice, classes, resume);
          if (format === 'print') {
            const dialog = el('dialog', { class: 'fiche-export-dialog', 'aria-label': 'Fiche imprimable' });
            const cadre = el('iframe', { title: 'Fiche imprimable de la portée exportée', sandbox: 'allow-same-origin allow-modals' });
            cadre.srcdoc = rapportHtml(r);
            const imprimer = bouton({ libelle: 'Imprimer / enregistrer en PDF', surClic: () => cadre.contentWindow?.print() });
            imprimer.disabled = true;
            cadre.addEventListener('load', () => { imprimer.disabled = false; });
            const fermer = bouton({ libelle: 'Fermer la fiche imprimable', surClic: () => dialog.close() });
            dialog.append(el('div', { class: 'actions' }, imprimer, fermer), cadre);
            dialog.addEventListener('close', () => { dialog.remove(); b.focus(); });
            document.body.append(dialog); dialog.showModal(); fermer.focus();
          } else {
            const texte = format === 'json' ? rapportJson(r) : format === 'csv' ? rapportCsv(r) : rapportHtml(r);
            telecharger(texte, { json: 'application/json', csv: 'text/csv;charset=utf-8', html: 'text/html;charset=utf-8' }[format], `haies-${p.version.millesime}-${mode}${p.fictif ? '-fictif' : ''}.${format}`);
          }
          retour.textContent = `Export préparé : ${r.objets.length} objet(s), ${r.scenarios.length} scénario(s).${p.fictif ? ' Données fictives.' : ''}${eligibilite && !indice ? ' Détail de l’indice indisponible.' : ''}`;
        } catch {
          retour.textContent = 'Export impossible. Réessayez avec une portée plus petite ou rechargez le paquet.';
        } finally { boutons.forEach(x => x.disabled = false); }
      }, 0));
    } });
    boutons.push(b); return b;
  };
  panneau.append(el('div', { class: 'actions-export' }, action('Télécharger le CSV', 'csv'), action('Télécharger le JSON', 'json'), action('Télécharger la fiche HTML', 'html'), action('Préparer l’impression', 'print')), retour);
  const actualiser = (): void => {
    const s = porteeRapport(lire(), choix.value === 'selection' ? 'selection' : 'filtered', null, [...classesActives], resume);
    compte.textContent = `${s?.ids.length ?? 0} objet(s), ${s?.scenariosIds.length ?? 0} scénario(s).${s && (s.idsInconnus.length || s.scenariosInconnus.length) ? ` Références absentes conservées dans le rapport : ${s.idsInconnus.length + s.scenariosInconnus.length}.` : ''}`;
  };
  choix.addEventListener('change', actualiser);
  const surClasses = (): void => {
    if (panneau.isConnected) actualiser();
    else changementsScores.removeEventListener('change', surClasses);
  };
  const lireResume = (): void => {
    void chargerScores().then(valeur => { resume = valeur; actualiser(); }).catch(() => actualiser());
  };
  if (eligibilite) {
    changementsScores.addEventListener('change', surClasses);
    const reessayer = (): void => {
      if (panneau.isConnected) lireResume();
      else reessaisScores.removeEventListener('retry', reessayer);
    };
    reessaisScores.addEventListener('retry', reessayer);
    lireResume();
  }
  actualiser();
  return { element: panneau, actualiser };
}
