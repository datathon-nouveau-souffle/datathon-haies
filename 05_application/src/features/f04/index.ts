// F04 — Fiche détaillée d’une haie ou d’un boisement (docs/mvp/features/F04.md).
// `contenuFiche` est pur (testable sans navigateur) ; `construireFiche` le rend en DOM.
// Règles : null → « non calculé » ; 0 calculé → « 0 (calculé) » ; attributs source séparés des résultats ;
// état de référence daté ; aucune hauteur/largeur inventée ; aucune note de biodiversité.
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { Boisement, Troncon } from '../../core/contracts/v0_2';
import { longueur, nombre, surface } from '../../shared/format/nombres';
import { bouton, el } from '../../shared/ui';
import { blocDefinitions, sourceDeCouche, type CleDefinition } from '../f21';
import { panneauIndice } from './indice';
import { encadre, niveauxLecture, question } from '../../shared/ui/lecture';
import { reseauAssocie } from '../f05';
import { indexPriorites, liaisonsCoupees, libelleCourt, MESURES_DIFFERENTES, precautionClassement } from '../f09';
import { compte } from '../../shared/format/nombres';

export type Objet = { readonly genre: 'troncon'; readonly objet: Troncon } | { readonly genre: 'boisement'; readonly objet: Boisement };

export interface Ligne {
  readonly libelle: string;
  /** `null` : non calculé / absent, affiché comme tel. */
  readonly valeur: string | null;
  /** Valeur exacte (infobulle et export), si différente de l’affichage arrondi. */
  readonly exacte?: string;
  readonly absent?: string;
}

export interface ContenuFiche {
  readonly titre: string;
  readonly sousTitre: string;
  readonly reference: string;
  readonly source: readonly Ligne[];
  readonly calcules: readonly Ligne[];
  readonly provenance: readonly Ligne[];
  readonly composanteId: string | null;
}

const NATURES: Record<string, string> = { haie: 'Haie', CR: 'Croissillon', ZB: 'Haie devenue friche' };
const ETATS: Record<string, string> = { existant: 'Existante dans la référence', candidat_restauration: 'Candidate à la restauration (non existante)' };

/** dPC : null → non calculé ; 0 → « 0 (calculé) » pour ne jamais confondre absence et zéro mesuré. */
export function valeurCalculee(v: number | null, unite: string | null): string | null {
  if (v === null) return null;
  const n = nombre(v, 4) ?? '';
  return `${v === 0 ? '0 (calculé)' : n}${unite && unite !== 'sans_unite' ? ` ${unite}` : ''}`;
}

export function contenuFiche(p: PaquetDonnees, o: Objet): ContenuFiche {
  const millesime = p.version.millesime;
  const ind = p.metadata.indicateur;
  const provenance: Ligne[] = [
    { libelle: 'Source', valeur: sourceDeCouche(p, o.genre === 'boisement' ? 'boisements' : 'troncons')?.producteur ?? p.metadata.source },
    { libelle: 'Licence', valeur: sourceDeCouche(p, o.genre === 'boisement' ? 'boisements' : 'troncons')?.licence ?? null, absent: 'non documentée dans ce paquet' },
    { libelle: 'Millésime de référence', valeur: String(millesime) },
    { libelle: 'Paramètres de calcul', valeur: `${p.version.parametres_hash.slice(0, 12)}…`, exacte: p.version.parametres_hash },
    { libelle: 'Nature des données', valeur: p.fictif ? 'Fictives (démonstration)' : 'Réelles' },
  ];
  if (o.genre === 'boisement') {
    const b = o.objet.properties;
    return {
      titre: `Boisement ${b.id}`,
      sousTitre: 'Boisement',
      reference: `Présent dans la référence ${millesime}. Aucune affirmation sur son état actuel.`,
      source: [
        { libelle: 'Surface', valeur: surface(b.surface_m2), exacte: `${b.surface_m2} m²` },
        { libelle: 'Identifiant source', valeur: b.source_uid ?? b.id },
      ],
      calcules: [{ libelle: 'Composante de réseau', valeur: b.composante_id ?? null, absent: 'non calculée' }],
      provenance,
      composanteId: b.composante_id ?? null,
    };
  }
  const t = o.objet.properties;
  const candidat = t.etat === 'candidat_restauration';
  return {
    titre: `${NATURES[t.nature] ?? t.nature} ${t.id}`,
    sousTitre: ETATS[t.etat] ?? t.etat,
    reference: candidat
      ? 'Tronçon candidat : liaison envisagée, absente de la référence. Ce n’est pas une haie existante.'
      : `Présente dans la référence ${millesime}. Aucune affirmation sur son état actuel.`,
    source: [
      { libelle: 'Nature', valeur: NATURES[t.nature] ?? t.nature },
      { libelle: 'Longueur', valeur: longueur(t.longueur_m), exacte: `${t.longueur_m} m` },
      { libelle: 'Identifiant source', valeur: t.source_uid },
    ],
    calcules: [
      { libelle: 'Composante de réseau', valeur: t.composante_id, absent: 'non calculée' },
      {
        libelle: ind ? `${ind.libelle ?? ind.id}` : 'Indicateur de connectivité',
        valeur: valeurCalculee(t.dpc, ind?.unite ?? null),
        absent: ind ? 'non calculé' : p.extensions.priorites.etat === 'disponible' ? 'non calculé (D01 a retenu l’influence structurelle, expliquée ci-dessous)' : 'non calculé (aucun indicateur livré dans ce paquet ; voir D01)',
        ...(t.dpc !== null ? { exacte: String(t.dpc) } : {}),
      },
    ],
    provenance,
    composanteId: t.composante_id,
  };
}

