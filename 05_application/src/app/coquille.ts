import { panneauHorsLigne } from '../offline';
import { panneauExport } from '../features/f19';
import { panneauSensibilite } from '../features/f17';
/**
 * Coquille de l’application : disposition DESIGN.md branchée sur l’état partagé.
 * Étape 4 : carte (F01, via CarteInteractive), liste cliquable et fiche (F04), même identifiant partout.
 * Ouverte avec `?paquet=<dossier relatif>`.
 */
import type { PaquetDonnees } from '../core/contracts/modele';
import type { CarteInteractive, EtatFond, ModeCouleur } from '../core/contracts/ports';
import { ETATS_TRONCON, NATURES, type EtatTroncon, type Nature, type Troncon } from '../core/contracts/v0_2';
import type { EtatApplication } from '../core/state/etat';
import { creerMagasin, chargerDans, type Magasin } from '../core/state/magasin';
import { selectEmprise, selectFiltresActifs, selectObjetSelectionne, selectTronconsFiltres } from '../core/state/selecteurs';
import { creerPersistance } from '../core/storage/selection';
import { controlesFiltres } from '../features/f15';
import { selectionLocale } from '../features/f18';
import { panneauMailles } from '../features/f08';
import { explorationHistorique, noteHistoriqueExpert } from '../features/f07';
import { chargerPaquet } from '../core/data/charger';
import type { Chronologie } from '../core/contracts/v0_3';
import { chargerCoucheContexte } from '../features/f03';
import { panneauReseau, reseauAssocie } from '../features/f05';
import { chargerScores, classeScore, CLASSES_SCORE, LIBELLE_INDICE, scoreVisible, changementsScores, reessaisScores } from '../core/data/indices';
import { rechercheSecteur } from '../features/f02';
import { tableauSecteur, secteurDe } from '../features/f06';
import { brancherCarte } from '../features/f01';
import { construireFiche } from '../features/f04';
import { celluleLiaisons, effetDe, indexPriorites, panneauPriorites, resumeClesPublic } from '../features/f09';
import { panneauCandidats } from '../features/f12';
import { panneauScenarios, scenariosRestauration } from '../features/f13';
import { restaurationPublique } from '../features/f13/public';
import { sectionExplication } from '../features/f10';
import { FONCTIONS, entreesFonction, resumerChargement } from '../features/f22';
import { ancre, sourceDeCouche, vueSources, vueSourcesPublic } from '../features/f21';

const catalogueSource = (p: PaquetDonnees, genre: 'troncon' | 'boisement'): string | null =>
  sourceDeCouche(p, genre === 'boisement' ? 'boisements' : 'troncons')?.source_id ?? null;
import { compte, longueur, nombre } from '../shared/format/nombres';
import { banniereFictive, bouton, cases, champ, el, etatChargement, etatErreur, etatVide, legende, tableau, type Colonne } from '../shared/ui';
import { encadre, niveauxLecture, question } from '../shared/ui/lecture';
import { comparaisonHaies, nomHaie } from './comparaison-haies';
import { creerNavigation, type IdPanneau } from './navigation';

/** Au-delà, la liste invite à affiner la recherche (la virtualisation viendra avec F15). */
export const LIGNES_MAX = 200;

const LIBELLES_NATURE: Record<Nature, string> = { haie: 'Haies', CR: 'Croissillons', ZB: 'Haies devenues friches' };
const LIBELLES_ETAT: Record<EtatTroncon, string> = { existant: 'Existants', candidat_restauration: 'Candidats à restaurer' };
const MESSAGES_FOND: Record<EtatFond, string> = {
  inactif: 'Sans fond de carte : aucune requête externe.',
  chargement: 'Chargement du fond IGN…',
  affiche: 'Fond : Plan IGN v2.',
  indisponible: 'Fond IGN indisponible : les haies et boisements restent affichés.',
};

/** Refuse les adresses externes : seuls les dossiers du même site sont lus. */
export function sourceAutorisee(valeur: string, base: string): string | null {
  try {
    const u = new URL(valeur.endsWith('/') ? valeur : `${valeur}/`, base);
    return u.origin === new URL(base).origin ? u.href : null;
  } catch {
    return null;
  }
}

function vueDonnees(p: PaquetDonnees): HTMLElement {
  const r = resumerChargement({ etat: 'pret', paquet: p });
  const entrees = tableau(
    'Entrées disponibles par fonction (≠ fonction développée)',
    [
      { titre: 'Fonction', valeur: (f: (typeof FONCTIONS)[number]) => f, entete: true },
      { titre: 'Entrées', valeur: f => ({ disponibles: 'Disponibles', indisponibles: 'Indisponibles', en_erreur: 'En erreur' })[entreesFonction(p, f).etat] },
      { titre: 'Raison', valeur: f => { const e = entreesFonction(p, f); return e.etat === 'disponibles' ? '—' : e.raison; } },
    ],
    FONCTIONS,
  );
  entrees.querySelectorAll('tbody tr').forEach((tr, i) => tr.setAttribute('data-fonction', FONCTIONS[i]!));
  return el(
    'div',
    { class: 'provenance' },
    el('p', {}, r.detail),
    el('p', { class: 'aide' }, `Source : ${p.metadata.source}. Projection de calcul ${p.metadata.projection_calcul}. Paramètres ${p.version.parametres_hash.slice(0, 12)}…`),
    entrees,
    p.metadata.limites.length ? el('div', {}, el('h3', {}, 'Limites déclarées'), el('ul', { class: 'liste-problemes' }, ...p.metadata.limites.map(l => el('li', {}, l)))) : null,
    vueSources(p),
  );
}

