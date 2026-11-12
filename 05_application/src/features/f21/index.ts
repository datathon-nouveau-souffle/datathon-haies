import { perimetres } from '../../core/data/perimetres';
// F21 — Sources, définitions et limites (docs/mvp/features/F21.md).
// Une seule définition par terme (DEFINITIONS), reprise telle quelle par la fiche, l’onglet Données
// et le futur export. Tout est embarqué : lisible hors ligne, les liens externes ne font que compléter.
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { Source } from '../../core/contracts/v0_3';
import { el } from '../../shared/ui';

export interface Definition {
  readonly terme: string;
  /** Ce que la valeur mesure. */
  readonly definition: string;
  /** Comment la lire, et ce qu’elle ne dit pas. */
  readonly interpretation: string;
}

export const DEFINITIONS = {
  troncon: {
    terme: 'Tronçon',
    definition: 'Un objet linéaire du jeu source, gardé entier (pas de découpe aux croisements).',
    interpretation: 'Un tronçon peut couvrir plusieurs portions de haie reliées ; deux haies qui se croisent restent deux objets.',
  },
  longueur_m: {
    terme: 'Longueur',
    definition: 'Longueur géométrique du tronçon, calculée par le producteur en Lambert 93 (EPSG:2154).',
    interpretation: 'Mesure du tracé numérisé, pas du linéaire réellement planté ; arrondie à l’affichage, exacte dans l’export.',
  },
  surface_m2: {
    terme: 'Surface',
    definition: 'Surface du polygone de boisement, calculée en Lambert 93 (EPSG:2154).',
    interpretation: 'Emprise cartographiée au millésime de référence, pas une surface forestière actuelle.',
  },
  composante_id: {
    terme: 'Composante de réseau',
    definition: 'Groupe d’objets (haies et bois) qui se touchent directement, sans tolérance (0 m).',
    interpretation: 'Deux objets séparés de quelques mètres sont dans des composantes différentes : c’est un diagnostic de contacts, pas une connectivité écologique validée.',
  },
  influence_paires_bois: {
    terme: 'Influence sur les liaisons entre bois',
    definition: 'Paires de bois qui ne sont plus reliées par le réseau cartographié quand le calcul retire tous les segments d’une haie, en % des paires reliées dans la référence 2016 (méthode D01 « influence_paires_bois_v1 »).',
    interpretation: 'Mesure structurelle de contacts exacts, sans distance de déplacement ni qualité d’habitat ; ce n’est pas un dPC. « 0 (calculé) » ne signifie pas une haie sans intérêt écologique. Ne pas présenter ce classement comme robuste : sa sensibilité aux raccords (D03) est restituée à part (F17).',
  },
  dpc: {
    terme: 'Indicateur de connectivité (dPC)',
    definition: 'Contribution d’un objet à la connectivité du réseau selon un indicateur probabiliste (PC).',
    interpretation: 'Non retenu en D01 : reste « non calculé » sur le pilote ; l’influence structurelle est publiée dans un champ séparé. « 0 (calculé) » signifie un résultat calculé nul, pas une absence.',
  },
  millesime: {
    terme: 'Millésime',
    definition: 'Année de l’état décrit par la donnée (ici 2016).',
    interpretation: 'Différent de la date de récupération du fichier : une donnée récupérée en 2026 peut décrire 2016.',
  },
  parametres: {
    terme: 'Paramètres de calcul',
    definition: 'Réglages utilisés par le producteur (tolérance de raccord, distance maximale…), identifiés par une empreinte SHA-256.',
    interpretation: 'Deux résultats ne sont comparables que si leurs empreintes de paramètres sont identiques.',
  },
} as const satisfies Record<string, Definition>;
export type CleDefinition = keyof typeof DEFINITIONS;

/** Couches affichables et leur libellé. Le fond IGN n’est pas dans le paquet : sa source est embarquée ici. */
export const COUCHES: Readonly<Record<string, string>> = { troncons: 'Haies (tronçons)', boisements: 'Boisements', routes:'Routes (contexte)', hydrographie:'Hydrographie (contexte)' };