const CLES_FICHE: Record<Objet['genre'], readonly CleDefinition[]> = {
  troncon: ['troncon', 'longueur_m', 'composante_id', 'influence_paires_bois', 'dpc', 'millesime', 'parametres'],
  boisement: ['surface_m2', 'composante_id', 'millesime', 'parametres'],
};

export interface ActionsFiche {
  ouvrirVoisine?: (id: string) => void;
  readonly fermer: () => void;
  readonly afficherReseau: (composanteId: string) => void;
  readonly basculerSelection: () => void;
  /** Centre la carte sur l’objet (bouton « Voir sur la carte »). */
  readonly voirCarte?: () => void;
  /** Ouvre le catalogue des sources (F21) sur la source de l’objet. */
  readonly voirSource: () => void;
}

function liste(titre: string, lignes: readonly Ligne[]): HTMLElement {
  const dl = el('dl', { class: 'fiche-attributs' });
  for (const l of lignes) {
    dl.append(
      el('dt', {}, l.libelle),
      l.valeur === null
        ? el('dd', { class: 'valeur-absente' }, l.absent ?? 'non calculé')
        : el('dd', { title: l.exacte, translate: 'no' }, l.valeur),
    );
  }
  return el('section', { class: 'fiche-section', 'aria-label': titre }, el('h3', {}, titre), dl);
}