let legendeOuverte = false;
function legendeCarte(p: PaquetDonnees, actifs: ReadonlySet<string>, basculer: (couche: string) => void): HTMLElement {
  const a = (pred: (t: Troncon) => boolean): boolean => p.troncons.some(pred);
  const contenu = legende('Légende de la carte', [
    { motif: 'haie', libelle: 'Haies', disponible: a(t => t.properties.nature === 'haie'), active: actifs.has('troncons'), surClic: () => basculer('troncons') },
    { motif: 'candidat', libelle: 'Liaisons candidates', disponible: a(t => t.properties.etat === 'candidat_restauration') || p.extensions.candidats.etat === 'disponible' && p.extensions.candidats.donnees.candidats.length > 0, active: actifs.has('candidats'), surClic: () => basculer('candidats') },
    { motif: 'chemin', libelle: 'Croissillons', disponible: a(t => t.properties.nature === 'CR'), raisonIndisponible: 'aucun dans ce millésime', active: actifs.has('croissillons'), surClic: () => basculer('croissillons') },
    { motif: 'bois', libelle: 'Boisements', disponible: p.boisements.length > 0, active: actifs.has('boisements'), surClic: () => basculer('boisements') },
    { motif: 'communes', libelle: 'Limites communales', disponible: p.extensions.communes.etat === 'disponible', active: actifs.has('communes'), surClic: () => basculer('communes') },
    { motif: 'route', libelle: 'Routes (contexte)', disponible: Boolean(p.manifeste?.fichiers.contexte), active: actifs.has('routes'), surClic: () => basculer('routes') },
    { motif: 'eau', libelle: 'Hydrographie (contexte)', disponible: Boolean(p.manifeste?.fichiers.contexte), active: actifs.has('hydrographie'), surClic: () => basculer('hydrographie') },
  ]);
  const panneau = el('details', {class:'legende-retractable'}, el('summary',{},'Légende des couches'),contenu) as HTMLDetailsElement;
  panneau.open = legendeOuverte;
  panneau.addEventListener('toggle',()=>{legendeOuverte=panneau.open;});
  return panneau;
}

