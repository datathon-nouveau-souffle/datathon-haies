import { panneauHorsLigne } from '../offline';
import { panneauExport } from '../features/f19';
import { panneauSensibilite } from '../features/f17';
/**
 * Coquille de l’application : disposition DESIGN.md branchée sur l’état partagé.
 * Étape 4 : carte (F01, via CarteInteractive), liste cliquable et fiche (F04), même identifiant partout.
 * Ouverte avec `?paquet=<dossier relatif>`.
 */
import type { PaquetDonnees } from '../core/contracts/modele';
import type { CarteInteractive, EtatFond } from '../core/contracts/ports';
import { ETATS_TRONCON, NATURES, type EtatTroncon, type Nature, type Troncon } from '../core/contracts/v0_2';
import { FILTRES_VIDES, type EtatApplication } from '../core/state/etat';
import { creerMagasin, chargerDans, type Magasin } from '../core/state/magasin';
import { selectEmprise, selectFiltresActifs, selectObjetSelectionne, selectTronconsFiltres } from '../core/state/selecteurs';
import { creerPersistance } from '../core/storage/selection';
import { controlesFiltres } from '../features/f15';
import { filtresPlages } from '../features/f15/plages';
import { selectionLocale } from '../features/f18';
import { panneauMailles } from '../features/f08';
import { explorationHistorique } from '../features/f07';
import { chargerPaquet } from '../core/data/charger';
import type { Chronologie } from '../core/contracts/v0_3';
import { controlesContexte } from '../features/f03';
import { panneauReseau, reseauAssocie } from '../features/f05';
import { rechercheSecteur } from '../features/f02';
import { tableauSecteur, secteurDe } from '../features/f06';
import { brancherCarte } from '../features/f01';
import { construireFiche } from '../features/f04';
import { celluleInfluence, effetDe, indexPriorites, panneauPriorites } from '../features/f09';
import { panneauCandidats } from '../features/f12';
import { panneauScenarios, scenariosRestauration } from '../features/f13';
import { sectionExplication } from '../features/f10';
import { FONCTIONS, entreesFonction, resumerChargement } from '../features/f22';
import { ancre, sourceDeCouche, vueSources } from '../features/f21';

const catalogueSource = (p: PaquetDonnees, genre: 'troncon' | 'boisement'): string | null =>
  sourceDeCouche(p, genre === 'boisement' ? 'boisements' : 'troncons')?.source_id ?? null;
import { compte, longueur, nombre } from '../shared/format/nombres';
import { nomCourt } from '../shared/format/noms';
import { banniereFictive, bouton, cases, champ, el, etatChargement, etatErreur, etatVide, legende, tableau, type Colonne } from '../shared/ui';
import { creerNavigation, type IdPanneau } from './navigation';
import { vuesDemo } from './vues-demo';
import { boutonExportImage, type EntreeImage } from './export-image';

/** Au-delà, la liste invite à affiner la recherche (la virtualisation viendra avec F15). */
export const LIGNES_MAX = 200;

const LIBELLES_NATURE: Record<Nature, string> = { haie: 'Haies', CR: 'Croissillons', ZB: 'Haies devenues friches' };
/** Préfixe des noms courts (« Haie 6271 »). */
const LIBELLES_NATURE_COURT: Record<Nature, string> = { haie: 'Haie', CR: 'Croissillon', ZB: 'Friche' };
/** Nom court d’un tronçon : « Candidat N » pour une liaison envisagée, sinon selon la nature. */
const nomTroncon = (t: Troncon): string => nomCourt(t.properties.id, t.properties.etat === 'candidat_restauration' ? 'Candidat' : LIBELLES_NATURE_COURT[t.properties.nature]);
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

/** Légende limitée aux couches présentes et actives ; une couche absente est expliquée dans Sources, pas ici. */
function legendeCarte(p: PaquetDonnees, actives: ReadonlySet<string> = new Set(['boisements'])): HTMLElement {
  const a = (pred: (t: Troncon) => boolean): boolean => p.troncons.some(pred);
  const entrees = [
    { motif: 'haie' as const, libelle: 'Haie existante', disponible: a(t => t.properties.nature === 'haie' && t.properties.etat === 'existant') },
    { motif: 'candidat' as const, libelle: 'Liaison candidate', disponible: a(t => t.properties.etat === 'candidat_restauration') || p.extensions.candidats.etat === 'disponible' && p.extensions.candidats.donnees.candidats.length > 0 },
    { motif: 'chemin' as const, libelle: 'Croissillon', disponible: a(t => t.properties.nature === 'CR') },
    { motif: 'bois' as const, libelle: 'Boisement', disponible: p.boisements.length > 0 && actives.has('boisements') },
    { motif: 'limite' as const, libelle: 'Limite communale', disponible: actives.has('communes') },
    { motif: 'route' as const, libelle: 'Routes (contexte)', disponible: Boolean(p.manifeste?.fichiers.contexte) && actives.has('routes') },
    { motif: 'eau' as const, libelle: 'Hydrographie (contexte)', disponible: Boolean(p.manifeste?.fichiers.contexte) && actives.has('hydrographie') },
  ];
  return legende('Légende de la carte', entrees.filter(e => e.disponible));
}