/** `complements` : sections rendues par d’autres fonctions (ex. explication F10), insérées après les résultats calculés. */
export function construireFiche(p: PaquetDonnees, o: Objet, dansSelection: boolean, actions: ActionsFiche, complements: readonly HTMLElement[] = []): HTMLElement {
  const c = contenuFiche(p, o);
  const props=o.objet.properties as unknown as Record<string,unknown>;
  const dates = ['annee_appa_brute','annee_disp_brute'].filter(k=>k in props).map(k=>el('p',{},`${k} : ${props[k] === null ? 'non renseignée' : String(props[k])}. Valeur brute ; 0/vide ne constituent pas une année.`));
  const calcule = o.genre === 'troncon' && p.version.millesime === 2016 && !p.fictif;
  // Nom court partout (« Haie 6621 · 216 m ») ; l’identifiant complet reste en infobulle et dans l’onglet Expert.
  const titreCourt = calcule ? `${NATURES[(o.objet as Troncon).properties.nature] ?? 'Haie'} ${libelleCourt(o.objet.properties.id).replace(/^Haie /, '')} · ${longueur((o.objet as Troncon).properties.longueur_m)}` : c.titre;
  const titre = el('h2', { tabindex: '-1', class: 'fiche-titre', title: o.objet.properties.id }, titreCourt);
  const selection = bouton({ libelle: dansSelection ? 'Retirer de ma sélection' : 'Ajouter à ma sélection', presse: dansSelection, surClic: actions.basculerSelection });
  const reseau = c.composanteId ? bouton({ libelle: 'Voir le réseau associé', variante: 'discret', surClic: () => actions.afficherReseau(c.composanteId!) }) : null;
  const voirCarte = actions.voirCarte ? bouton({ libelle: 'Voir sur la carte', variante: 'discret', surClic: actions.voirCarte }) : null;
  const l = calcule ? liaisonsCoupees(indexPriorites(p), o.objet.properties.id) : null;
  const blocLiaisons = encadre('Liaisons coupées si elle disparaît', el('p', { class: 'lecture-resultat' },
    l === null ? 'Non calculé.' : l.paires === 0 ? 'Aucune liaison entre bois n’est coupée.'
      : `${l.paires} des ${compte(l.reference, 'liaison')} entre bois de la zone sont coupées (${Math.round(l.pourcent)} %).`),
    ...(l && l.paires > 0 ? [el('p', {}, 'Aucun autre chemin ne les remplace.')] : []),
    ...(l && l.paires === 0 ? [el('p', {}, '0 liaison coupée ne veut pas dire que la haie est inutile (abri, nourriture…).')] : []));
  const referenceEl = el('p', { class: 'fiche-reference' }, c.reference);
  const groupe = c.composanteId ? reseauAssocie(p, c.composanteId) : null;
  const publicContenu = calcule ? el('div', { class: 'lecture-rubriques' },
    blocLiaisons,
    panneauIndice(p, o.objet.properties.id, true),
    el('p', {}, MESURES_DIFFERENTES),
    // Une seule précaution visible : la sensibilité du classement ; les autres sont dans l’onglet Expert.
    el('p', { class: 'aide precaution' }, ...precautionClassement(p).map((t, i) => (i ? ` ${t}` : t)))) : el('div', {class:'lecture-rubriques'},
    encadre('Réseau associé',
      el('p', {class:'lecture-resultat'}, groupe ? `${groupe.haies} haie(s) et ${groupe.bois} boisement(s) dans ce réseau.` : 'Aucun réseau associé renseigné.'),
      question('Pourquoi cet élément fait-il partie de ce réseau ?', groupe
        ? 'Sur la carte, des haies et des boisements se touchent de proche en proche. Ces contacts relient cet élément aux autres membres du groupe.'
        : 'Ce jeu de données ne fournit pas de groupe de contacts pour cet élément.'),
      question('Que représente ce réseau ?', 'Il décrit les contacts sur la carte. Seules les haies voisines qui touchent directement la haie étudiée peuvent contribuer à son score global.')),
    ...(calcule ? [panneauIndice(p, o.objet.properties.id, true)] : [encadre('Scores', el('p', {}, 'Les scores individuel et global sont disponibles pour les haies du jeu de référence 2016.'))]),
    encadre('Sur la carte', el('p', {}, o.genre === 'troncon' ? `Tracé de ${longueur(o.objet.properties.longueur_m)}.` : `Surface cartographiée de ${surface(o.objet.properties.surface_m2)}.`),
      question('De quand datent ces informations ?', `Cette fiche décrit les données cartographiées en ${p.version.millesime}.`)));
  const fiche = el(
    'article',
    { class: 'fiche', 'aria-labelledby': '' },
    el('div', { class: 'fiche-entete' }, el('p', { class: 'fiche-genre' }, calcule ? `Haie présente sur la carte de ${p.version.millesime}` : c.sousTitre), titre),
    ...(calcule ? [] : [referenceEl]),
    niveauxLecture('Niveau de détail de la fiche', publicContenu, el('div', {class:'lecture-rubriques'},
    ...(calcule ? [referenceEl] : []),
    encadre('Attributs et résultats', liste('Attributs source', c.source), ...dates,
    liste('Résultats calculés', c.calcules)),
    encadre('Réseau associé', ...(reseau ? [reseau] : []),
    ...(o.genre === 'troncon' ? [el('section',{'aria-label':'Pourquoi ce réseau associé'},el('h3',{},'Pourquoi ce réseau associé ?'),el('p',{},c.composanteId ? `Cette haie appartient à la composante ${c.composanteId} du réseau livré en ${p.version.millesime}. Les haies et boisements y sont reliés par une succession de contacts géométriques exacts, sans combler les écarts. Tous ne touchent donc pas directement cette haie.` : 'Aucune composante de réseau n’est renseignée pour cette haie.'),el('p',{},'Le quartier utilisé pour la note est plus restreint : seules les haies au contact direct de celle-ci et dans la même composante contribuent. Les autres haies de la composante ne contribuent pas à cette moyenne. Routes et proximité visuelle ne créent aucun lien ; ce réseau ne démontre pas un passage animal.'))] : []),
    ),
    ...(calcule ? [panneauIndice(p, o.objet.properties.id, false, actions.ouvrirVoisine)] : []),
    ...complements,
    liste('Provenance', c.provenance),
    el('p', {}, bouton({ libelle: 'Voir la source et la licence', variante: 'discret', surClic: actions.voirSource })),
    el('details', { class: 'fiche-definitions' }, el('summary', {}, 'Définitions des champs'), blocDefinitions(CLES_FICHE[o.genre])),
    )),
    el('div', { class: 'rangee fiche-actions' }, selection, voirCarte),
  );
  const idTitre = `fiche-${o.objet.properties.id}`.replace(/[^\w-]/g, '_');
  titre.id = idTitre;
  fiche.setAttribute('aria-labelledby', idTitre);
  fiche.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      actions.fermer();
    }
  });
  return fiche;
}