export function mountCoquille(root: HTMLElement, valeur: string, base = location.href): void {
  const source = sourceAutorisee(valeur, base);
  const app = el('div', { class: 'app', 'data-vue': 'liste' });
  const banniere = el('div');
  const contexte = el('p', { class: 'contexte' }, 'Chargement…');
  const questionProjet = el('p', { class: 'question-projet' }, 'Quelles haies relient le plus les bois, et lesquelles restaurer ?');
  const boutonDemo = bouton({ libelle: 'Voir les haies clés', variante: 'principal', surClic: () => { carte?.definirModeCouleur?.('liaisons'); nav.ouvrir('cles', true); } });
  const entete = el('header', { class: 'entete' }, el('h1', {}, 'Haies du bocage'), contexte, questionProjet, boutonDemo);

  /** Panneau unique (navigation option B) ; le ResizeObserver de la carte suit les changements de largeur. */
  const nav = creerNavigation(id => { app.dataset['panneau'] = id ?? ''; if (id) app.dataset['premier'] = 'panneau'; });
  const defilement = el('div', { class: 'etat-global' }, etatChargement());
  nav.corps.prepend(defilement);
  nav.panneau.id = 'panneau';
  const lateral = nav.panneau;
  lateral.setAttribute('data-contenu', '');
  const pied = el('div', { class: 'pied barre-etat' });

  const conteneurCarte = el('div', { class: 'carte-leaflet', role: 'region', 'aria-label': 'Carte des haies et boisements (flèches pour déplacer, + et − pour zoomer)' });
  const etatFond = el('p', { class: 'etat-fond', role: 'status' }, MESSAGES_FOND.inactif);
  const boutonRecentrer = bouton({ libelle: 'Recentrer sur le pilote' });
  const boutonFond = bouton({ libelle: 'Fond IGN', presse: false });
  const puces = el('div', { class: 'puces-carte', 'aria-label': 'Mises en évidence actives', role: 'group' });
  const outils = el('div', { class: 'outils-carte' }, boutonRecentrer, boutonFond, puces);
  const messageCarte = el('div', { class: 'message-carte' });
  const zoneFiche = el('div', { class: 'zone-fiche' });
  // Mobile : la fiche plein écran garde un retour visible en haut (masqué sur bureau, où ✕ du pied suffit).
  const retourFiche = el('button', { type: 'button', class: 'fiche-retour' }, '← Retour');
  const fermerFicheVisible = bouton({libelle:'Fermer la fiche ✕',surClic:()=>fermerFiche()});
  const barreFiche = el('div',{class:'barre-fermeture-fiche'},fermerFicheVisible);
  const ficheFlottante = el('div', { class: 'fiche-flottante', hidden: true }, barreFiche, retourFiche, zoneFiche);
  const zoneCarte = el('section', { class: 'zone-carte', 'aria-label': 'Carte' }, conteneurCarte, outils, messageCarte, el('div', { class: 'pied-carte' }, pied, etatFond), ficheFlottante);

  const evitement = el('a', { class: 'lien-evitement', href: '#panneau' }, 'Aller au panneau');
  evitement.addEventListener('click', evenement => {
    evenement.preventDefault();
    if (!nav.actif()) nav.ouvrir('explorer');
    lateral.focus();
  });
  app.append(evitement, banniere, entete, el('div', { class: 'espace' }, nav.rail, lateral, zoneCarte));
  root.replaceChildren(app);

  let carte: CarteInteractive | null = null;
  /** Indicateur qui colore les haies (le sélecteur est dans la carte) ; le tri par défaut de la liste le suit. */
  let modeCouleur: ModeCouleur = 'note';
  let triChoisi: string | null = null;
  /** Scénario choisi avant la fin du chargement différé de la carte : tracé et cadrage réappliqués à sa création. */
  const appliquerScenarioCarte = (c: CarteInteractive): void => {
    const etat = m.lire();
    if (etat.chargement.etat !== 'pret' || !etat.scenario.id) return;
    const p = etat.chargement.paquet;
    const s = scenariosRestauration(p).find(x => x.id === etat.scenario.id);
    if (!s) return;
    c.afficherScenario?.(s.troncons_ids, etat.scenario.vue);
    const emprise = selectEmprise(p, s.troncons_ids);
    if (emprise) c.cadrer(emprise);
    if (s.candidat) c.afficherRestauration?.(s.candidat.geometry, etat.scenario.vue, true);
  };
  const petitEcran = (): boolean => matchMedia('(max-width: 760px)').matches;
  /** Mobile : la carte reste visible derrière la feuille ; montrer la carte = replier la feuille à mi-hauteur. */
  const montrerCarte = (): void => { if (petitEcran()) nav.agrandir(false); carte?.redimensionner(); };
  /** Focus sur le titre de la fiche une fois rendue. */
  const focusFiche = (): void => { requestAnimationFrame(() => zoneFiche.querySelector<HTMLElement>('.fiche-titre')?.focus()); };

  if (!source) {
    defilement.replaceChildren(etatErreur({ titre: 'Adresse refusée', message: 'Seuls les dossiers de ce site peuvent être ouverts. Indiquez une adresse relative, par exemple ?paquet=data/.' }));
    contexte.textContent = '';
    return;
  }

  const m: Magasin = creerMagasin();
    let recherche: HTMLInputElement | null = null;
  let zoneHaies: HTMLElement | null = null;
  let filtresListe: HTMLElement | null = null;
  let chiffres: HTMLElement | null = null;
  let paquetRendu: PaquetDonnees | null = null;
  let chronologie: Chronologie | null = null;
  let anneeHistorique = 0;
  let changement = 0;
  const persistance=creerPersistance();
  let paquetSelection:PaquetDonnees|null=null;
  let restauration=false;
  let messageStockage='';
  let zoneSelection:HTMLElement|null=null;
  let zoneFiltresAvances:HTMLElement|null=null;
  let basculerMaille: ((id:string)=>void)|null=null;
  let zonePriorites: HTMLElement | null = null;
  let evidenceActive = false;
  let zoneCandidats: HTMLElement | null = null;
  let evidenceCandidats = false;
  let candidatsActifs = false;
  let zoneScenarios: HTMLElement | null = null;
  let zoneClesPublic: HTMLElement | null = null;
  let zoneRestaurationPublique: HTMLElement | null = null;
  let actualiserExport: (() => void) | null = null;
  const couchesParDefaut = ['troncons', 'croissillons', 'boisements'];
  const couchesActives = new Set(couchesParDefaut);
  const messageCouche = el('p', { class: 'aide', role: 'status', hidden: true });
  const informerCouche = (texte: string): void => {
    messageCouche.hidden = !texte;
    messageCouche.textContent = texte;
  };
  const actualiserLegende = (): void => {
    if (!paquetRendu) return;
    const ancienne = zoneCarte.querySelector('.legende-bloc');
    const precedent = ancienne?.querySelector('details');
    if (precedent) legendeOuverte = precedent.open;
    const focus = Array.from(ancienne?.querySelectorAll('.legende-action') ?? []).findIndex(b => b === document.activeElement);
    const actifs = new Set(couchesActives);
    if (candidatsActifs) actifs.add('candidats');
    const nouvelle = legendeCarte(paquetRendu, actifs, basculerCouche);
    nouvelle.append(messageCouche);
    ancienne?.remove();
    zoneCarte.append(el('div', { class: 'legende-bloc' }, nouvelle));
    if (focus >= 0) nouvelle.querySelectorAll<HTMLButtonElement>('.legende-action')[focus]?.focus({ preventScroll: true });
  };
  const basculerCouche = async (id: string): Promise<void> => {
    const p = paquetRendu;
    if (!p || !carte) return;
    if (id === 'candidats') {
      candidatsActifs = !candidatsActifs;
      const ext = p.extensions.candidats;
      const cands = ext.etat === 'disponible' ? ext.donnees.candidats.map(c => ({ id: c.id, statut: c.statut, geometry: c.geometry })) : null;
      carte.afficherCandidats?.(candidatsActifs && cands ? cands : null, 'Liaisons candidates : anciens tracés à examiner, pas des disparitions prouvées.');
      actualiserLegende();
      return;
    }
    const active = !couchesActives.has(id);
    if (active) couchesActives.add(id);
    else couchesActives.delete(id);
    if (active && (id === 'routes' || id === 'hydrographie')) {
      actualiserLegende();
      informerCouche('Chargement de la couche…');
      const resultat = await chargerCoucheContexte(p, id);
      if (paquetRendu !== p || !couchesActives.has(id)) return;
      if (resultat.erreur) {
        couchesActives.delete(id);
        actualiserLegende();
        informerCouche(resultat.erreur);
        return;
      }
      carte?.fournirContexte?.(resultat.donnees);
    }
    carte?.activerCouche(id, active);
    actualiserLegende();
    informerCouche('');
  };
  /** D’où vient la fiche ouverte : y rendre le focus à la fermeture. */
  let declencheur: 'liste' | 'carte' | 'comparaison' = 'liste';
  const haiesComparees: string[] = [];
  let pageHaies = 0;
  let origineVoisine: string | null = null;
  let retourListe: (() => void) | null = null;

  const colonnes = (e: EtatApplication, p: PaquetDonnees): readonly Colonne<Troncon>[] => {
   const prio = indexPriorites(p);
   const secteur = e.secteur ? secteurDe(p, e.secteur) : null;
   // D01 : l’influence structurelle a sa propre colonne ; dpc reste lisible s’il est livré, jamais réutilisé.
   const influence: Colonne<Troncon>[] = prio ? [{ titre: 'Liaisons coupées si elle disparaît', valeur: t => celluleLiaisons(prio, t.properties.id), numerique: true }] : [];
   const dpc: Colonne<Troncon>[] = !prio || p.troncons.some(t => t.properties.dpc !== null) ? [{ titre: 'dPC', valeur: t => nombre(t.properties.dpc, 3), numerique: true }] : [];
   return [
    {
      titre: 'Haie',
      valeur: t => t.properties.id,
      entete: true,
      rendu: t =>
        el('button', { type: 'button', class: 'lien-objet', 'data-id': t.properties.id, title: t.properties.id, 'aria-current': t.properties.id === e.objetId ? 'true' : undefined }, !p.fictif ? nomHaie(t.properties.id) : t.properties.id),
    },
    { titre: 'Nature', valeur: t => t.properties.nature },
    ...(secteur ? [{ titre: 'Secteur sélectionné', valeur: () => secteur.nom } satisfies Colonne<Troncon>] : []),
    { titre: 'Longueur', valeur: t => longueur(t.properties.longueur_m), numerique: true },
    ...influence,
    ...dpc,
    {titre:'Sélection',valeur:t=>e.selectionPersonnelle.includes(t.properties.id)?'oui':'non',rendu:t=>bouton({libelle:`${e.selectionPersonnelle.includes(t.properties.id)?'Retirer':'Ajouter'} ${p.fictif?t.properties.id:nomHaie(t.properties.id)}`,surClic:()=>m.envoyer({type:e.selectionPersonnelle.includes(t.properties.id)?'selection/retiree':'selection/ajoutee',id:t.properties.id})})},
  ];
  };

  const listeHaies = (e: EtatApplication, p: PaquetDonnees): HTMLElement => {
    const filtres = selectTronconsFiltres(e);
    if (p.version.millesime === 2016 && !p.fictif) {
      const conteneur = el('div');
      const choix = el('select', {'aria-label':'Trier les haies'},
        el('option',{value:'desc'},'Note la plus élevée'),
        el('option',{value:'asc'},'Note la plus faible'),
        el('option',{value:'liaisons'},'Liaisons coupées : les plus nombreuses d’abord'),
        el('option',{value:'initial'},'Ordre habituel'));
      const resultat = el('div',{},el('p',{role:'status'},'Chargement des scores…'));
      const precedent = zoneHaies?.querySelector<HTMLDetailsElement>('.liste-haies-repliable');
      const liste = el('details', { class:'liste-haies-repliable' },
        el('summary', {}, 'Liste des haies'), resultat);
      liste.open = precedent?.open ?? false;
      choix.value = triChoisi ?? (modeCouleur === 'liaisons' ? 'liaisons' : 'desc');
      const comparaison = comparaisonHaies(p, haiesComparees, ids => {
        for (const id of ids) {
          if (!m.lire().selectionPersonnelle.includes(id)) m.envoyer({ type: 'selection/ajoutee', id });
        }
        zoneHaies?.querySelector<HTMLElement>('#titre-comparaison')?.focus();
      }, id => m.lire().selectionPersonnelle.includes(id), () => retourListe?.(), () => {
        if (petitEcran()) nav.agrandir(true);
      });
      const total = el('p', { class: 'aide', role: 'status' });
      const precedentPage = el('button', { type: 'button', class: 'bouton' }, 'Page précédente');
      const suivante = el('button', { type: 'button', class: 'bouton' }, 'Page suivante');
      const pageCourante = el('span', { tabindex: '-1' });
      const pages = el('nav', { class: 'comparaison-actions', hidden: true, 'aria-label': 'Pages de la liste des haies' },
        precedentPage, pageCourante, suivante);
      liste.insertBefore(pages, resultat);
      conteneur.append(comparaison.section, el('label',{},'Trier les haies ',choix), total, liste);
      void chargerScores().then(scores => {
        const rendre = (): void => {
          const tries = filtres.filter(t => scoreVisible(scores.get(t.properties.id)));
          if (choix.value === 'liaisons') {
            const prio = indexPriorites(p);
            const n = (id: string): number | null => { const v = prio?.parId.get(id); return v && v.valeur !== null ? v.paires_perdues : null; };
            tries.sort((a, b) => { const x = n(a.properties.id), y = n(b.properties.id); return x === y ? a.properties.id.localeCompare(b.properties.id) : x === null ? 1 : y === null ? -1 : y - x; });
          } else if(choix.value !== 'initial') tries.sort((a,b) => {
            const x=scores.get(a.properties.id),y=scores.get(b.properties.id);
            if(x == null) return y == null ? a.properties.id.localeCompare(b.properties.id) : 1;
            if(y == null) return -1;
            return (choix.value === 'asc' ? x-y : y-x) || a.properties.id.localeCompare(b.properties.id);
          });
          const scoreCol: Colonne<Troncon> = {
            titre: LIBELLE_INDICE,
            numerique: true,
            valeur: t => {
              const score = scores.get(t.properties.id);
              return score == null ? 'Non calculé' : CLASSES_SCORE[classeScore(score)]!.nom;
            },
          };
          const comparer: Colonne<Troncon> = {
            titre: 'Comparaison', valeur: () => null,
            rendu: t => t.properties.nature === 'haie' ? comparaison.bouton(t.properties.id) : el('span', {}, '—'),
          };
          const nbPages = Math.max(1, Math.ceil(tries.length / LIGNES_MAX));
          pageHaies = Math.max(0, Math.min(pageHaies, nbPages - 1));
          const debut = pageHaies * LIGNES_MAX;
          const lignes = tries.slice(debut, debut + LIGNES_MAX);
          pages.hidden = nbPages === 1;
          precedentPage.disabled = pageHaies === 0;
          suivante.disabled = pageHaies === nbPages - 1;
          pageCourante.textContent = `Page ${pageHaies + 1} sur ${nbPages}`;
          total.textContent = `${compte(tries.length, 'résultat')}${lignes.length ? `, lignes ${nombre(debut + 1, 0)} à ${nombre(debut + lignes.length, 0)}` : ''}.`;
          resultat.replaceChildren(tableau(`Haies (${compte(tries.length,'résultat')})`, [scoreCol, ...colonnes(e,p), comparer],
            lignes, etatVide({titre:'Aucune haie',message:'Modifiez les filtres.'})),
            el('p',{class:'aide'},'Le tri porte sur toutes les haies filtrées. Les haies non calculées sont à la fin.'));
          retourListe?.();
        };
        choix.addEventListener('change', () => { triChoisi = choix.value; pageHaies = 0; rendre(); });
        const tourner = (delta: number, bouton: HTMLButtonElement): void => {
          pageHaies += delta;
          rendre();
          (bouton.disabled ? pageCourante : bouton).focus();
        };
        precedentPage.addEventListener('click', () => tourner(-1, precedentPage));
        suivante.addEventListener('click', () => tourner(1, suivante));
        const actualiser = (): void => {if(conteneur.isConnected) { pageHaies = 0; rendre(); } else changementsScores.removeEventListener('change',actualiser);};
        changementsScores.addEventListener('change',actualiser); rendre();
      }).catch(() => {
        total.textContent = 'Scores indisponibles. Les autres mesures restent consultables.';
        resultat.replaceChildren(bouton({ libelle: 'Réessayer le chargement des scores', surClic: () => {
          reessaisScores.dispatchEvent(new Event('retry'));
          rendreHaies(m.lire(), p);
          zoneHaies?.querySelector<HTMLElement>('.liste-haies-repliable summary')?.focus();
        } }), tableau('Haies', colonnes(e, p), filtres.slice(0, LIGNES_MAX),
          etatVide({ titre: 'Aucune haie', message: 'Modifiez les filtres.' })));
      });
      return conteneur;
    }
    const vide = etatVide({
      titre: p.troncons.length === 0 ? 'Aucun tronçon dans ce paquet' : 'Aucun tronçon ne correspond',
      message: p.troncons.length === 0 ? 'Le paquet est valide mais ne contient aucun objet.' : 'Modifiez la recherche ou retirez des filtres.',
      action: p.troncons.length > 0 && selectFiltresActifs(e) ? bouton({ libelle: 'Retirer les filtres', surClic: () => m.envoyer({ type: 'filtres/reinitialises' }) }) : undefined,
    });
    const t = tableau(`Tronçons (${compte(filtres.length, 'résultat')})`, colonnes(e, p), filtres.slice(0, LIGNES_MAX), vide);
    if (filtres.length <= LIGNES_MAX) return t;
    return el('div', {}, t, el('p', { class: 'aide' }, `${compte(LIGNES_MAX, 'ligne')} affichées sur ${nombre(filtres.length, 0) ?? ""}. Affinez la recherche pour voir les autres.`));
  };

  const fermerFiche = (): void => {
    const id = origineVoisine ?? m.lire().objetId;
    origineVoisine = null;
    m.envoyer({ type: 'objet/selectionne', id: null });
    if (declencheur === 'carte') {
      montrerCarte();
      conteneurCarte.focus();
      return;
    }
    if (app.dataset['panneau'] === 'explorer') app.dataset['premier'] = 'panneau';
    const origine = declencheur;
    const restaurer = (): void => {
      if (document.activeElement !== recherche && document.activeElement !== document.body) {
        retourListe = null;
        return;
      }
      const selecteur = origine === 'comparaison' ? '[data-comparaison-fiche]' : '.liste-haies-repliable button.lien-objet';
      const b = id ? zoneHaies?.querySelector<HTMLButtonElement>(`${selecteur}[data-id="${CSS.escape(id)}"]`) : null;
      if (b) { retourListe = null; b.focus(); }
    };
    recherche?.focus({ preventScroll: true });
    retourListe = restaurer;
    restaurer();
  };

  /** Puces de rappel en haut de carte : une par mise en évidence active, visibles même panneau fermé. */
  const rendrePuces = (): void => {
    const puce = (libelle: string, motif: string, couper: () => void): HTMLElement => {
      const b = el('button', { type: 'button', class: 'puce puce-carte', 'aria-label': `Masquer : ${libelle}` },
        el('span', { class: `puce-trait puce-trait--${motif}`, 'aria-hidden': 'true' }), libelle, el('span', { class: 'puce-x', 'aria-hidden': 'true' }, '✕'));
      b.addEventListener('click', () => {
        couper();
        const etat = m.lire();
        if (etat.chargement.etat === 'pret') rendreHaies(etat, etat.chargement.paquet);
      });
      return b;
    };
    puces.replaceChildren(
      ...(evidenceActive ? [puce('Haies clés affichées', 'cle', () => { evidenceActive = false; carte?.mettreEnEvidence?.(null, ''); })] : []),
      ...(evidenceCandidats ? [puce('Liaisons candidates affichées', 'candidat', () => { evidenceCandidats = false; carte?.afficherCandidats?.(null, ''); })] : []),
    );
  };

  retourFiche.addEventListener('click', () => fermerFiche());

  /** Choisit un scénario de restauration : état, cadrage et tracé de la liaison sur la carte. */
  const choisirScenario = (id: string | null, p: PaquetDonnees): void => {
    m.envoyer({ type: 'scenario/choisi', id });
    const s = id ? scenariosRestauration(p).find(x => x.id === id) : null;
    const emprise = s ? selectEmprise(p, s.troncons_ids) : null;
    if (emprise) carte?.cadrer(emprise);
    if (s?.candidat) carte?.afficherRestauration?.(s.candidat.geometry, m.lire().scenario.vue, true);
  };

  const rendreHaies = (e: EtatApplication, p: PaquetDonnees): void => {
    actualiserExport?.();
    if (zoneClesPublic) {
      const secteur = e.secteur ? secteurDe(p, e.secteur) : null;
      zoneClesPublic.replaceChildren(resumeClesPublic(p, secteur ? secteur.troncons_ids : p.troncons.map(t => t.properties.id), {
        ouvrir: id => { declencheur = 'liste'; m.envoyer({ type: 'objet/selectionne', id }); focusFiche(); },
        montrer: id => { montrerCarte(); carte?.surligner([id]); carte?.montrer(id); },
      }));
    }
    if (zoneRestaurationPublique) {
      zoneRestaurationPublique.replaceChildren(restaurationPublique(p, e.scenario.id, e.selectionScenarios, {
        montrer: id => { choisirScenario(id, p); m.envoyer({ type: 'scenario/vue', vue: 'apres' }); montrerCarte(); const s = scenariosRestauration(p).find(x => x.id === id); if (s?.candidat) carte?.afficherRestauration?.(s.candidat.geometry, 'apres', true); },
        ajouterSelection: id => m.envoyer({ type: 'selection/scenario-ajoute', id }),
      }));
    }
    if(zoneSelection){const ouvert=zoneSelection.querySelector('details')?.open;zoneSelection.replaceChildren(selectionLocale(p,e,a=>m.envoyer(a),messageStockage));if(ouvert)zoneSelection.querySelector('details')!.open=true;}
    if(zoneFiltresAvances){const ouvert=zoneFiltresAvances.querySelector('details')?.open;zoneFiltresAvances.replaceChildren(controlesFiltres(e.filtres,f=>m.envoyer({type:'filtres/modifies',filtres:f}),()=>{m.envoyer({type:'secteur/choisi',code:null});m.envoyer({type:'filtres/reinitialises'});},indexPriorites(p)!==null));if(ouvert)zoneFiltresAvances.querySelector('details')!.open=true;}
    if (zonePriorites) {
      const ouvert = zonePriorites.querySelector('details')?.open ?? false;
      const secteur = e.secteur ? secteurDe(p, e.secteur) : null;
      const ids = secteur ? secteur.troncons_ids : p.troncons.map(t => t.properties.id);
      const classe = e.filtres.tri === 'influence-decroissante' && e.filtres.effet === 'positif';
      zonePriorites.replaceChildren(panneauPriorites(p, ids, secteur ? secteur.nom : 'Pilote', { ouvert, evidence: evidenceActive, classe }, {
        classer: () => m.envoyer({ type: 'filtres/modifies', filtres: classe ? { tri: 'catalogue', effet: 'tous' } : { tri: 'influence-decroissante', effet: 'positif' } }),
        ouvrir: id => {
          declencheur = 'liste';
          m.envoyer({ type: 'objet/selectionne', id });
          focusFiche();
        },
        mettreEnEvidence: active => {
          evidenceActive = active;
          rendrePuces();
          const prio = indexPriorites(p);
          carte?.mettreEnEvidence?.(active && prio ? new Set(p.troncons.filter(t => effetDe(prio, t.properties.id) === 'positif').map(t => t.properties.id)) : null,
            `Trait épais orangé : haie dont le retrait calculé sépare au moins une paire de bois (${p.version.millesime}). Autres haies : effet nul ou non calculé, pas « sans intérêt ».`);
        },
      }));
    }
    if (zoneCandidats) {
      const ouvert = zoneCandidats.querySelector('details')?.open ?? false;
      const ext = p.extensions.candidats;
      zoneCandidats.replaceChildren(panneauCandidats(p, { ouvert, evidence: evidenceCandidats }, {
        mettreEnEvidence: actif => {
          evidenceCandidats = actif;
          rendrePuces();
          const cands = ext.etat === 'disponible' ? ext.donnees.candidats.map(c => ({ id: c.id, statut: c.statut, geometry: c.geometry })) : null;
          carte?.afficherCandidats?.(actif && cands ? cands : null,
            `Tirets : tracés d’anciens clichés peu couverts aujourd’hui (${p.version.millesime}). Indices à examiner, pas des disparitions prouvées.`);
        },
        montrer: id => { montrerCarte(); carte?.montrerCandidat?.(id); },
      }));
    }
    if (zoneScenarios) {
      const ouvert = zoneScenarios.querySelector('details')?.open ?? false;
      zoneScenarios.replaceChildren(panneauScenarios(p, e.scenario, e.selectionScenarios, ouvert, {
        choisir: id => {
          choisirScenario(id, p);
          zoneScenarios?.querySelector<HTMLSelectElement>('select[aria-label="Choisir un scénario de restauration"]')?.focus();
        },
        vue: v => {
          m.envoyer({ type: 'scenario/vue', vue: v });
          zoneScenarios?.querySelector<HTMLButtonElement>('.bascule-scenario button[aria-pressed="true"]')?.focus();
        },
        ouvrir: id => {
          declencheur = 'liste';
          m.envoyer({ type: 'objet/selectionne', id });
          focusFiche();
        },
        ajouterSelection: id => m.envoyer({ type: 'selection/scenario-ajoute', id }),
      }));
      const actif = e.scenario.id ? scenariosRestauration(p).find(x => x.id === e.scenario.id) : null;
      carte?.afficherScenario?.(actif ? actif.troncons_ids : null, e.scenario.vue);
      carte?.afficherRestauration?.(actif?.candidat?.geometry ?? null, e.scenario.vue);
    }
    chiffres?.replaceChildren(tableauSecteur(p, e.secteur, () => { m.envoyer({ type: 'secteur/choisi', code: null }); const secteur = secteurDe(p, null); if (secteur) carte?.cadrer(secteur.emprise); }));
    if (!zoneHaies || !filtresListe) return;
    const objet = selectObjetSelectionne(e);
    if (objet) {
      const fiche = construireFiche(p, objet, e.selectionPersonnelle.includes(objet.objet.properties.id), {
        fermer: fermerFiche,
        ouvrirVoisine: id => {
          origineVoisine ??= objet.objet.properties.id;
          m.envoyer({ type: 'objet/selectionne', id });
          focusFiche();
        },
        afficherReseau: composanteId => {
          m.envoyer({ type: 'filtres/modifies', filtres: { composanteId } });
          nav.ouvrir('explorer');
          fermerFiche();
        },
        voirCarte: () => { montrerCarte(); carte?.montrer(objet.objet.properties.id); },
        voirSource: () => {
          const s = catalogueSource(p, objet.genre);
          ouvrirDonnees(s ? ancre('source', s) : 'titre-sources');
        },
        basculerSelection: () => {
          const id = objet.objet.properties.id;
          m.envoyer({ type: e.selectionPersonnelle.includes(id) ? 'selection/retiree' : 'selection/ajoutee', id });
        },
      }, objet.genre === 'troncon' ? [sectionExplication(p, objet.objet)] : []);
      // Fiche flottante : la liste garde son contexte dans le panneau. Mobile : une nouvelle fiche passe au premier plan.
      if (ficheFlottante.hidden || zoneFiche.dataset['id'] !== objet.objet.properties.id) app.dataset['premier'] = 'fiche';
      zoneFiche.dataset['id'] = objet.objet.properties.id;
      zoneFiche.replaceChildren(fiche);
      ficheFlottante.hidden = false;
      zoneCarte.dataset['fiche'] = '';
    } else {
      zoneFiche.replaceChildren();
      ficheFlottante.hidden = true;
      delete zoneCarte.dataset['fiche'];
    }
    zoneHaies.replaceChildren(...(e.filtres.composanteId ? [panneauReseau(p, e.filtres.composanteId, () => m.envoyer({ type:'filtres/modifies', filtres:{composanteId:null} }))] : []), listeHaies(e, p));
    carte?.surligner(e.filtres.composanteId ? reseauAssocie(p,e.filtres.composanteId).ids : []);
    const n = selectTronconsFiltres(e).length;
    pied.replaceChildren(
      el('span', { class: 'compte', role: 'status' }, `${compte(n, 'haie')} sur ${nombre(p.troncons.length, 0) ?? ''}`),
      el('span', { class: 'compte' }, `Ma sélection : ${e.selectionPersonnelle.length+e.selectionScenarios.length}`),
    );
    nav.compte(e.selectionPersonnelle.length + e.selectionScenarios.length);
    rendrePuces();
  };

  const chargerCarte = (): void => {
    import('../map/adaptateur-leaflet')
      .then(({ creerCarte }) => {
        let branchement: ReturnType<typeof brancherCarte> | null = null;
        carte = creerCarte(conteneurCarte, {
          surClicObjet: id => {
            declencheur = 'carte';
            branchement?.clic(id);
            const etat = m.lire();
            if(etat.chargement.etat === 'pret' && etat.objetId === id) {
              rendreHaies(etat,etat.chargement.paquet);
              ficheFlottante.hidden = false;
              app.dataset['premier'] = 'fiche';
              zoneFiche.scrollTop = 0;
              if(petitEcran()) nav.fermer(false);
              focusFiche();
            }
          },
          surClicMaille: id=>{basculerMaille?.(id); nav.ouvrir('historique');},
          surChangementMode: mode => {
            modeCouleur = mode;
            triChoisi = null;
            const etat = m.lire();
            if (etat.chargement.etat === 'pret') rendreHaies(etat, etat.chargement.paquet);
          },
          surEtatFond: etat => {
            etatFond.textContent = MESSAGES_FOND[etat];
            boutonFond.setAttribute('aria-pressed', String(etat !== 'inactif'));
          },
        });
        branchement = brancherCarte(carte, m, {
          apresClic: () => {
            declencheur = 'carte';
            focusFiche();
          },
        });
        new ResizeObserver(() => carte?.redimensionner()).observe(conteneurCarte);
        appliquerScenarioCarte(carte);
        if (paquetRendu && !paquetRendu.fictif && navigator.onLine) carte.activerCouche('fond', true);
        actualiserLegende();
      })
      .catch(() => {
        messageCarte.replaceChildren(etatErreur({ titre: 'Carte indisponible', message: 'Le module de carte n’a pas pu être chargé. La liste et les fiches restent utilisables.', action: bouton({ libelle: 'Afficher la liste', surClic: () => nav.ouvrir('explorer', true) }) }));
      });
  };
  boutonRecentrer.addEventListener('click', () => carte?.cadrerInitial());
  boutonFond.addEventListener('click', () => carte?.activerCouche('fond', boutonFond.getAttribute('aria-pressed') !== 'true'));

  const rendrePaquet = (e: EtatApplication, p: PaquetDonnees): void => {
    paquetRendu = p;
    if (p.fictif && !carte && !nav.actif()) nav.ouvrir('explorer');
    couchesActives.clear();
    for (const id of couchesParDefaut) couchesActives.add(id);
    informerCouche('');
    pageHaies = 0;
    if(p.extensions.chronologie.etat === 'disponible') chronologie=p.extensions.chronologie.donnees;
    const historique = chronologie ? explorationHistorique(chronologie,anneeHistorique,async annee=>{
      const ticket=++changement;
      const entree=chronologie?.etats.find(e=>e.annee===annee);
      const dossier=annee===0?source:new URL(entree!.dossier,new URL(source,base)).href;
      const resultat=await chargerPaquet(dossier);
      if(ticket!==changement || resultat.etat!=='pret' || (annee!==0 && resultat.paquet.version.millesime!==annee)) return false;
      anneeHistorique=annee;
      m.envoyer({type:'chargement/demarre',source:dossier});
      m.envoyer({type:'chargement/termine',source:dossier,resultat});
      lateral.querySelector<HTMLSelectElement>('select[aria-label="Année de la carte"]')?.focus();
      return true;
    }) : null;
    banniere.replaceChildren(...(p.fictif ? [banniereFictive(resumerChargement({ etat: 'pret', paquet: p }).banniereFictive ?? '')] : []));
    contexte.textContent = p.fictif ? `${p.metadata.source}, état ${p.version.millesime}`
      : `${p.version.millesime === 2016 ? 'Carte des haies 2016 (DREAL Normandie)' : `Carte des haies de ${p.version.millesime}`} · zone d’étude : sud Pays d’Auge`;
    questionProjet.hidden = boutonDemo.hidden = p.fictif;
    const mailles = p.extensions.mailles.etat === 'disponible' ? panneauMailles(p.extensions.mailles.donnees,()=>carte) : null;
    basculerMaille=mailles?.basculerSelection??null;
    const r = champ({ libelle: 'Filtrer les identifiants de haie', nom: 'recherche', type: 'search', aide: 'Filtre par fragment d’identifiant technique ; ce champ ne recherche pas les noms de communes.', indication: 'Identifiant, par ex. haies_061:12…', valeur: e.filtres.texte, surSaisie: v => m.envoyer({ type: 'filtres/modifies', filtres: { texte: v } }) });
    recherche = r.input;
    const lieu = rechercheSecteur(p, resultat => {
      if (resultat.genre === 'haie') {
        declencheur = 'liste'; m.envoyer({ type: 'objet/selectionne', id: resultat.id });
        focusFiche();
      } else {
        m.envoyer({ type: 'objet/selectionne', id: null });
        m.envoyer({ type: 'secteur/choisi', code: resultat.id });
        if (resultat.emprise) carte?.cadrer(resultat.emprise);
      }
    });
    chiffres = el('div');
    zonePriorites = el('div');
    evidenceActive = false;
    zoneCandidats = el('div');
    evidenceCandidats = false;
    candidatsActifs = false;
    zoneScenarios = el('div');
    zoneClesPublic = el('div');
    zoneRestaurationPublique = el('div');
    const sensibilite = panneauSensibilite(p, id => {
      declencheur = 'liste';
      m.envoyer({ type: 'objet/selectionne', id });
      focusFiche();
    });
    const exports = panneauExport(p, () => m.lire());
    actualiserExport = exports.actualiser;
    zoneSelection=el('div');
    zoneFiltresAvances=el('div');
    const naturesPresentes = NATURES.filter(n => p.troncons.some(t => t.properties.nature === n));
    const etatsPresents = ETATS_TRONCON.filter(s => p.troncons.some(t => t.properties.etat === s));
    filtresListe = el(
      'div',
      { class: 'defilement-interne' },
      r.racine,zoneFiltresAvances,
      naturesPresentes.length > 1 ? cases('Nature', 'nature', naturesPresentes.map(n => ({ valeur: n, libelle: LIBELLES_NATURE[n] })), e.filtres.natures, v => m.envoyer({ type: 'filtres/modifies', filtres: { natures: v } })) : null,
      etatsPresents.length > 1 ? cases('État', 'etat', etatsPresents.map(s => ({ valeur: s, libelle: LIBELLES_ETAT[s] })), e.filtres.etats, v => m.envoyer({ type: 'filtres/modifies', filtres: { etats: v } })) : null,
    );
    zoneHaies = el('div', { class: 'zone-haies' });
    zoneHaies.addEventListener('click', ev => {
      const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('button.lien-objet');
      if (!b?.dataset['id']) return;
      declencheur = b.hasAttribute('data-comparaison-fiche') ? 'comparaison' : 'liste';
      retourListe = null;
      m.envoyer({ type: 'objet/selectionne', id: b.dataset['id'] });
      focusFiche();
    });
    defilement.replaceChildren();
    // Un panneau par intention ; les sections gardent leurs classes (tests, impression, export).
    const remplir = (id: IdPanneau, ...enfants: (HTMLElement | null | undefined)[]): void => { nav.section(id).replaceChildren(...enfants.filter((x): x is HTMLElement => Boolean(x))); };
    remplir('explorer', lieu, chiffres, filtresListe, zoneHaies);
    const lecturePanneau = (id: IdPanneau, titre: string, publicContenu: Node, expert: Node, ...commandes: (HTMLElement | null | undefined)[]): void => {
      remplir(id, niveauxLecture(titre, el('div', {class:'lecture-rubriques'}, publicContenu),
        el('div', {class:'lecture-rubriques'}, expert)), ...commandes);
    };
    // Grand public : ce que montre l’écran, sans code. Les sections techniques sont dans l’onglet Expert seulement.
    lecturePanneau('cles', 'Niveau de lecture des haies clés', zoneClesPublic,
      el('div', {},
        encadre('Méthode de classement', el('p', {}, 'Pour chaque haie, le modèle compare le nombre de paires de bois connectées avant et après son retrait. Les tests de sensibilité font varier la distance de raccord entre les tracés.')),
        zonePriorites, sensibilite));
    lecturePanneau('restaurer', 'Niveau de lecture de la restauration', zoneRestaurationPublique,
      el('div', {},
        encadre('Méthode de simulation', el('p', {}, `${scenariosRestauration(p).length} scénario(s) de restauration dans ce jeu. Chaque scénario ajoute un tracé candidat au réseau de référence. Le gain s’exprime en paires de bois nouvellement connectées.`),
          question('D’où viennent les tracés proposés ?', 'Ils proviennent de cartes anciennes. Une visite sur place permet de vérifier leur état et la faisabilité d’une intervention.')),
        zoneCandidats, zoneScenarios));
    lecturePanneau('historique', 'Lecture de l’historique',
      encadre('Comparer les cartes', el('p', {}, 'Les cartes anciennes permettent de comparer le bocage à plusieurs dates.'),
        question('Que signifie une différence entre deux cartes ?', 'Elle peut venir d’un changement sur le terrain ou d’une différence de relevé. Les cartes seules ne donnent pas la date de disparition d’une haie.')),
      el('div', {}, encadre('Interprétation des écarts', el('p', {}, 'La comparaison par maille agrège les tracés cartographiés à chaque date. La couverture des relevés et les différences de saisie limitent l’interprétation des écarts.')),
        chronologie ? noteHistoriqueExpert(chronologie, anneeHistorique) : null),
      historique, mailles?.element);
    remplir('selection', zoneSelection, exports.element);
    lecturePanneau('sources', 'Lecture des sources',
      el('div', {},
        encadre('Origine des données', el('p', {}, `Carte de référence ${p.version.millesime}.`),
          question('Où trouver les producteurs et les licences ?', 'La liste ci-dessous donne le producteur et la licence de chaque donnée.')),
        vueSourcesPublic(p),
        encadre('Trois mots à connaître',
          el('dl', { class: 'definitions' },
            el('dt', {}, 'Liaison entre bois'), el('dd', {}, 'Deux bois reliés par des haies qui se touchent.'),
            el('dt', {}, 'Liaisons coupées'), el('dd', {}, 'Liaisons entre bois perdues si on retire la haie.'),
            el('dt', {}, 'Note de la haie'), el('dd', {}, 'Note de 0 à 1 qui combine trois critères.')))),
      el('div', {},
        encadre('Provenance et réutilisation', el('p', {}, 'Les fiches ci-dessous documentent chaque couche et ses conditions de réutilisation. Les limites déclarées accompagnent les données de référence.')),
        vueDonnees(p)));
    remplir('offline', panneauHorsLigne());
    // Rechargement voulu après préparation hors connexion : le module rouvre sa section, on rouvre son panneau.
    if (nav.section('offline').querySelector('details.hors-ligne[open]')) nav.ouvrir('offline');
    rendreHaies(e, p);
    if (!carte) chargerCarte();
    else actualiserLegende();
  };

  /** Ouvre le panneau Sources, éventuellement sur une ancre (source, définition), et y place le focus. */
  const ouvrirDonnees = (cible?: string): void => {
    nav.ouvrir('sources');
    const el2 = cible ? document.getElementById(cible) : null;
    if (el2) {
      if (!el2.hasAttribute('tabindex')) el2.setAttribute('tabindex', '-1');
      el2.scrollIntoView({ block: 'start' });
      el2.focus();
    } else lateral.querySelector<HTMLElement>('#titre-panneau')?.focus();
  };

  /** Échap ferme, dans l’ordre : fiche, puis panneau (le focus revient à l’entrée du rail). */
  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape' || ev.defaultPrevented || (ev.target as Element | null)?.closest?.('dialog')) return;
    if (m.lire().objetId) { ev.preventDefault(); fermerFiche(); return; }
    if (nav.actif() && (lateral.contains(document.activeElement) || nav.rail.contains(document.activeElement))) { ev.preventDefault(); nav.fermer(); }
  });

  m.abonner((e, avant) => {
    const c = e.chargement;
    if (c.etat === 'pret') {
      if(c.paquet!==paquetSelection){
        paquetSelection=c.paquet;const sauvegarde=persistance.charger(c.paquet);messageStockage=sauvegarde.message;
        restauration=true;m.envoyer({type:'selection/restauree',objets:sauvegarde.objets,scenarios:sauvegarde.scenarios});restauration=false;return;
      }
      if(!restauration&&(e.selectionPersonnelle!==avant.selectionPersonnelle||e.selectionScenarios!==avant.selectionScenarios))messageStockage=persistance.sauver(c.paquet,{objets:e.selectionPersonnelle,scenarios:e.selectionScenarios});
      if (e.secteur !== avant.secteur || e.filtres !== avant.filtres) pageHaies = 0;
      if (c.paquet !== paquetRendu) rendrePaquet(e, c.paquet);
      else if (e.secteur !== avant.secteur || e.filtres !== avant.filtres || e.objetId !== avant.objetId || e.selectionPersonnelle !== avant.selectionPersonnelle || e.selectionScenarios !== avant.selectionScenarios || e.scenario !== avant.scenario) rendreHaies(e, c.paquet);
      if (recherche && document.activeElement !== recherche) recherche.value = e.filtres.texte;
      return;
    }
    paquetRendu = null;
    banniere.replaceChildren();
    pied.replaceChildren();
    if (c.etat === 'en_cours' || c.etat === 'inactif') {
      defilement.replaceChildren(etatChargement());
      return;
    }
    if (!nav.actif()) nav.ouvrir('explorer');
    const r = resumerChargement(c);
    contexte.textContent = '';
    messageCarte.replaceChildren(etatVide({ titre: 'Aucune donnée à afficher', message: 'La carte s’affichera quand le paquet sera chargé.' }));
    const reessayer = bouton({ libelle: 'Réessayer', variante: 'principal', surClic: () => void chargerDans(m, source) });
    const details = c.etat === 'invalide' ? el('ul', { class: 'liste-problemes' }, ...c.problemes.map(p => el('li', {}, `${p.fichier}${p.chemin ? ` (${p.chemin})` : ''} : ${p.message}`))) : null;
    defilement.replaceChildren(etatErreur({ titre: r.titre, message: r.detail, action: c.etat === 'echec' ? reessayer : undefined }), ...(details ? [details] : []));
  });
  void chargerDans(m, source);
}