export function mountCoquille(root: HTMLElement, valeur: string, base = location.href): void {
  const source = sourceAutorisee(valeur, base);
  const app = el('div', { class: 'app', 'data-vue': 'liste' });
  const banniere = el('div');
  const contexte = el('p', { class: 'contexte' }, 'Chargement…');
  const entete = el('header', { class: 'entete' }, el('h1', {}, 'Haies du bocage'), contexte);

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
  boutonFond.classList.add('bouton-fond');
  // Choix du fond aussi proposé dans Couches (radios synchronisés avec le bouton posé sur la carte).
  const choixFond = el('fieldset', { class: 'choix-fond' }, el('legend', {}, 'Fond de carte'),
    ...([['aucun', 'Aucun (aucune requête externe)'], ['ign', 'Plan IGN (service externe)']] as const).map(([v, l]) =>
      el('label', { class: 'case' }, el('input', { type: 'radio', name: 'fond', value: v, checked: v === 'aucun' ? true : undefined }), l)));
  choixFond.addEventListener('change', ev => carte?.activerCouche('fond', (ev.target as HTMLInputElement).value === 'ign'));
  const puces = el('div', { class: 'puces-carte', 'aria-label': 'Mises en évidence actives', role: 'group' });
  const outils = el('div', { class: 'outils-carte' }, boutonRecentrer, boutonFond, puces);
  const messageCarte = el('div', { class: 'message-carte' });
  const zoneFiche = el('div', { class: 'zone-fiche' });
  // Mobile : la fiche plein écran garde un retour visible en haut (masqué sur bureau, où ✕ du pied suffit).
  const retourFiche = el('button', { type: 'button', class: 'fiche-retour' }, '← Retour');
  const ficheFlottante = el('div', { class: 'fiche-flottante', hidden: true }, retourFiche, zoneFiche);
  // Écran C : partage de carte (curseur central au clavier et à la souris ; bascule d’année sur mobile).
  const poigneePartage = el('div', { class: 'partage-poignee', role: 'slider', tabindex: '0', 'aria-label': 'Position du partage entre les deux années', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '50', 'aria-valuetext': 'moitié gauche ancienne année' });
  const etiquetteGauche = el('span', { class: 'partage-annee partage-annee--gauche' });
  const etiquetteDroite = el('span', { class: 'partage-annee partage-annee--droite' });
  const basculeGauche = el('button', { type: 'button', class: 'bouton', 'aria-pressed': 'false' });
  const basculeDroite = el('button', { type: 'button', class: 'bouton', 'aria-pressed': 'true' });
  const partage = el('div', { class: 'partage', hidden: true }, el('span', { class: 'partage-trait', 'aria-hidden': 'true' }), poigneePartage);
  const basculeAnnee = el('div', { class: 'partage-bascule', role: 'group', 'aria-label': 'Année affichée sur la carte', hidden: true }, basculeGauche, basculeDroite);
  outils.append(basculeAnnee);
  const zoneCarte = el('section', { class: 'zone-carte', 'aria-label': 'Carte' }, conteneurCarte, partage, etiquetteGauche, etiquetteDroite, outils, messageCarte, el('div', { class: 'pied-carte' }, pied, etatFond), ficheFlottante);

  app.append(el('a', { class: 'lien-evitement', href: '#panneau' }, 'Aller au panneau'), banniere, entete, el('div', { class: 'espace' }, nav.rail, lateral, zoneCarte));
  root.replaceChildren(app);
  nav.ouvrir('explorer');
  // Mobile : la fiche plein écran couvre le panneau ; toucher l’onglet actif le ramène devant au lieu de le fermer.
  nav.rail.addEventListener('click', ev => {
    const b = (ev.target as Element).closest<HTMLButtonElement>('button.rail-entree[data-panneau]');
    if (b && app.dataset['premier'] === 'fiche' && !ficheFlottante.hidden && b.dataset['panneau'] === nav.actif() && matchMedia('(max-width: 760px)').matches) {
      ev.stopPropagation();
      app.dataset['premier'] = 'panneau';
    }
  }, true);

  let carte: CarteInteractive | null = null;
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
  let zonePlages: HTMLElement | null = null;
  let choisirMaille: ((id:string)=>void)|null=null;
  let zonePriorites: HTMLElement | null = null;
  let evidenceActive = false;
  let zoneCandidats: HTMLElement | null = null;
  let evidenceCandidats = false;
  let zoneScenarios: HTMLElement | null = null;
  let messageVue = '';
  /** A1 « Colorer selon » : conservé entre millésimes, désactivé si le classement manque. */
  let colorationActive = false;
  /** Écran C : millésime ancien affiché à gauche du partage (paquet chargé à part, sans changer l’état courant). */
  let comparaison: { readonly annee: number; readonly paquet: PaquetDonnees } | null = null;
  let positionPartage = 0.5;
  let epaisseurActive = true;
  const legendeColoration = el('div', { class: 'legende legende-coloration', hidden: true });
  let actualiserExport: (() => void) | null = null;
  /** D’où vient la fiche ouverte : y rendre le focus à la fermeture. */
  let declencheur: 'liste' | 'carte' = 'liste';

  const colonnes = (e: EtatApplication, p: PaquetDonnees): readonly Colonne<Troncon>[] => {
   const prio = indexPriorites(p);
   // D01 : l’influence structurelle a sa propre colonne ; dpc reste lisible s’il est livré, jamais réutilisé.
   const influence: Colonne<Troncon>[] = prio ? [{ titre: 'Paires séparées', valeur: t => celluleInfluence(prio, t.properties.id), numerique: true }] : [];
   const dpc: Colonne<Troncon>[] = !prio || p.troncons.some(t => t.properties.dpc !== null) ? [{ titre: 'dPC', valeur: t => nombre(t.properties.dpc, 3), numerique: true }] : [];
   const plusieursNatures = new Set(p.troncons.map(t => t.properties.nature)).size > 1;
   return [
    {
      titre: 'Haie',
      valeur: t => nomTroncon(t),
      entete: true,
      rendu: t =>
        el('button', { type: 'button', class: 'lien-objet', 'data-id': t.properties.id, title: t.properties.id, 'aria-current': t.properties.id === e.objetId ? 'true' : undefined }, nomTroncon(t)),
    },
    ...(plusieursNatures ? [{ titre: 'Nature', valeur: (t: Troncon) => LIBELLES_NATURE_COURT[t.properties.nature] }] : []),
    { titre: 'Longueur', valeur: t => longueur(t.properties.longueur_m), numerique: true },
    ...influence,
    ...dpc,
    {titre:'Ajout',valeur:t=>e.selectionPersonnelle.includes(t.properties.id)?'oui':'non',rendu:t=>{
      const dedans=e.selectionPersonnelle.includes(t.properties.id); const nom=nomTroncon(t);
      const b=el('button',{type:'button',class:'bouton bouton-selection','aria-pressed':String(dedans),'aria-label':dedans?`Retirer ${nom} de ma sélection`:`Ajouter ${nom} à ma sélection`,title:dedans?'Retirer de ma sélection':'Ajouter à ma sélection'},dedans?'✓':'＋');
      b.addEventListener('click',()=>m.envoyer({type:dedans?'selection/retiree':'selection/ajoutee',id:t.properties.id}));
      return b;
    }},
  ];
  };

  const listeHaies = (e: EtatApplication, p: PaquetDonnees): HTMLElement => {
    const filtres = selectTronconsFiltres(e);
    const vide = etatVide({
      titre: p.troncons.length === 0 ? 'Aucun tronçon dans ces données' : 'Aucun tronçon ne correspond',
      message: p.troncons.length === 0 ? 'Les données sont valides mais ne contiennent aucun objet.' : 'Modifiez la recherche ou retirez des filtres.',
      action: p.troncons.length > 0 && selectFiltresActifs(e) ? bouton({ libelle: 'Retirer les filtres', surClic: () => m.envoyer({ type: 'filtres/reinitialises' }) }) : undefined,
    });
    const t = tableau(`Tronçons (${compte(filtres.length, 'résultat')})`, colonnes(e, p), filtres.slice(0, LIGNES_MAX), vide);
    if (filtres.length <= LIGNES_MAX) return t;
    return el('div', {}, t, el('p', { class: 'aide' }, `${compte(LIGNES_MAX, 'ligne')} affichées sur ${nombre(filtres.length, 0) ?? ""}. Affinez la recherche pour voir les autres.`));
  };

  const fermerFiche = (): void => {
    const id = m.lire().objetId;
    m.envoyer({ type: 'objet/selectionne', id: null });
    if (declencheur === 'carte') {
      montrerCarte();
      conteneurCarte.focus();
      return;
    }
    const b = id ? zoneHaies?.querySelector<HTMLButtonElement>(`button.lien-objet[data-id="${CSS.escape(id)}"]`) : null;
    (b ?? recherche)?.focus();
  };

  /** Couches cochées dans Couches : la légende ne montre qu’elles. */
  const couchesActives = (): Set<string> => new Set([...lateral.querySelectorAll<HTMLInputElement>('.contexte-couches input[data-couche]')].filter(i => i.checked).map(i => i.dataset['couche']!));
  lateral.addEventListener('couche-maj', () => {
    const etat = m.lire();
    if (etat.chargement.etat !== 'pret') return;
    zoneCarte.querySelector('.legende-bloc > ul.legende')?.replaceWith(legendeCarte(etat.chargement.paquet, couchesActives()));
  });

  /** Applique la coloration A1 à la carte et met à jour sa légende (bornes 1 / √max / max, échelle logarithmique). */
  const appliquerColoration = (p: PaquetDonnees): void => {
    const prio = indexPriorites(p);
    if (!colorationActive || !prio) {
      carte?.colorerSelon?.(null, 0, false);
      legendeColoration.hidden = true;
      return;
    }
    const valeurs = new Map(p.troncons.map(t => [t.properties.id, prio.parId.get(t.properties.id)?.paires_perdues ?? null] as const));
    const max = Math.max(1, ...[...valeurs.values()].map(v => v ?? 0));
    carte?.colorerSelon?.(valeurs, max, epaisseurActive);
    const milieu = Math.round(Math.sqrt(max));
    const trait = (style: string, libelle: string): HTMLElement => el('li', {}, el('span', { class: 'echantillon-trait', style, 'aria-hidden': 'true' }), libelle);
    legendeColoration.replaceChildren(
      el('p', { class: 'legende-titre' }, 'Coloré selon : paires de bois séparées'),
      el('div', { class: 'rampe', 'aria-hidden': 'true' }),
      el('div', { class: 'rampe-bornes' }, el('span', {}, '1'), el('span', {}, String(milieu)), el('span', {}, `${max} paires`)),
      el('p', { class: 'aide' }, 'Échelle logarithmique' + (epaisseurActive ? ' ; trait plus épais = valeur plus forte.' : '.')),
      el('ul', {},
        trait('border-top: 1.2px solid var(--map-haie)', '0 paire (calculé)'),
        trait('border-top: 1.5px dashed var(--map-non-calcule)', 'Non calculé (≠ 0)')),
    );
    legendeColoration.hidden = false;
    zoneCarte.querySelector('.legende-bloc')?.prepend(legendeColoration);
  };

  const placerPartage = (position: number): void => {
    positionPartage = Math.min(1, Math.max(0, position));
    const pct = Math.round(positionPartage * 100);
    partage.style.left = `${pct}%`;
    poigneePartage.setAttribute('aria-valuenow', String(pct));
    poigneePartage.setAttribute('aria-valuetext', `${pct} % de la largeur en ${comparaison?.annee ?? ''}`);
    basculeGauche.setAttribute('aria-pressed', String(positionPartage === 1));
    basculeDroite.setAttribute('aria-pressed', String(positionPartage === 0));
    carte?.positionComparaison?.(positionPartage);
  };
  const arreterComparaison = (): void => {
    comparaison = null;
    carte?.comparer?.(null);
    partage.hidden = true; etiquetteGauche.hidden = true; etiquetteDroite.hidden = true; basculeAnnee.hidden = true;
    zoneCarte.removeAttribute('data-comparaison');
    lateral.querySelectorAll<HTMLButtonElement>('.comparer-annees button[data-comparer]').forEach(b => { b.textContent = 'Comparer avec 2016'; b.setAttribute('aria-pressed', 'false'); });
    rendrePuces();
  };
  /** Charge l’ancien millésime à part et l’affiche à gauche du partage ; fiche, secteur, filtres et sélection inchangés. */
  const demarrerComparaison = async (annee: number): Promise<boolean> => {
    const entree = chronologie?.etats.find(e => e.annee === annee);
    if (!entree || anneeHistorique !== 0) return false;
    const resultat = await chargerPaquet(new URL(entree.dossier, new URL(source, base)).href);
    if (resultat.etat !== 'pret' || resultat.paquet.version.millesime !== annee) return false;
    comparaison = { annee, paquet: resultat.paquet };
    carte?.comparer?.(resultat.paquet);
    etiquetteGauche.textContent = String(annee);
    etiquetteDroite.textContent = '2016';
    basculeGauche.textContent = `Voir ${annee}`;
    basculeDroite.textContent = 'Voir 2016';
    partage.hidden = false; etiquetteGauche.hidden = false; etiquetteDroite.hidden = false; basculeAnnee.hidden = false;
    zoneCarte.dataset['comparaison'] = '';
    placerPartage(matchMedia('(max-width: 760px)').matches ? 1 : 0.5);
    lateral.querySelectorAll<HTMLButtonElement>('.comparer-annees button[data-comparer]').forEach(b => { b.textContent = 'Arrêter la comparaison'; b.setAttribute('aria-pressed', 'true'); });
    rendrePuces();
    return true;
  };
  poigneePartage.addEventListener('keydown', ev => {
    const pas: Record<string, number> = { ArrowLeft: -0.05, ArrowDown: -0.05, ArrowRight: 0.05, ArrowUp: 0.05 };
    if (ev.key in pas) placerPartage(positionPartage + pas[ev.key]!);
    else if (ev.key === 'Home') placerPartage(0);
    else if (ev.key === 'End') placerPartage(1);
    else return;
    ev.preventDefault();
  });
  poigneePartage.addEventListener('pointerdown', ev => {
    ev.preventDefault(); ev.stopPropagation();
    poigneePartage.setPointerCapture(ev.pointerId);
    const suivre = (e: PointerEvent): void => { const r = conteneurCarte.getBoundingClientRect(); placerPartage((e.clientX - r.left) / r.width); };
    const fin = (): void => { poigneePartage.removeEventListener('pointermove', suivre); poigneePartage.removeEventListener('pointerup', fin); };
    poigneePartage.addEventListener('pointermove', suivre);
    poigneePartage.addEventListener('pointerup', fin);
  });
  basculeGauche.addEventListener('click', () => placerPartage(1));
  basculeDroite.addEventListener('click', () => placerPartage(0));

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
      ...(comparaison ? [puce(`Comparaison ${comparaison.annee} | 2016`, 'partage', () => arreterComparaison())] : []),
      ...(colorationActive ? [puce('Coloré selon : influence', 'rampe', () => {
        colorationActive = false;
        lateral.querySelector<HTMLInputElement>('.colorer-selon input[value="rien"]')?.click();
      })] : []),
    );
  };

  retourFiche.addEventListener('click', () => fermerFiche());

  const rendreHaies = (e: EtatApplication, p: PaquetDonnees): void => {
    actualiserExport?.();
    if(zoneSelection){const ouvert=zoneSelection.querySelector('details')?.open;zoneSelection.replaceChildren(selectionLocale(p,e,a=>m.envoyer(a),messageStockage));if(ouvert)zoneSelection.querySelector('details')!.open=true;}
    if (zonePlages) {
      // Le curseur manipulé au clavier garde le focus après la reconstruction.
      const actif = zonePlages.contains(document.activeElement) ? document.activeElement?.getAttribute('aria-label') : null;
      zonePlages.replaceChildren(filtresPlages(p, e.filtres, f => m.envoyer({ type: 'filtres/modifies', filtres: f })));
      if (actif) zonePlages.querySelector<HTMLElement>(`[aria-label="${CSS.escape(actif)}"]`)?.focus();
    }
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
            `Trait épais brun : haie dont le retrait calculé sépare au moins une paire de bois (${p.version.millesime}). Autres haies : effet nul ou non calculé, pas « sans intérêt ».`);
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
          m.envoyer({ type: 'scenario/choisi', id });
          const s = id ? scenariosRestauration(p).find(x => x.id === id) : null;
          const emprise = s ? selectEmprise(p, s.troncons_ids) : null;
          if (emprise) carte?.cadrer(emprise);
          if (s?.candidat) carte?.afficherRestauration?.(s.candidat.geometry, m.lire().scenario.vue, true);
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
        afficherReseau: composanteId => {
          m.envoyer({ type: 'filtres/modifies', filtres: { composanteId } });
          nav.ouvrir('explorer');
          fermerFiche();
        },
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
      el('span', { class: 'compte', role: 'status' }, `${compte(n, 'tronçon')} sur ${nombre(p.troncons.length, 0) ?? ''}`),
      el('span', { class: 'compte' }, `Ma sélection : ${e.selectionPersonnelle.length+e.selectionScenarios.length}`),
    );
    nav.compte(e.selectionPersonnelle.length + e.selectionScenarios.length);
    rendrePuces();
  };

  const chargerCarte = (p: PaquetDonnees): void => {
    import('../map/adaptateur-leaflet')
      .then(({ creerCarte }) => {
        let branchement: ReturnType<typeof brancherCarte> | null = null;
        carte = creerCarte(conteneurCarte, {
          surClicObjet: id => branchement?.clic(id),
          surClicMaille: id=>{choisirMaille?.(id); nav.ouvrir('historique');},
          surEtatFond: etat => {
            etatFond.textContent = MESSAGES_FOND[etat];
            boutonFond.setAttribute('aria-pressed', String(etat !== 'inactif'));
            choixFond.querySelector<HTMLInputElement>(`input[value="${etat === 'inactif' ? 'aucun' : 'ign'}"]`)!.checked = true;
          },
        });
        branchement = brancherCarte(carte, m, {
          apresClic: () => {
            declencheur = 'carte';
            focusFiche();
          },
        });
        lateral.querySelectorAll<HTMLInputElement>('.contexte-couches input[data-couche]').forEach(i=>{if(i.checked && ['routes','hydrographie'].includes(i.dataset['couche']!))i.dispatchEvent(new Event('change'));else carte?.activerCouche(i.dataset['couche']!,i.checked);});
        new ResizeObserver(() => carte?.redimensionner()).observe(conteneurCarte);
        appliquerScenarioCarte(carte);
        zoneCarte.querySelector('.legende-bloc')?.remove();
        zoneCarte.append(
          el('div', { class: 'legende-bloc' }, legendeCarte(p, couchesActives()), bouton({ libelle: 'Sources des couches', variante: 'discret', surClic: () => ouvrirDonnees('titre-sources') })),
        );
        appliquerColoration(p);
      })
      .catch(() => {
        messageCarte.replaceChildren(etatErreur({ titre: 'Carte indisponible', message: 'Le module de carte n’a pas pu être chargé. La liste et les fiches restent utilisables.', action: bouton({ libelle: 'Afficher la liste', surClic: () => nav.ouvrir('explorer', true) }) }));
      });
  };
  boutonRecentrer.addEventListener('click', () => carte?.cadrerInitial());
  boutonFond.addEventListener('click', () => carte?.activerCouche('fond', boutonFond.getAttribute('aria-pressed') !== 'true'));

  const rendrePaquet = (e: EtatApplication, p: PaquetDonnees): void => {
    paquetRendu = p;
    if(p.extensions.chronologie.etat === 'disponible') chronologie=p.extensions.chronologie.donnees;
    const changerAnnee = async (annee: number): Promise<boolean> => {
      if (comparaison) arreterComparaison();
      const ticket=++changement;
      const entree=chronologie?.etats.find(e=>e.annee===annee);
      const dossier=annee===0?source:new URL(entree!.dossier,new URL(source,base)).href;
      const resultat=await chargerPaquet(dossier);
      if(ticket!==changement || resultat.etat!=='pret' || (annee!==0 && resultat.paquet.version.millesime!==annee)) return false;
      anneeHistorique=annee;
      m.envoyer({type:'chargement/demarre',source:dossier});
      m.envoyer({type:'chargement/termine',source:dossier,resultat});
      lateral.querySelector<HTMLSelectElement>('select[aria-label="Millésime historique"]')?.focus();
      return true;
    };
    const historique = chronologie ? explorationHistorique(chronologie, anneeHistorique, changerAnnee) : null;
    banniere.replaceChildren(...(p.fictif ? [banniereFictive(resumerChargement({ etat: 'pret', paquet: p }).banniereFictive ?? '')] : []));
    contexte.textContent = `${p.metadata.source}, état ${p.version.millesime}`;
    const mailles = p.extensions.mailles.etat === 'disponible' ? panneauMailles(p.extensions.mailles.donnees,()=>carte) : null;
    choisirMaille=mailles?.afficher??null;
    const r = champ({ libelle: 'Filtrer les identifiants de haie', nom: 'recherche', type: 'search', aide: 'Filtre par fragment d’identifiant technique ; ce champ ne recherche pas les noms de communes.', indication: 'Ex. 6271 ou Haie 6271', valeur: e.filtres.texte, surSaisie: v => m.envoyer({ type: 'filtres/modifies', filtres: { texte: v } }) });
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
    const vues = vuesDemo(p, {
      pilote: () => { m.envoyer({ type: 'secteur/choisi', code: null }); carte?.cadrerInitial(); },
      commune: code => { m.envoyer({ type: 'secteur/choisi', code }); const s = secteurDe(p, code); if (s) carte?.cadrer(s.emprise); },
      haie: id => { declencheur = 'liste'; m.envoyer({ type: 'secteur/choisi', code: null }); m.envoyer({ type: 'objet/selectionne', id }); const em = selectEmprise(p, [id]); if (em) carte?.cadrer(em); focusFiche(); },
      comparer: async a => {
        // Mobile : la fiche plein écran cacherait la carte comparée ; on la referme (filtres et sélection intacts).
        if (petitEcran() && m.lire().objetId) { m.envoyer({ type: 'objet/selectionne', id: null }); nav.agrandir(false); }
        if (comparaison?.annee === a) return true;
        if (comparaison) arreterComparaison();
        return demarrerComparaison(a);
      },
      // Filtres seulement (le secteur choisi par une vue n’en est pas un).
      filtresActifs: () => JSON.stringify(m.lire().filtres) !== JSON.stringify(FILTRES_VIDES),
      // Le message survit à la reconstruction des panneaux (changement d’année).
      memoriser: texte => { messageVue = texte; },
    }, messageVue);
    chiffres = el('div');
    zonePriorites = el('div');
    evidenceActive = false;
    zoneCandidats = el('div');
    evidenceCandidats = false;
    zoneScenarios = el('div');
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
      declencheur = 'liste';
      m.envoyer({ type: 'objet/selectionne', id: b.dataset['id'] });
      focusFiche();
    });
    defilement.replaceChildren();
    // Un panneau par intention ; les sections gardent leurs classes (tests, impression, export).
    const remplir = (id: IdPanneau, ...enfants: (HTMLElement | null | undefined)[]): void => { nav.section(id).replaceChildren(...enfants.filter((x): x is HTMLElement => Boolean(x))); };
    zonePlages = el('div');
    remplir('explorer', vues, lieu, chiffres, zonePlages, filtresListe, zoneHaies);
    if (!indexPriorites(p)) colorationActive = false;
    const colorer = el('fieldset', { class: 'colorer-selon', disabled: indexPriorites(p) ? undefined : true },
      el('legend', {}, 'Colorer la carte selon'),
      ...([['influence', 'Influence sur les liaisons entre bois'], ['rien', 'Rien (trait uniforme)']] as const).map(([v, l]) =>
        el('label', { class: 'case' }, el('input', { type: 'radio', name: 'colorer', value: v, checked: (v === 'influence') === colorationActive ? true : undefined }), l)),
      el('label', { class: 'case' }, el('input', { type: 'checkbox', name: 'epaisseur', checked: epaisseurActive ? true : undefined }), 'Épaisseur selon la valeur'),
      el('p', { class: 'aide' }, indexPriorites(p) ? 'Une haie à 0 n’est pas « sans intérêt » ; « non calculé » n’est pas 0.' : 'Classement indisponible pour ces données.'));
    colorer.addEventListener('change', ev => {
      const cible = ev.target as HTMLInputElement;
      if (cible.name === 'colorer') colorationActive = cible.value === 'influence';
      if (cible.name === 'epaisseur') epaisseurActive = cible.checked;
      appliquerColoration(p);
      rendrePuces();
    });
    remplir('cles', colorer, zonePriorites, sensibilite);
    remplir('restaurer', zoneCandidats, zoneScenarios);
    const anciens = chronologie ? chronologie.etats.filter(x => x.annee < 2016) : [];
    const choixAnnee = el('select', { 'aria-label': 'Année à comparer avec 2016' }, ...anciens.map(x => el('option', { value: String(x.annee) }, String(x.annee))));
    const boutonComparer = el('button', { type: 'button', class: 'bouton bouton--principal', 'data-comparer': '', 'aria-pressed': String(Boolean(comparaison)), disabled: anciens.length && anneeHistorique === 0 ? undefined : true },
      comparaison ? 'Arrêter la comparaison' : 'Comparer avec 2016');
    const messageComparer = el('p', { class: 'aide', role: 'status' });
    boutonComparer.addEventListener('click', async () => {
      if (comparaison) { arreterComparaison(); messageComparer.textContent = 'Comparaison arrêtée.'; return; }
      boutonComparer.disabled = true; messageComparer.textContent = 'Chargement de l’année…';
      const ok = await demarrerComparaison(Number(choixAnnee.value));
      boutonComparer.disabled = false;
      messageComparer.textContent = ok ? `${choixAnnee.value} à gauche, 2016 à droite. Faites glisser le partage ou utilisez les flèches. Tracés différents ne veut pas dire disparition.` : 'Année indisponible : carte inchangée.';
    });
    const chrono = chronologie;
    const comparer = chrono ? el('section', { class: 'comparer-annees', 'aria-labelledby': 'titre-comparer' },
      el('h3', { id: 'titre-comparer' }, 'Comparer sur la carte'),
      el('div', { class: 'rangee' }, el('label', {}, 'Année ', choixAnnee), boutonComparer),
      anneeHistorique === 0 ? null : el('p', { class: 'aide' }, 'Revenez à « Référence — 2016 » pour comparer.'),
      messageComparer,
      tableau('Haies et linéaire par année (clichés découpés au même périmètre)', [
        { titre: 'Année', valeur: (x: (typeof chrono.etats)[number]) => String(x.annee), entete: true },
        { titre: 'Haies', valeur: x => nombre(x.haies, 0) ?? '—', numerique: true },
        { titre: 'Linéaire', valeur: x => longueur(x.longueur_haies_m) ?? '—', numerique: true },
      ], chrono.etats),
      el('p', { class: 'aide' }, 'Écrire « tracés différents », jamais « disparition » : les clichés n’ont pas la même précision.'),
    ) : null;
    remplir('historique', comparer, historique, mailles?.element);
    const imageCarte = boutonExportImage(() => {
      const capture = carte?.capturer?.();
      if (!capture) return null;
      const etat = m.lire();
      const secteur = secteurDe(p, etat.secteur);
      const legendeImage: EntreeImage[] = [...zoneCarte.querySelectorAll('.legende-bloc ul.legende li')].map(li => {
        const forme = li.querySelector('svg > *') as SVGElement | null;
        const st = forme ? getComputedStyle(forme) : null;
        const libelle = li.textContent?.trim() ?? '';
        if (forme?.tagName === 'rect') return { libelle, trait: { remplissage: st!.fill, contour: st!.stroke } };
        const tirets = (st?.strokeDasharray && st.strokeDasharray !== 'none') ? st.strokeDasharray.split(/[ ,]+/).map(parseFloat).filter(n => !Number.isNaN(n)) : [];
        return { libelle, trait: { couleur: st?.stroke ?? '#6b7770', largeur: parseFloat(st?.strokeWidth ?? '2'), tirets } };
      });
      const racine = getComputedStyle(document.documentElement);
      if (colorationActive) legendeImage.push(
        { libelle: '0 paire (calculé)', trait: { couleur: racine.getPropertyValue('--map-haie').trim(), largeur: 1.2, tirets: [] } },
        { libelle: 'Non calculé (≠ 0)', trait: { couleur: racine.getPropertyValue('--map-non-calcule').trim(), largeur: 1.5, tirets: [2, 4] } });
      const bornes = [...legendeColoration.querySelectorAll('.rampe-bornes span')].map(s => s.textContent ?? '');
      const echelle = zoneCarte.querySelector<HTMLElement>('.leaflet-control-scale-line');
      const src = sourceDeCouche(p, 'troncons');
      return {
        carte: capture,
        titre: `Haies du bocage — ${secteur ? secteur.nom : 'pilote'} — ${p.version.millesime}`,
        legende: legendeImage,
        rampe: colorationActive ? { titre: 'Paires de bois séparées (échelle log)', paliers: [1, 2, 3, 4, 5].map(k => racine.getPropertyValue(`--map-rampe-${k}`).trim()), bornes } : undefined,
        echelle: echelle ? { texte: echelle.textContent ?? '', largeurPx: echelle.offsetWidth, largeurCartePx: conteneurCarte.clientWidth } : undefined,
        source: `${p.metadata.source}${src ? `, ${src.licence}` : ''}`,
        annee: p.version.millesime,
        mentions: [
          `${p.version.millesime} ne décrit pas le terrain actuel.`,
          'Fond de plan exclu ; couches vectorielles seulement.',
          ...(comparaison ? [`Carte partagée : ${comparaison.annee} à gauche, ${p.version.millesime} à droite. Tracés différents ne veut pas dire disparition.`] : []),
          ...(p.fictif ? ['Données fictives de démonstration.'] : []),
        ],
      };
    });
    remplir('selection', zoneSelection, exports.element, imageCarte);
    remplir('couches', controlesContexte(p, () => carte), el('div', { class: 'fond-carte' }, choixFond, el('p', { class: 'aide' }, 'Raccourci : bouton « Fond IGN » en haut de la carte. Sans fond, aucune requête ne sort du site.')));
    remplir('sources', vueDonnees(p));
    remplir('offline', panneauHorsLigne());
    // Rechargement voulu après préparation hors connexion : le module rouvre sa section, on rouvre son panneau.
    if (nav.section('offline').querySelector('details.hors-ligne[open]')) nav.ouvrir('offline');
    rendreHaies(e, p);
    deplierSections();
    if (!carte) chargerCarte(p);
    else { zoneCarte.querySelector('.legende-bloc')?.remove(); zoneCarte.append(el('div',{class:'legende-bloc'},legendeCarte(p, couchesActives()),bouton({libelle:'Sources des couches',variante:'discret',surClic:()=>ouvrirDonnees('titre-sources')}))); appliquerColoration(p); rendrePuces(); }
  };

  /**
   * Options visibles sans clic : dans chaque panneau, les sections principales sont dépliées à la construction.
   * Restent repliés les blocs de détail (définitions, méthode, provenance, sous-listes). Un repli manuel est conservé
   * aux rendus suivants, car chaque module recopie l’état ouvert de sa section précédente.
   */
  const DETAILS_REPLIES = new Set(['Définitions et périmètre', 'Périmètres des calculs et des statistiques']);
  const deplierSections = (): void => {
    for (const d of lateral.querySelectorAll<HTMLDetailsElement>('.panneau-section details')) {
      if (d.parentElement?.closest('details')) continue;
      const titre = d.querySelector(':scope > summary')?.textContent?.trim() ?? '';
      if (!DETAILS_REPLIES.has(titre)) d.open = true;
    }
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
    const r = resumerChargement(c);
    contexte.textContent = '';
    messageCarte.replaceChildren(etatVide({ titre: 'Aucune donnée à afficher', message: 'La carte s’affichera quand les données seront chargées.' }));
    const reessayer = bouton({ libelle: 'Réessayer', variante: 'principal', surClic: () => void chargerDans(m, source) });
    const details = c.etat === 'invalide' ? el('ul', { class: 'liste-problemes' }, ...c.problemes.map(p => el('li', {}, `${p.fichier}${p.chemin ? ` (${p.chemin})` : ''} : ${p.message}`))) : null;
    defilement.replaceChildren(etatErreur({ titre: r.titre, message: r.detail, action: c.etat === 'echec' ? reessayer : undefined }), ...(details ? [details] : []));
  });
  void chargerDans(m, source);
}