export const SOURCE_FOND_IGN: Source = {
  source_id: 'fond-ign',
  titre: 'Plan IGN v2 (fond de carte activé au démarrage en ligne)',
  producteur: 'IGN, Géoplateforme',
  licence: 'Licence Ouverte 2.0',
  statut: 'controlee',
  url: 'https://geoservices.ign.fr/services-geoplateforme-diffusion',
  millesime: null,
  date_recuperation: null,
  empreinte_sha256: null,
  transformations: ['Tuiles chargées depuis le service IGN, jamais mises en cache par l’application'],
};

export interface Catalogue {
  readonly sources: readonly Source[];
  /** Couche présente dans le paquet sans source déclarée : signalée, jamais devinée. */
  readonly couchesSansSource: readonly string[];
  /** Pourquoi le catalogue est incomplet (extension absente, invalide…), ou `null`. */
  readonly alerte: string | null;
}

export function catalogue(p: PaquetDonnees): Catalogue {
  const ext = p.extensions.sources;
  const sources = ext.etat === 'disponible' ? ext.donnees.sources : [];
  const presentes = Object.keys(COUCHES).filter(c => c === 'troncons' ? p.troncons.length > 0 : c === 'boisements' ? p.boisements.length > 0 : Boolean(p.manifeste?.fichiers.contexte));
  const couvertes = new Set(sources.flatMap(s => s.couches ?? []));
  const alerte =
    ext.etat === 'disponible'
      ? null
      : ext.etat === 'absente'
        ? `Catalogue des sources non fourni par ce paquet. Provenance déclarée : « ${p.metadata.source} ».`
        : `Catalogue des sources illisible ou refusé ; provenance déclarée : « ${p.metadata.source} ».`;
  return { sources, couchesSansSource: presentes.filter(c => !couvertes.has(c)), alerte };
}

/** Identifiant d’ancre stable d’une source ou d’une définition dans l’onglet Données. */
export const ancre = (type: 'source' | 'definition', id: string): string => `${type}-${id.replace(/[^\w-]/g, '_')}`;

export function sourceDeCouche(p: PaquetDonnees, couche: 'troncons' | 'boisements'): Source | null {
  return catalogue(p).sources.find(s => s.couches?.includes(couche)) ?? null;
}

function blocSource(s: Source): HTMLElement {
  const lignes: [string, string][] = [
    ['Producteur', s.producteur],
    ['Licence', s.statut === 'controlee' ? `${s.licence} (lecture documentée)` : `${s.licence} (à vérifier : ressource seulement repérée)`],
    ['Millésime observé', s.millesime === null ? 'non précisé' : String(s.millesime)],
    ['Récupération', s.date_recuperation ?? 'non précisée'],
  ];
  if (s.couches?.length) lignes.push(['Couches', s.couches.map(c => COUCHES[c] ?? c).join(', ')]);
  if (s.empreinte_sha256) lignes.push(['Empreinte du fichier reçu', `${s.empreinte_sha256.slice(0, 16)}…`]);
  const dl = el('dl', { class: 'fiche-attributs' });
  for (const [k, v] of lignes) dl.append(el('dt', {}, k), el('dd', { translate: 'no' }, v));
  return el(
    'article',
    { class: 'source' },
    el('h4', {}, s.titre),
    el('p', { class: 'aide' }, s.statut === 'controlee' ? 'Source contrôlée' : 'Ressource candidate, non utilisée pour les calculs'),
    dl,
    s.transformations.length ? el('ul', { class: 'liste-problemes', 'aria-label': 'Transformations' }, ...s.transformations.map(t => el('li', {}, t))) : null,
    el('p', {}, el('a', { href: s.url, rel: 'noopener', target: '_blank' }, 'Fiche du producteur (nouvel onglet)')),
  );
}

/** `ancres` : seul l’onglet Données porte les identifiants (un `id` doit rester unique dans la page). */
export function blocDefinitions(cles: readonly CleDefinition[] = Object.keys(DEFINITIONS) as CleDefinition[], ancres = false): HTMLElement {
  const dl = el('dl', { class: 'definitions' });
  for (const c of cles) {
    const d = DEFINITIONS[c];
    dl.append(el('dt', { id: ancres ? ancre('definition', c) : undefined }, d.terme), el('dd', {}, el('span', {}, d.definition), ' ', el('span', { class: 'aide' }, d.interpretation)));
  }
  return dl;
}

