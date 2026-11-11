import { ficheTerrain } from '../f12/fiche-terrain';
import { perimetres } from '../../core/data/perimetres';
// F13 — Scénario précalculé de restauration (docs/mvp/features/F13.md).
// Lit `scenarios.json` v0.2 validé : l'interface n'invente aucun gain à partir du dessin.
// Bascule référence / avec la liaison sans muter le paquet ; seuls les scénarios de restauration
// sont proposés (le retrait public F11 est exclu du périmètre).
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { Scenario } from '../../core/contracts/v0_2';
import type { ScenarioAffichable } from '../../core/contracts/restaurations';
import type { VueScenario } from '../../core/state/etat';
import { compte, longueur, nombre } from '../../shared/format/nombres';
import { bouton, el } from '../../shared/ui';
import { LIBELLES_STATUT_SCENARIO, entreesFonction } from '../f22';

/** Scénarios affichables : restauration seulement ; ordre du producteur conservé. */
export const scenariosRestauration = (p: PaquetDonnees): readonly ScenarioAffichable[] => p.scenarios.filter(s => s.type === 'restauration');

/** null → « non calculé » ; 0 → « 0 (calculé) » ; jamais de substitution. */
export function valeurIndicateur(v: number | null, unite: string | null): string {
  if (v === null) return 'non calculé';
  const u = unite === 'paires_bois' ? ' paires de bois' : unite && unite !== 'sans_unite' ? ` ${unite}` : '';
  return v === 0 ? `0 (calculé)${u}` : `${nombre(v, 3)}${u}`;
}

/** Variation avant → après, seulement si les deux valeurs sont calculées. */
export function variationTexte(s: Scenario): string | null {
  if (s.indicateur_avant === null || s.indicateur_apres === null) return null;
  const d = s.indicateur_apres - s.indicateur_avant;
  const rel = s.indicateur_avant !== 0 ? ` (${d >= 0 ? '+' : ''}${nombre((100 * d) / s.indicateur_avant, 1)} %)` : '';
  return `${d >= 0 ? '+' : ''}${nombre(d, 3)}${rel}`;
}

export interface ActionsScenarios {
  readonly choisir: (id: string | null) => void;
  readonly vue: (v: VueScenario) => void;
  readonly ouvrir: (id: string) => void;
  readonly ajouterSelection: (id: string) => void;
}

