/**
 * Vues de démo (écran F) : quatre raccourcis pour tenir la démonstration de 90 secondes.
 * Chaque vue dit ce qu’elle a changé et rappelle ce qui reste inchangé. Une vue dont les données
 * manquent est désactivée avec sa raison, jamais simulée.
 */
import type { PaquetDonnees } from '../core/contracts/modele';
import { el } from '../shared/ui';
import { nomCourt } from '../shared/format/noms';
import { normaliser } from '../features/f02';
import { indexPriorites, resumer } from '../features/f09';

export interface ActionsVues {
  pilote(): void;
  commune(code: string): void;
  haie(id: string): void;
  /** `message` : texte à afficher si le changement d’année réussit (posé avant la reconstruction des panneaux). */
  annee(annee: number, message: string): Promise<boolean>;
  /** Vrai si des filtres de liste sont actifs au moment du clic. */
  filtresActifs(): boolean;
  /** Conserve le dernier message pour la prochaine reconstruction du panneau. */
  memoriser(texte: string): void;
}

interface Vue { readonly titre: string; readonly detail: string; readonly indisponible?: string; readonly agir: () => Promise<string> | string }

export function vuesDemo(p: PaquetDonnees, actions: ActionsVues, messageInitial = '', communeDemo = 'Almenêches'): HTMLElement {
  const message = el('p', { class: 'vues-message', role: 'status' }, messageInitial);
  const rappel = (): string => actions.filtresActifs() ? 'Vos filtres restent actifs ; la sélection est inchangée.' : 'Filtres et sélection inchangés.';

  const communes = p.extensions.communes.etat === 'disponible' ? p.extensions.communes.donnees.features : [];
  const commune = communes.find(c => normaliser(c.properties.nom) === normaliser(communeDemo));
  const index = indexPriorites(p);
  const premiere = index ? resumer(index, p.troncons.map(t => t.properties.id), 1).premiers[0] : undefined;
  const chronologie = p.extensions.chronologie.etat === 'disponible' ? p.extensions.chronologie.donnees : null;
  const a1947 = chronologie?.etats.some(e => e.annee === 1947) ?? false;

  const vues: Vue[] = [
    { titre: 'Pilote entier', detail: `${p.troncons.length.toLocaleString('fr-FR')} tronçons`, agir: () => { actions.pilote(); return `Vue : pilote entier. ${rappel()}`; } },
    commune
      ? { titre: commune.properties.nom, detail: `Commune ${commune.properties.code}`, agir: () => { actions.commune(commune.properties.code); return `Vue : ${commune.properties.nom}, chiffres de la commune. ${rappel()}`; } }
      : { titre: communeDemo, detail: 'Commune', indisponible: `${communeDemo} n’est pas dans les communes de ces données.`, agir: () => '' },
    premiere
      ? { titre: 'Haie n° 1', detail: `${nomCourt(premiere.source_uid)}, rang ${premiere.rang}`, agir: () => { actions.haie(premiere.source_uid); return `Vue : ${nomCourt(premiere.source_uid)}, première du classement des haies clés. ${rappel()}`; } }
      : { titre: 'Haie n° 1', detail: 'Classement', indisponible: 'Classement des haies clés indisponible pour ces données.', agir: () => '' },
    a1947
      ? { titre: '1947 contre 2016', detail: 'Anciens clichés', agir: async () => {
          const ok = 'Vue : clichés de 1947. Changer d’année annule la fiche, le secteur et les filtres (les identifiants diffèrent entre années). Pour revenir : Historique, « Référence — 2016 ».';
          return (await actions.annee(1947, ok)) ? ok : 'Millésime 1947 indisponible : la vue précédente est conservée.';
        } }
      : { titre: '1947 contre 2016', detail: 'Anciens clichés', indisponible: 'Clichés de 1947 absents de ces données.', agir: () => '' },
  ];

  const grille = el('div', { class: 'vues-grille' }, ...vues.map(v => {
    const b = el('button', { type: 'button', class: 'vue-demo', disabled: v.indisponible ? true : undefined, title: v.indisponible },
      el('span', { class: 'vue-titre' }, v.titre), el('span', { class: 'vue-detail' }, v.indisponible ? 'indisponible' : v.detail));
    b.addEventListener('click', async () => { message.textContent = ''; const texte = await v.agir(); message.textContent = texte; actions.memoriser(texte); });
    return b;
  }));
  return el('section', { class: 'vues-demo', 'aria-labelledby': 'titre-vues' }, el('h3', { id: 'titre-vues' }, 'Vues de démo'), grille, message);
}
