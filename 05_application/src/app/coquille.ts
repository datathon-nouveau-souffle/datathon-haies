/**
 * Coquille de l’application (étape 3) : disposition DESIGN.md branchée sur l’état partagé (étape 2).
 * Ouverte avec `?paquet=<dossier relatif>`. La carte Leaflet, la sélection et la fiche arrivent à l’étape 4.
 */
import type { PaquetDonnees } from '../core/contracts/modele';
import { ETATS_TRONCON, NATURES, type EtatTroncon, type Nature, type Troncon } from '../core/contracts/v0_2';
import type { EtatApplication } from '../core/state/etat';
import { creerMagasin, chargerDans, type Magasin } from '../core/state/magasin';
import { selectFiltresActifs, selectTronconsFiltres } from '../core/state/selecteurs';
import { FONCTIONS, entreesFonction, resumerChargement } from '../features/f22';
import { compte, longueur, nombre } from '../shared/format/nombres';
import { banniereFictive, bouton, cases, champ, el, etatChargement, etatErreur, etatVide, legende, onglets, tableau, type Colonne } from '../shared/ui';

/** Au-delà, la liste invite à affiner la recherche (la virtualisation viendra avec F01/F04). */
export const LIGNES_MAX = 200;

const LIBELLES_NATURE: Record<Nature, string> = { haie: 'Haies', CR: 'Chemins ruraux', ZB: 'Zones boisées linéaires' };
const LIBELLES_ETAT: Record<EtatTroncon, string> = { existant: 'Existants (2016)', candidat_restauration: 'Candidats à restaurer' };

/** Refuse les adresses externes : seuls les dossiers du même site sont lus. */
export function sourceAutorisee(valeur: string, base: string): string | null {
  try {
    const u = new URL(valeur.endsWith('/') ? valeur : `${valeur}/`, base);
    return u.origin === new URL(base).origin ? u.href : null;
  } catch {
    return null;
  }
}

const colonnesTroncons: readonly Colonne<Troncon>[] = [
  { titre: 'Identifiant', valeur: t => t.properties.id, entete: true },
  { titre: 'Nature', valeur: t => t.properties.nature },
  { titre: 'Longueur', valeur: t => longueur(t.properties.longueur_m), numerique: true },
  { titre: 'dPC', valeur: t => nombre(t.properties.dpc, 3), numerique: true },
];

function listeHaies(m: Magasin, etat: EtatApplication, p: PaquetDonnees): HTMLElement {
  const filtres = selectTronconsFiltres(etat);
  const visibles = filtres.slice(0, LIGNES_MAX);
  const vide = etatVide({
    titre: p.troncons.length === 0 ? 'Aucun tronçon dans ce paquet' : 'Aucun tronçon ne correspond',
    message: p.troncons.length === 0 ? 'Le paquet est valide mais ne contient aucun objet.' : 'Modifiez la recherche ou retirez des filtres.',
    action: p.troncons.length > 0 && selectFiltresActifs(etat) ? bouton({ libelle: 'Retirer les filtres', surClic: () => m.envoyer({ type: 'filtres/reinitialises' }) }) : undefined,
  });
  const t = tableau(`Tronçons (${compte(filtres.length, 'résultat')})`, colonnesTroncons, visibles, vide);
  if (filtres.length <= LIGNES_MAX) return t;
  return el('div', {}, t, el('p', { class: 'aide' }, `${compte(LIGNES_MAX, 'ligne')} affichées sur ${filtres.length}. Affinez la recherche pour voir les autres.`));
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
  );
}

function legendeCarte(p: PaquetDonnees): HTMLElement {
  const a = (pred: (t: Troncon) => boolean): boolean => p.troncons.some(pred);
  return legende('Légende de la carte', [
    { motif: 'haie', libelle: 'Haie existante', disponible: a(t => t.properties.nature === 'haie' && t.properties.etat === 'existant') },
    { motif: 'candidat', libelle: 'Liaison candidate', disponible: a(t => t.properties.etat === 'candidat_restauration') },
    { motif: 'chemin', libelle: 'Chemin rural', disponible: a(t => t.properties.nature === 'CR') },
    { motif: 'bois', libelle: 'Boisement', disponible: p.boisements.length > 0 },
    { motif: 'eau', libelle: 'Cours d’eau', disponible: false },
  ]);
}