/** Section « Sources et définitions » de l’onglet Données. */
export function vueSources(p: PaquetDonnees): HTMLElement {
  const c = catalogue(p);
  return el(
    'section',
    { class: 'sources' },
    el('h3', {}, 'Sources des couches'),
    c.alerte ? el('p', { class: 'etat etat--erreur', role: 'note' }, c.alerte) : null,
    c.couchesSansSource.length
      ? el('p', { class: 'etat etat--erreur', role: 'note' }, `Source non documentée pour : ${c.couchesSansSource.map(x => COUCHES[x] ?? x).join(', ')}.`)
      : null,
    el('details',{},el('summary',{},'Périmètres des calculs et des statistiques'),el('p',{},perimetres(p).reseau),el('p',{},perimetres(p).statistiques)),
    ...c.sources.map(blocSource),
    blocSource(SOURCE_FOND_IGN),
    el('h3', { id: 'titre-definitions' }, 'Définitions'),
    blocDefinitions(undefined, true),
  );
}

const titrePublic = (t: string): string => t.replace(/^Haies et zones boisées du site Natura 2000 FR2502014 « Bocages et vergers du sud Pays d’Auge » \(état 2016\)$/u, 'Haies et bois du site Natura 2000 « Bocages et vergers du sud Pays d’Auge » (2016)').replace(/^H11 : candidats D02, restaurations et sensibilité D03$/u, 'Liaisons candidates, restaurations et sensibilité aux raccords');
const producteurPublic = (t: string): string => t.replace('transformations C1 du projet', 'traitements du projet');

/** Fiche de source en mots simples : producteur, licence, année, date de récupération. Les empreintes et transformations restent dans l’onglet Expert. */
function blocSourcePublic(s: Source): HTMLElement {
  const lignes: [string, string][] = [
    ['Producteur', producteurPublic(s.producteur)],
    ['Licence', s.statut === 'controlee' ? s.licence : `${s.licence} (à vérifier : ressource seulement repérée)`],
    ['Année de la carte', s.millesime === null ? 'non précisée' : String(s.millesime)],
    ['Récupération', s.date_recuperation ?? 'non précisée'],
  ];
  if (s.couches?.length) lignes.push(['Couches', s.couches.map(c => (COUCHES[c] ?? c).replace(' (tronçons)', '')).join(', ')]);
  const dl = el('dl', { class: 'fiche-attributs' });
  for (const [k, v] of lignes) dl.append(el('dt', {}, k), el('dd', { translate: 'no' }, v));
  return el('article', { class: 'source', id: ancre('source', s.source_id), tabindex: '-1' },
    el('h4', {}, titrePublic(s.titre)), dl,
    el('p', {}, el('a', { href: s.url, rel: 'noopener', target: '_blank' }, 'Fiche du producteur (nouvel onglet)')));
}

/** Onglet Sources, Grand public : qui produit chaque donnée et sous quelle licence. */
export function vueSourcesPublic(p: PaquetDonnees): HTMLElement {
  const c = catalogue(p);
  return el('section', { class: 'sources', 'aria-labelledby': 'titre-sources' },
    el('h3', { id: 'titre-sources' }, 'Sources des données'),
    c.alerte ? el('p', { class: 'etat etat--erreur', role: 'note' }, c.alerte) : null,
    c.couchesSansSource.length ? el('p', { class: 'etat etat--erreur', role: 'note' }, `Source non documentée pour : ${c.couchesSansSource.map(x => (COUCHES[x] ?? x).replace(' (tronçons)', '')).join(', ')}.`) : null,
    ...c.sources.map(blocSourcePublic),
    blocSourcePublic(SOURCE_FOND_IGN),
    el('p', { class: 'precaution' }, 'Aucune donnée n’a été contrôlée sur le terrain.'));
}