export function panneauScenarios(p: PaquetDonnees, actif: { readonly id: string | null; readonly vue: VueScenario }, dansSelection: readonly string[], ouvert: boolean, actions: ActionsScenarios): HTMLElement {
  const details = el('details', { class: 'scenarios' }, el('summary', {}, 'Scénarios de restauration'));
  details.open = ouvert || actif.id !== null;
  const liste = scenariosRestauration(p);
  const retraits = p.scenarios.length - liste.length;
  if (!liste.length) {
    const e = entreesFonction(p, 'F13');
    details.append(
      el('p', { class: 'aide' }, e.etat === 'disponibles' ? 'Aucun scénario de restauration dans ce paquet.' : e.raison),
      el('p', { class: 'aide' }, 'Les scénarios sont calculés hors de l’application (copie du réseau, ajout de la liaison, même indicateur avant/après). Sur le pilote, ils attendent les liaisons candidates réelles (socle historique EPSG:2154).'),
    );
    return details;
  }
  const ind = p.metadata.indicateur;
  const choix = el('select', { 'aria-label': 'Choisir un scénario de restauration' },
    el('option', { value: '' }, 'Choisir un scénario…'),
    ...liste.map(s => el('option', { value: s.id }, `${s.id} — ${longueur(s.longueur_m)}`)));
  choix.value = actif.id ?? '';
  choix.addEventListener('change', () => actions.choisir(choix.value || null));
  const enfants: (Node | null)[] = [
    el('p', {}, 'Voir ce que changerait, dans le réseau de référence, la restauration d’une liaison candidate. Valeurs précalculées hors de l’application, avec le même indicateur avant et après.'),
    choix,
  ];
  const s = actif.id ? liste.find(x => x.id === actif.id) ?? null : null;
  if (s) {
    const avant = bouton({ libelle: 'Référence', presse: actif.vue === 'avant', surClic: () => actions.vue('avant') });
    const apres = bouton({ libelle: 'Avec la liaison', presse: actif.vue === 'apres', surClic: () => actions.vue('apres') });
    const variation = variationTexte(s);
    const dl = el('dl', { class: 'fiche-attributs' });
    const lignes: [string, string][] = [
      ['Statut', LIBELLES_STATUT_SCENARIO[s.statut]],
      [s.candidat ? 'Tracé historique ajouté' : 'Tronçons ajoutés', s.candidat ? `${s.candidat.source_uid} (${s.candidat.source_annee})` : compte(s.troncons_ids.length, 'tronçon')],
      ['Longueur ajoutée', longueur(s.longueur_m) ?? '—'],
      [`${s.metric_id ? 'Paires de bois reliées' : ind?.libelle ?? ind?.id ?? 'Indicateur'} — référence`, valeurIndicateur(s.indicateur_avant, s.unite)],
      [`${s.metric_id ? 'Paires de bois reliées' : ind?.libelle ?? ind?.id ?? 'Indicateur'} — avec la liaison`, valeurIndicateur(s.indicateur_apres, s.unite)],
      ['Variation', variation ?? 'non calculée (une des deux valeurs manque)'],
    ];
    for (const [t, d] of lignes) dl.append(el('dt', {}, t), el('dd', { translate: 'no' }, d));
    const ajoutes = el('ul', { class: 'liste-ajouts' }, ...s.troncons_ids.map(id =>
      el('li', {}, el('button', { type: 'button', class: 'lien-objet', 'data-id': id }, id))));
    ajoutes.addEventListener('click', ev => {
      const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button.lien-objet');
      if (b?.dataset['id']) actions.ouvrir(b.dataset['id']);
    });
    const ext = p.extensions.candidats;
    const candidat = ext.etat === 'disponible' && s.candidat
      ? ext.donnees.candidats.find(c => c.id === s.candidat?.id) : undefined;
    const dejaSelection = dansSelection.includes(s.id);
    enfants.push(
    el('p', {class:'aide perimetre-calcul'}, perimetres(p).reseau),
      el('div', { class: 'rangee bascule-scenario', role: 'group', 'aria-label': 'Afficher la référence ou le résultat' }, avant, apres),
      el('p', { class: 'etat-scenario', role: 'status' }, actif.vue === 'avant'
        ? `Référence ${p.version.millesime} : la liaison n’est pas dessinée.`
        : `Avec la liaison : ${s.candidat ? '1 liaison historique ajoutée' : compte(s.troncons_ids.length, 'tronçon ajouté', 'tronçons ajoutés')} en trait plein. Projection calculée, pas un état observé.`),
      dl,
      candidat && ext.etat === 'disponible' ? ficheTerrain(p, ext.donnees, candidat) : null,
      s.candidat ? el('p', { class: 'aide' }, 'La liaison conserve son identifiant historique ; elle ne fait pas partie des haies observées de 2016.') : el('h3', {}, 'Tronçons ajoutés'),
      ajoutes,
      el('div', { class: 'rangee' },
        bouton({ libelle: dejaSelection ? 'Scénario dans ma sélection' : 'Ajouter le scénario à ma sélection', presse: dejaSelection, surClic: () => { if (!dejaSelection) actions.ajouterSelection(s.id); } }),
        bouton({ libelle: 'Remettre à zéro', variante: 'discret', surClic: () => actions.choisir(null) })),
    );
  }
  enfants.push(
    el('p', {class:'aide perimetre-calcul'}, perimetres(p).reseau),
    p.fictif ? el('p', { class: 'aide' }, 'Scénarios fictifs de démonstration : aucun chiffre ne décrit le territoire réel.') : null,
    p.extensions.restaurations.etat === 'disponible' ? el('p', { class: 'aide' }, 'Scénarios réels : seules les liaisons à gain structurel positif sont proposées. Les gains nuls restent consultables parmi les candidats. Chaque scénario est isolé : ne pas additionner les gains. Tracé ancien à vérifier sur le terrain, référence 2016.') : null,
    el('p', { class: 'aide' }, 'Une seule référence et un seul jeu de paramètres pour avant et après. Une valeur calculée n’est pas un effet biologique validé.'),
    retraits > 0 ? el('p', { class: 'aide' }, `${compte(retraits, 'scénario')} de retrait non proposé${retraits > 1 ? 's' : ''} : la simulation publique de retrait (F11) est hors périmètre.`) : null,
  );
  details.append(...enfants.filter((n): n is Node => n !== null));
  return details;
}