export function mountCoquille(root: HTMLElement, valeur: string, base = location.href): void {
  const source = sourceAutorisee(valeur, base);
  const app = el('div', { class: 'app', 'data-vue': 'liste' });
  const banniere = el('div');
  const contexte = el('p', { class: 'contexte' }, 'Chargement…');
  const boutonDonnees = bouton({ libelle: 'Données et sources', variante: 'discret' });
  const entete = el('header', { class: 'entete' }, el('h1', {}, 'Haies du bocage'), contexte, el('div', { class: 'actions' }, boutonDonnees));

  const boutonListe = bouton({ libelle: 'Liste', presse: true });
  const boutonCarte = bouton({ libelle: 'Carte', presse: false });
  const vue = (v: 'liste' | 'carte'): void => {
    app.dataset['vue'] = v;
    boutonListe.setAttribute('aria-pressed', String(v === 'liste'));
    boutonCarte.setAttribute('aria-pressed', String(v === 'carte'));
  };
  boutonListe.addEventListener('click', () => vue('liste'));
  boutonCarte.addEventListener('click', () => vue('carte'));
  const bascule = el('nav', { class: 'bascule-vue', 'aria-label': 'Affichage' }, boutonListe, boutonCarte);

  const defilement = el('div', { class: 'defilement' }, etatChargement());
  const pied = el('div', { class: 'pied' });
  const lateral = el('aside', { class: 'lateral', id: 'contenu', 'aria-label': 'Recherche, filtres et liste', tabindex: '-1' }, defilement, pied);
  const fondCarte = el('div', { class: 'fond-carte' });
  const zoneCarte = el('section', { class: 'zone-carte', 'aria-label': 'Carte' }, fondCarte);

  app.append(el('a', { class: 'lien-evitement', href: '#contenu' }, 'Aller à la liste'), banniere, entete, bascule, el('div', { class: 'espace' }, lateral, zoneCarte));
  root.replaceChildren(app);

  if (!source) {
    defilement.replaceChildren(etatErreur({ titre: 'Adresse refusée', message: 'Seuls les dossiers de ce site peuvent être ouverts. Indiquez une adresse relative, par exemple ?paquet=data/.' }));
    contexte.textContent = '';
    return;
  }

  const m = creerMagasin();
  let ongletActif = 'haies';
  let recherche: HTMLInputElement | null = null;
  let listeConteneur: HTMLElement | null = null;
  let paquetRendu: PaquetDonnees | null = null;

  const rendreListe = (e: EtatApplication, p: PaquetDonnees): void => {
    listeConteneur?.replaceChildren(listeHaies(m, e, p));
    const n = selectTronconsFiltres(e).length;
    pied.replaceChildren(el('span', { class: 'compte', role: 'status' }, `${compte(n, 'tronçon')} sur ${p.troncons.length}`));
  };

  const rendrePaquet = (e: EtatApplication, p: PaquetDonnees): void => {
    paquetRendu = p;
    banniere.replaceChildren(...(p.fictif ? [banniereFictive(resumerChargement({ etat: 'pret', paquet: p }).banniereFictive ?? '')] : []));
    contexte.textContent = `${p.metadata.source}, état ${p.version.millesime}`;
    const r = champ({ libelle: 'Rechercher une haie', nom: 'recherche', type: 'search', indication: 'Identifiant, par ex. haies_061:12…', valeur: e.filtres.texte, surSaisie: v => m.envoyer({ type: 'filtres/modifies', filtres: { texte: v } }) });
    recherche = r.input;
    const naturesPresentes = NATURES.filter(n => p.troncons.some(t => t.properties.nature === n));
    const etatsPresents = ETATS_TRONCON.filter(s => p.troncons.some(t => t.properties.etat === s));
    listeConteneur = el('div');
    const haies = el(
      'div',
      { class: 'defilement-interne' },
      r.racine,
      naturesPresentes.length > 1 ? cases('Nature', 'nature', naturesPresentes.map(n => ({ valeur: n, libelle: LIBELLES_NATURE[n] })), e.filtres.natures, v => m.envoyer({ type: 'filtres/modifies', filtres: { natures: v } })) : null,
      etatsPresents.length > 1 ? cases('État', 'etat', etatsPresents.map(s => ({ valeur: s, libelle: LIBELLES_ETAT[s] })), e.filtres.etats, v => m.envoyer({ type: 'filtres/modifies', filtres: { etats: v } })) : null,
      listeConteneur,
    );
    defilement.replaceChildren(
      onglets('Panneau latéral', [
        { id: 'haies', libelle: 'Haies', contenu: haies },
        { id: 'donnees', libelle: 'Données', contenu: vueDonnees(p) },
      ], ongletActif, id => (ongletActif = id)),
    );
    fondCarte.replaceChildren(etatVide({ titre: 'Carte en préparation', message: 'La carte interactive arrive à l’étape suivante. La liste donne déjà accès à tous les tronçons.', action: bouton({ libelle: 'Afficher la liste', surClic: () => vue('liste') }) }));
    zoneCarte.querySelector('.legende')?.remove();
    zoneCarte.append(legendeCarte(p));
    rendreListe(e, p);
  };

  boutonDonnees.addEventListener('click', () => {
    vue('liste');
    const onglet = defilement.querySelector<HTMLButtonElement>('[role="tab"][aria-controls$="donnees-panneau"]');
    onglet?.click();
    onglet?.focus();
  });

  m.abonner((e, avant) => {
    const c = e.chargement;
    if (c.etat === 'pret') {
      if (c.paquet !== paquetRendu) rendrePaquet(e, c.paquet);
      else if (e.filtres !== avant.filtres) rendreListe(e, c.paquet);
      if (recherche && document.activeElement !== recherche) recherche.value = e.filtres.texte;
      return;
    }
    paquetRendu = null;
    banniere.replaceChildren();
    pied.replaceChildren();
    fondCarte.replaceChildren();
    if (c.etat === 'en_cours' || c.etat === 'inactif') {
      defilement.replaceChildren(etatChargement());
      return;
    }
    const r = resumerChargement(c);
    contexte.textContent = '';
    const reessayer = bouton({ libelle: 'Réessayer', variante: 'principal', surClic: () => void chargerDans(m, source) });
    const details = c.etat === 'invalide' ? el('ul', { class: 'liste-problemes' }, ...c.problemes.map(p => el('li', {}, `${p.fichier}${p.chemin ? ` (${p.chemin})` : ''} : ${p.message}`))) : null;
    defilement.replaceChildren(etatErreur({ titre: r.titre, message: r.detail, action: c.etat === 'echec' ? reessayer : undefined }), ...(details ? [details] : []));
  });
  void chargerDans(m, source);
}
