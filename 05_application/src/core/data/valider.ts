import { structureGeometrique } from './structure-geojson';
import { verifierRestaurations } from './valider-restaurations';
import { verifierSensibilite } from './valider-sensibilite';
/**
 * Validation à l’exécution des paquets v0.2 (cœur) et v0.3 (extensions).
 * Structure d’abord, puis règles métier. Ne modifie jamais l’entrée.
 * Chaque règle a un code stable (voir `core/errors/problemes.ts`) et un test.
 */
import {
  ETATS_TRONCON,
  NATURES,
  NOMS_FICHIERS_COEUR,
  STATUTS_SCENARIO,
  TYPES_SCENARIO,
  VERSION_COEUR,
  type FichiersCoeur,
  type Troncon,
} from '../contracts/v0_2';
import {
  COUVERTURES,
  EXTENSIONS,
  NOM_MANIFESTE,
  STATUTS_APPARIEMENT,
  METRIQUE_PRIORITE,
  STATUTS_CANDIDAT,
  STATUTS_SOURCE,
  UNITE_PRIORITE,
  VERSION_EXTENSIONS,
  type FichiersExtensions,
  type Manifeste,
  type NomExtension,
} from '../contracts/v0_3';
import { CollecteurProblemes, type Probleme } from '../errors/problemes';
import { airePolygonesM2, longueurLigneM, positions } from './geometrie';

type Obj = Record<string, unknown>;
const estObjet = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const estChaineNonVide = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';
const estFini = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const estEntier = (v: unknown): v is number => Number.isInteger(v);
const HEX64 = /^[0-9a-f]{64}$/;

/** Écart relatif toléré entre longueur/surface déclarée et recalcul approché (détecte km/m, ha/m²). */
export const TOLERANCE_UNITE = 0.1;
/** Écart relatif toléré entre longueur d’un scénario et somme de ses tronçons (avertissement). */
export const TOLERANCE_LONGUEUR_SCENARIO = 0.01;

class Contexte {
  constructor(
    readonly c: CollecteurProblemes,
    readonly fichier: string,
  ) {}

  /** Vérifie la présence de la clé : une clé absente est distincte d’une valeur `null`. */
  champ(o: Obj, cle: string, chemin: string): boolean {
    if (!(cle in o)) {
      this.c.erreur('champ_manquant', this.fichier, `${chemin}.${cle}`.replace(/^\./, ''), `Champ obligatoire « ${cle} » absent (null est accepté s’il est prévu, pas l’absence).`);
      return false;
    }
    return true;
  }

  type(chemin: string, attendu: string): void {
    this.c.erreur('type_invalide', this.fichier, chemin, `Valeur de type inattendu : ${attendu} attendu.`);
  }

  enumeration(v: unknown, valeurs: readonly string[], chemin: string): boolean {
    if (typeof v === 'string' && valeurs.includes(v)) return true;
    this.c.erreur('valeur_interdite', this.fichier, chemin, `Valeur ${JSON.stringify(v)} non autorisée (attendu : ${valeurs.join(', ')}).`);
    return false;
  }

  version(o: Obj, attendue: string, chemin = ''): boolean {
    if (!this.champ(o, 'schema_version', chemin)) return false;
    if (o['schema_version'] !== attendue) {
      this.c.erreur('version_inattendue', this.fichier, `${chemin}schema_version`, `Version ${JSON.stringify(o['schema_version'])} non prise en charge ici (attendu « ${attendue} »). Une migration explicite est nécessaire.`);
      return false;
    }
    return true;
  }
}

function controlerPositions(ctx: Contexte, coords: unknown, chemin: string): boolean {
  let n = 0;
  for (const p of positions(coords)) {
    n++;
    const [lon, lat] = p;
    if (!estFini(lon) || !estFini(lat)) {
      ctx.c.erreur('geometrie_invalide', ctx.fichier, chemin, 'Coordonnée non numérique.');
      return false;
    }
    if (Math.abs(lon) > 180 || Math.abs(lat) > 90) {
      ctx.c.erreur('coordonnees_hors_lonlat', ctx.fichier, chemin, `Coordonnée (${lon}, ${lat}) hors longitude/latitude. Le GeoJSON doit être en EPSG:4326 ; ces valeurs ressemblent à des mètres (EPSG:2154 ?).`);
      return false;
    }
  }
  if (n === 0) ctx.c.erreur('geometrie_invalide', ctx.fichier, chemin, 'Géométrie sans coordonnée.');
  return n > 0;
}

function controlerGeometrie(ctx: Contexte, geometrie: Obj, chemin: string): boolean {
  if (!structureGeometrique(geometrie['type'], geometrie['coordinates'])) {
    ctx.c.erreur('geometrie_invalide', ctx.fichier, chemin, 'Structure GeoJSON invalide : lignes d’au moins deux positions, anneaux fermés d’au moins quatre positions, profondeur et coordonnées numériques exigées.');
    return false;
  }
  return controlerPositions(ctx, geometrie['coordinates'], chemin);
}

function collection(ctx: Contexte, brut: unknown): readonly unknown[] | null {
  if (!estObjet(brut) || brut['type'] !== 'FeatureCollection' || !Array.isArray(brut['features'])) {
    ctx.c.erreur('type_invalide', ctx.fichier, '', 'Une FeatureCollection GeoJSON est attendue.');
    return null;
  }
  return brut['features'];
}

// ── Cœur v0.2 ────────────────────────────────────────────────────────────

function validerMetadata(c: CollecteurProblemes, brut: unknown): Obj | null {
  const ctx = new Contexte(c, NOMS_FICHIERS_COEUR.metadata);
  if (!estObjet(brut)) {
    ctx.type('', 'objet JSON');
    return null;
  }
  ctx.version(brut, VERSION_COEUR);
  for (const k of ['fictif', 'millesime', 'source', 'projection_calcul', 'parametres', 'indicateur', 'limites']) ctx.champ(brut, k, '');
  if ('fictif' in brut && typeof brut['fictif'] !== 'boolean') ctx.type('fictif', 'booléen');
  if ('millesime' in brut && !estEntier(brut['millesime'])) ctx.type('millesime', 'année entière');
  if ('source' in brut && !estChaineNonVide(brut['source'])) ctx.type('source', 'texte non vide');
  if ('projection_calcul' in brut && brut['projection_calcul'] !== 'EPSG:2154')
    c.erreur('valeur_interdite', ctx.fichier, 'projection_calcul', 'Les métriques doivent être calculées en EPSG:2154.');
  if ('limites' in brut && !(Array.isArray(brut['limites']) && brut['limites'].every(x => typeof x === 'string')))
    ctx.type('limites', 'liste de textes');
  const p = brut['parametres'];
  if ('parametres' in brut) {
    if (!estObjet(p)) ctx.type('parametres', 'objet');
    else {
      for (const k of ['tolerance_raccord_m', 'dmax_m', 'parametres_hash']) ctx.champ(p, k, 'parametres');
      for (const k of ['tolerance_raccord_m', 'dmax_m'])
        if (k in p && p[k] !== null && !estFini(p[k])) ctx.type(`parametres.${k}`, 'nombre ou null');
      if ('parametres_hash' in p && !(typeof p['parametres_hash'] === 'string' && HEX64.test(p['parametres_hash'])))
        ctx.type('parametres.parametres_hash', 'SHA-256 hexadécimal minuscule (64 caractères)');
    }
  }
  const ind = brut['indicateur'];
  if ('indicateur' in brut && ind !== null) {
    if (!estObjet(ind) || !estChaineNonVide(ind['id']) || !estChaineNonVide(ind['unite']))
      ctx.type('indicateur', 'null ou objet { id, unite } (précision v0.3)');
  }
  return brut;
}

interface IndexCoeur {
  readonly troncons: Map<string, Obj>;
  readonly boisements: Set<string>;
}

function validerTroncons(c: CollecteurProblemes, brut: unknown, indicateurDefini: boolean, index: IndexCoeur): void {
  const ctx = new Contexte(c, NOMS_FICHIERS_COEUR.troncons);
  const features = collection(ctx, brut);
  if (!features) return;
  features.forEach((f, i) => {
    const ch = `features[${i}]`;
    if (!estObjet(f) || !estObjet(f['properties']) || !estObjet(f['geometry'])) {
      ctx.type(ch, 'Feature avec properties et geometry');
      return;
    }
    const p = f['properties'];
    const g = f['geometry'];
    const pc = `${ch}.properties`;
    for (const k of ['id', 'source_uid', 'nature', 'etat', 'longueur_m', 'composante_id', 'dpc']) ctx.champ(p, k, pc);
    const id = p['id'];
    if (!estChaineNonVide(id)) {
      if ('id' in p) ctx.type(`${pc}.id`, 'texte non vide');
      return;
    }
    if (index.troncons.has(id)) c.erreur('id_duplique', ctx.fichier, `${pc}.id`, `Identifiant « ${id} » présent plusieurs fois.`);
    else index.troncons.set(id, p);
    if ('source_uid' in p && p['source_uid'] !== id)
      c.erreur('id_different_source', ctx.fichier, `${pc}.source_uid`, `En v0.2, id doit être égal à source_uid (objet source entier) ; reçu « ${String(p['source_uid'])} ».`);
    if ('nature' in p) ctx.enumeration(p['nature'], NATURES, `${pc}.nature`);
    if ('etat' in p) ctx.enumeration(p['etat'], ETATS_TRONCON, `${pc}.etat`);
    if ('composante_id' in p && p['composante_id'] !== null && !estChaineNonVide(p['composante_id']))
      ctx.type(`${pc}.composante_id`, 'texte non vide ou null');
    if ('dpc' in p && p['dpc'] !== null) {
      if (!estFini(p['dpc'])) ctx.type(`${pc}.dpc`, 'nombre ou null');
      else if (!indicateurDefini)
        c.erreur('valeur_sans_indicateur', ctx.fichier, `${pc}.dpc`, 'dpc renseigné alors que metadata.indicateur est null : aucune valeur sans indicateur défini (null ≠ 0).');
    }
    const ok = g['type'] === 'LineString' || g['type'] === 'MultiLineString';
    if (!ok) {
      ctx.type(`${ch}.geometry.type`, 'LineString ou MultiLineString');
      return;
    }
    if (!controlerGeometrie(ctx, g, `${ch}.geometry`)) return;
    const lignes = (g['type'] === 'LineString' ? [g['coordinates']] : g['coordinates']) as number[][][];
    if (lignes.some(l => !Array.isArray(l) || l.length < 2)) {
      c.erreur('geometrie_invalide', ctx.fichier, `${ch}.geometry`, 'Une ligne doit avoir au moins deux positions.');
      return;
    }
    const L = p['longueur_m'];
    if ('longueur_m' in p && !(estFini(L) && L > 0)) {
      ctx.type(`${pc}.longueur_m`, 'nombre strictement positif (mètres)');
      return;
    }
    const recalcul = longueurLigneM(lignes);
    if (estFini(L) && recalcul >= 1 && Math.abs(L / recalcul - 1) > TOLERANCE_UNITE)
      c.erreur('unite_incoherente', ctx.fichier, `${pc}.longueur_m`, `longueur_m = ${L} alors que la géométrie mesure environ ${recalcul.toFixed(1)} m : unité ou calcul incohérent (mètres attendus).`);
  });
}

function validerBoisements(c: CollecteurProblemes, brut: unknown, index: IndexCoeur): void {
  const ctx = new Contexte(c, NOMS_FICHIERS_COEUR.boisements);
  const features = collection(ctx, brut);
  if (!features) return;
  features.forEach((f, i) => {
    const ch = `features[${i}]`;
    if (!estObjet(f) || !estObjet(f['properties']) || !estObjet(f['geometry'])) {
      ctx.type(ch, 'Feature avec properties et geometry');
      return;
    }
    const p = f['properties'];
    const g = f['geometry'];
    const pc = `${ch}.properties`;
    ctx.champ(p, 'id', pc);
    ctx.champ(p, 'surface_m2', pc);
    const id = p['id'];
    if (!estChaineNonVide(id)) {
      if ('id' in p) ctx.type(`${pc}.id`, 'texte non vide');
      return;
    }
    if (index.boisements.has(id) || index.troncons.has(id))
      c.erreur('id_duplique', ctx.fichier, `${pc}.id`, `Identifiant « ${id} » déjà utilisé (boisement ou tronçon).`);
    index.boisements.add(id);
    if ('source_uid' in p && p['source_uid'] !== id)
      c.erreur('id_different_source', ctx.fichier, `${pc}.source_uid`, 'id doit être égal à source_uid.');
    if ('composante_id' in p && p['composante_id'] !== null && !estChaineNonVide(p['composante_id']))
      ctx.type(`${pc}.composante_id`, 'texte non vide ou null');
    if (g['type'] !== 'Polygon' && g['type'] !== 'MultiPolygon') {
      ctx.type(`${ch}.geometry.type`, 'Polygon ou MultiPolygon');
      return;
    }
    if (!controlerGeometrie(ctx, g, `${ch}.geometry`)) return;
    const S = p['surface_m2'];
    if ('surface_m2' in p && !(estFini(S) && S > 0)) {
      ctx.type(`${pc}.surface_m2`, 'nombre strictement positif (m²)');
      return;
    }
    const polys = (g['type'] === 'Polygon' ? [g['coordinates']] : g['coordinates']) as number[][][][];
    const recalcul = airePolygonesM2(polys);
    if (estFini(S) && recalcul >= 1 && Math.abs(S / recalcul - 1) > TOLERANCE_UNITE)
      c.erreur('unite_incoherente', ctx.fichier, `${pc}.surface_m2`, `surface_m2 = ${S} alors que la géométrie couvre environ ${recalcul.toFixed(0)} m² : unité incohérente (m² attendus).`);
  });
}

function validerScenarios(c: CollecteurProblemes, brut: unknown, meta: Obj | null, index: IndexCoeur): void {
  const ctx = new Contexte(c, NOMS_FICHIERS_COEUR.scenarios);
  if (!estObjet(brut)) {
    ctx.type('', 'objet JSON');
    return;
  }
  ctx.version(brut, VERSION_COEUR);
  if (!ctx.champ(brut, 'scenarios', '')) return;
  const liste = brut['scenarios'];
  if (!Array.isArray(liste)) {
    ctx.type('scenarios', 'liste (éventuellement vide)');
    return;
  }
  const fictif = meta?.['fictif'];
  const ind = meta?.['indicateur'];
  const uniteIndicateur = estObjet(ind) && typeof ind['unite'] === 'string' ? ind['unite'] : null;
  const ids = new Set<string>();
  const unites = new Set<string | null>();
  liste.forEach((s, i) => {
    const ch = `scenarios[${i}]`;
    if (!estObjet(s)) {
      ctx.type(ch, 'objet scénario');
      return;
    }
    for (const k of ['id', 'type', 'troncons_ids', 'longueur_m', 'indicateur_avant', 'indicateur_apres', 'unite', 'statut']) ctx.champ(s, k, ch);
    const id = s['id'];
    if (estChaineNonVide(id)) {
      if (ids.has(id)) c.erreur('id_duplique', ctx.fichier, `${ch}.id`, `Scénario « ${id} » présent plusieurs fois.`);
      ids.add(id);
    } else if ('id' in s) ctx.type(`${ch}.id`, 'texte non vide');
    const typeOk = 'type' in s && ctx.enumeration(s['type'], TYPES_SCENARIO, `${ch}.type`);
    if ('statut' in s && ctx.enumeration(s['statut'], STATUTS_SCENARIO, `${ch}.statut`)) {
      if (fictif === true && s['statut'] !== 'fictif')
        c.erreur('fictif_mal_signale', ctx.fichier, `${ch}.statut`, 'Paquet fictif : chaque scénario doit avoir le statut « fictif » pour ne jamais être présenté comme réel.');
      if (fictif === false && s['statut'] === 'fictif')
        c.erreur('fictif_mal_signale', ctx.fichier, `${ch}.statut`, 'Scénario « fictif » dans un paquet déclaré réel (metadata.fictif = false).');
    }
    for (const k of ['indicateur_avant', 'indicateur_apres']) {
      const v = s[k];
      if (!(k in s) || v === null) continue;
      if (!estFini(v)) ctx.type(`${ch}.${k}`, 'nombre ou null');
      else if (ind === null)
        c.erreur('valeur_sans_indicateur', ctx.fichier, `${ch}.${k}`, 'Valeur d’indicateur alors que metadata.indicateur est null.');
    }
    if ('unite' in s) {
      const u = s['unite'];
      if (u !== null && !estChaineNonVide(u)) ctx.type(`${ch}.unite`, 'texte ou null');
      else {
        unites.add(u);
        if (uniteIndicateur !== null && u !== null && u !== uniteIndicateur)
          c.erreur('unite_incoherente', ctx.fichier, `${ch}.unite`, `Unité « ${u} » différente de celle de l’indicateur (« ${uniteIndicateur} »).`);
      }
    }
    const tids = s['troncons_ids'];
    if (!('troncons_ids' in s)) return;
    if (!Array.isArray(tids) || tids.length === 0 || !tids.every(estChaineNonVide)) {
      ctx.type(`${ch}.troncons_ids`, 'liste non vide d’identifiants');
      return;
    }
    let somme = 0;
    let complets = true;
    tids.forEach((tid, j) => {
      const t = index.troncons.get(tid);
      if (!t) {
        complets = false;
        c.erreur('reference_orpheline', ctx.fichier, `${ch}.troncons_ids[${j}]`, `Le scénario référence « ${tid} », absent de troncons.geojson. Un candidat doit entrer au catalogue avant d’être référencé.`);
        return;
      }
      if (estFini(t['longueur_m'])) somme += t['longueur_m'];
      if (typeOk) {
        const attendu = s['type'] === 'restauration' ? 'candidat_restauration' : 'existant';
        if (t['etat'] !== attendu)
          c.erreur('etat_incompatible', ctx.fichier, `${ch}.troncons_ids[${j}]`, `Un scénario de ${String(s['type'])} ne peut référencer que des tronçons « ${attendu} » ; « ${tid} » est « ${String(t['etat'])} ».`);
      }
    });
    const L = s['longueur_m'];
    if ('longueur_m' in s && !(estFini(L) && L > 0)) ctx.type(`${ch}.longueur_m`, 'nombre strictement positif (mètres)');
    else if (complets && estFini(L) && somme > 0 && Math.abs(L / somme - 1) > TOLERANCE_LONGUEUR_SCENARIO)
      c.avertissement('longueur_scenario_differente', ctx.fichier, `${ch}.longueur_m`, `longueur_m = ${L} m, somme des tronçons = ${somme.toFixed(2)} m. À expliquer par le producteur.`);
  });
  if (unites.size > 1)
    c.erreur('unite_incoherente', ctx.fichier, 'scenarios[*].unite', `Plusieurs unités dans les scénarios (${[...unites].map(String).join(', ')}) : un seul indicateur principal est attendu.`);
}

export interface FichiersBruts {
  readonly troncons: unknown;
  readonly boisements: unknown;
  readonly scenarios: unknown;
  readonly metadata: unknown;
}

export interface ResultatValidation<T> {
  readonly ok: boolean;
  readonly problemes: readonly Probleme[];
  /** Présent seulement si `ok` : même objet que l’entrée, typé. */
  readonly valeur: T | null;
}

/** Validation synchrone du cœur v0.2 (l’empreinte des paramètres est vérifiée par `verifierEmpreinte`). */
export function validerCoeur(brut: FichiersBruts): ResultatValidation<FichiersCoeur> {
  const c = new CollecteurProblemes();
  const meta = validerMetadata(c, brut.metadata);
  const index: IndexCoeur = { troncons: new Map(), boisements: new Set() };
  validerTroncons(c, brut.troncons, meta?.['indicateur'] != null, index);
  validerBoisements(c, brut.boisements, index);
  validerScenarios(c, brut.scenarios, meta, index);
  const ok = !c.aDesErreurs;
  return { ok, problemes: c.resultat(), valeur: ok ? (brut as unknown as FichiersCoeur) : null };
}

// ── Manifeste et extensions v0.3 ─────────────────────────────────────────

export function validerManifeste(brut: unknown, fictifMetadata: boolean | null): ResultatValidation<Manifeste> {
  const c = new CollecteurProblemes();
  const ctx = new Contexte(c, NOM_MANIFESTE);
  if (!estObjet(brut)) {
    ctx.type('', 'objet JSON');
    return { ok: false, problemes: c.resultat(), valeur: null };
  }
  ctx.version(brut, VERSION_EXTENSIONS);
  for (const k of ['contrat_coeur', 'fictif', 'fichiers']) ctx.champ(brut, k, '');
  if ('contrat_coeur' in brut && brut['contrat_coeur'] !== VERSION_COEUR)
    c.erreur('version_inattendue', NOM_MANIFESTE, 'contrat_coeur', `Cœur « ${String(brut['contrat_coeur'])} » non pris en charge (attendu 0.2).`);
  if ('fictif' in brut && typeof brut['fictif'] !== 'boolean') ctx.type('fictif', 'booléen');
  else if (fictifMetadata !== null && 'fictif' in brut && brut['fictif'] !== fictifMetadata)
    c.erreur('fictif_mal_signale', NOM_MANIFESTE, 'fictif', 'paquet.json et metadata.json ne déclarent pas le même caractère fictif.');
  const f = brut['fichiers'];
  if ('fichiers' in brut) {
    if (!estObjet(f)) ctx.type('fichiers', 'objet');
    else {
      for (const k of Object.keys(NOMS_FICHIERS_COEUR)) if (ctx.champ(f, k, 'fichiers') && !estChaineNonVide(f[k])) ctx.type(`fichiers.${k}`, 'nom de fichier');
      for (const k of Object.keys(f)) {
        if (k in NOMS_FICHIERS_COEUR) continue;
        if (!(EXTENSIONS as readonly string[]).includes(k))
          c.avertissement('valeur_interdite', NOM_MANIFESTE, `fichiers.${k}`, `Extension « ${k} » inconnue de ce site : ignorée.`);
        else if (!estChaineNonVide(f[k])) ctx.type(`fichiers.${k}`, 'nom de fichier');
      }
      for (const v of Object.values(f))
        if (typeof v === 'string' && (v.includes('..') || v.startsWith('/') || /^[a-z]+:/i.test(v)))
          c.erreur('valeur_interdite', NOM_MANIFESTE, 'fichiers', `Chemin « ${v} » refusé : seulement des fichiers relatifs au dossier du paquet.`);
    }
  }
  const ok = !c.aDesErreurs;
  return { ok, problemes: c.resultat(), valeur: ok ? (brut as unknown as Manifeste) : null };
}

type ValidateurExtension = (c: CollecteurProblemes, fichier: string, brut: unknown, troncons: ReadonlyMap<string, Troncon>, millesime: number) => void;

const validateurs: { readonly [E in NomExtension]: ValidateurExtension } = {
  sources(c, fichier, brut) {
    const ctx = new Contexte(c, fichier);
    if (!estObjet(brut)) return ctx.type('', 'objet JSON');
    ctx.version(brut, VERSION_EXTENSIONS);
    const liste = brut['sources'];
    if (!ctx.champ(brut, 'sources', '') || !Array.isArray(liste)) return ctx.type('sources', 'liste');
    const ids = new Set<string>();
    liste.forEach((s, i) => {
      const ch = `sources[${i}]`;
      if (!estObjet(s)) return ctx.type(ch, 'objet');
      for (const k of ['source_id', 'titre', 'producteur', 'licence', 'statut', 'url', 'millesime', 'date_recuperation', 'empreinte_sha256', 'transformations']) ctx.champ(s, k, ch);
      for (const k of ['source_id', 'titre', 'producteur', 'licence', 'url']) if (k in s && !estChaineNonVide(s[k])) ctx.type(`${ch}.${k}`, 'texte non vide');
      if (estChaineNonVide(s['source_id'])) {
        if (ids.has(s['source_id'])) c.erreur('id_duplique', fichier, `${ch}.source_id`, `Source « ${s['source_id']} » en double.`);
        ids.add(s['source_id']);
      }
      if ('statut' in s) ctx.enumeration(s['statut'], STATUTS_SOURCE, `${ch}.statut`);
      if ('millesime' in s && s['millesime'] !== null && !estEntier(s['millesime'])) ctx.type(`${ch}.millesime`, 'année ou null');
      if ('date_recuperation' in s && s['date_recuperation'] !== null && !(typeof s['date_recuperation'] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s['date_recuperation'])))
        ctx.type(`${ch}.date_recuperation`, 'date AAAA-MM-JJ ou null');
      if ('empreinte_sha256' in s && s['empreinte_sha256'] !== null && !(typeof s['empreinte_sha256'] === 'string' && HEX64.test(s['empreinte_sha256'])))
        ctx.type(`${ch}.empreinte_sha256`, 'SHA-256 hexadécimal ou null');
      if ('transformations' in s && !(Array.isArray(s['transformations']) && s['transformations'].every(x => typeof x === 'string')))
        ctx.type(`${ch}.transformations`, 'liste de textes');
      if ('couches' in s && !(Array.isArray(s['couches']) && s['couches'].every(estChaineNonVide)))
        ctx.type(`${ch}.couches`, 'liste de noms de couches');
    });
  },
  mailles(c,fichier,brut) {
    const ctx=new Contexte(c,fichier);
    if(!estObjet(brut))return ctx.type('','objet');ctx.version(brut,'1.0');
    if(brut['mode']!=='descriptif'||brut['taille_m']!==1000||JSON.stringify(brut['origine'])!=='[0,0]'||brut['projection_calcul']!=='EPSG:2154'||brut['regle_frontiere']!=='x-puis-y-croissants')ctx.type('','méthode de grille v1');
    const fs=collection(ctx,brut);if(!fs)return;const ids=new Set<string>();
    fs.forEach((f,i)=>{
      const ch=`features[${i}]`;if(!estObjet(f)||!estObjet(f['properties'])||!estObjet(f['geometry']))return ctx.type(ch,'Feature');
      const p=f['properties'],g=f['geometry'];
      if(!estChaineNonVide(p['id'])||ids.has(p['id']))ctx.type(ch,'id unique');else ids.add(p['id']);
      ctx.enumeration(p['couverture'],COUVERTURES,ch);
      if(!estFini(p['surface_couverte_m2'])||p['surface_couverte_m2']<=0||p['surface_couverte_m2']>1000001)ctx.type(ch,'surface positive limitée à la maille');
      const ls=p['longueurs_m'];if(!estObjet(ls)||!['1947','2010','2016'].every(a=>estFini(ls[a])&&ls[a]>=0))ctx.type(ch,'longueurs métriques des trois états');
      if(!['Polygon','MultiPolygon'].includes(g['type'] as string))ctx.type(ch,'polygone');
      controlerGeometrie(ctx,g,ch);
    });
  },
  priorites(c, fichier, brut, troncons, millesime) {
    // Contrat additif « priorites » 1.0 (étape 12, méthode D01). Rien n’est recalculé ni corrigé :
    // on refuse un fichier dont la valeur, le rang ou l’univers ne correspondent pas à la définition.
    const ctx = new Contexte(c, fichier);
    if (!estObjet(brut)) return ctx.type('', 'objet JSON');
    if (!ctx.version(brut, '1.0')) return;
    for (const k of ['fictif', 'millesime', 'metric_id', 'unite', 'reference_paires', 'parametres', 'valeurs']) ctx.champ(brut, k, '');
    if (typeof brut['fictif'] !== 'boolean') ctx.type('fictif', 'booléen');
    if (brut['millesime'] !== millesime)
      c.erreur('reference_orpheline', fichier, 'millesime', `Priorités calculées pour ${JSON.stringify(brut['millesime'])}, paquet ${millesime} : résultats non transposables d’un cliché à l’autre.`);
    if (brut['metric_id'] !== METRIQUE_PRIORITE)
      c.erreur('version_inattendue', fichier, 'metric_id', `Métrique ${JSON.stringify(brut['metric_id'])} non prise en charge (attendu « ${METRIQUE_PRIORITE} », DECISION_D01).`);
    if (brut['unite'] !== UNITE_PRIORITE) ctx.enumeration(brut['unite'], [UNITE_PRIORITE], 'unite');
    const R = brut['reference_paires'];
    const refOk = estEntier(R) && R >= 0;
    if (!refOk) ctx.type('reference_paires', 'entier ≥ 0');
    const params = brut['parametres'];
    if (!estObjet(params)) ctx.type('parametres', 'objet');
    else if (!(typeof params['parametres_hash'] === 'string' && HEX64.test(params['parametres_hash'])))
      ctx.type('parametres.parametres_hash', 'SHA-256 hexadécimal minuscule (64 caractères)');
    const valeurs = brut['valeurs'];
    if (!Array.isArray(valeurs)) return ctx.type('valeurs', 'liste');
    const vus = new Set<string>();
    const rangParPaires = new Map<number, number>();
    valeurs.forEach((x, i) => {
      const ch = `valeurs[${i}]`;
      if (!estObjet(x)) return ctx.type(ch, 'objet { source_uid, paires_perdues, valeur, rang }');
      for (const k of ['source_uid', 'paires_perdues', 'valeur', 'rang']) ctx.champ(x, k, ch);
      const uid = x['source_uid'];
      if (!estChaineNonVide(uid)) return ctx.type(`${ch}.source_uid`, 'texte non vide');
      if (vus.has(uid)) c.erreur('id_duplique', fichier, `${ch}.source_uid`, `« ${uid} » présent plusieurs fois.`);
      vus.add(uid);
      if (!troncons.has(uid)) c.erreur('reference_orpheline', fichier, `${ch}.source_uid`, `« ${uid} » absent de troncons.geojson.`);
      const pp = x['paires_perdues'];
      if (!(estEntier(pp) && pp >= 0 && (!refOk || pp <= (R as number)))) return ctx.type(`${ch}.paires_perdues`, 'entier entre 0 et reference_paires');
      const v = x['valeur'];
      const r = x['rang'];
      if (refOk && R === 0) {
        if (v !== null) c.erreur('valeur_interdite', fichier, `${ch}.valeur`, 'Référence nulle : la valeur doit être null (jamais 0 par substitution).');
      } else if (refOk) {
        const attendu = (100 * pp) / (R as number);
        if (!estFini(v) || Math.abs(v - attendu) > 1e-9 * Math.max(1, attendu))
          c.erreur('valeur_interdite', fichier, `${ch}.valeur`, `valeur = ${String(v)} alors que 100 × ${pp} / ${String(R)} = ${attendu} : unité ou dénominateur incohérent.`);
      }
      if (r === null) {
        if (v !== null) c.erreur('rang_incoherent', fichier, `${ch}.rang`, 'Rang absent alors que la valeur est calculée.');
        return;
      }
      if (!(estEntier(r) && r >= 1)) return ctx.type(`${ch}.rang`, 'entier ≥ 1 ou null');
      if (v === null) c.erreur('rang_incoherent', fichier, `${ch}.rang`, 'Rang sans valeur : un classement exige une valeur.');
      const deja = rangParPaires.get(pp);
      if (deja !== undefined && deja !== r) c.erreur('rang_incoherent', fichier, `${ch}.rang`, `Même nombre de paires (${pp}) avec deux rangs différents (${deja} et ${r}).`);
      rangParPaires.set(pp, r);
    });
    // Rang dense décroissant : la n-ième valeur distincte de paires_perdues porte le rang n.
    [...rangParPaires.keys()].sort((a, b) => b - a).forEach((pp, i) => {
      if (rangParPaires.get(pp) !== i + 1) c.erreur('rang_incoherent', fichier, 'valeurs', `${pp} paire(s) au rang ${rangParPaires.get(pp)} ; rang dense attendu ${i + 1}.`);
    });
    const absents = [...troncons.keys()].filter(id => !vus.has(id));
    if (absents.length)
      c.avertissement('resultat_absent', fichier, 'valeurs', `${absents.length} objet(s) du catalogue sans résultat de priorité (par ex. « ${absents[0]} ») : affichés « non calculé ».`);
  },
  candidats(c, fichier, brut, _troncons, millesime) {
    // Contrat additif « candidats » 1.0 (étape 13, méthode D02). Descriptif : aucune disparition prouvée.
    const ctx = new Contexte(c, fichier);
    if (!estObjet(brut)) return ctx.type('', 'objet JSON');
    if (!ctx.version(brut, '1.0')) return;
    if (brut['mode'] !== 'descriptif') ctx.type('mode', '« descriptif »');
    for (const k of ['millesime_reference', 'parametres', 'candidats']) ctx.champ(brut, k, '');
    if (brut['millesime_reference'] !== millesime)
      c.erreur('reference_orpheline', fichier, 'millesime_reference', `Candidats référencés sur ${JSON.stringify(brut['millesime_reference'])}, paquet ${millesime} : couverture non transposable.`);
    const params = brut['parametres'];
    let seuil = NaN;
    let sourceAnnees: readonly number[] = [];
    if (!estObjet(params)) ctx.type('parametres', 'objet');
    else {
      if (!(estFini(params['tolerance_m']) && params['tolerance_m'] > 0)) ctx.type('parametres.tolerance_m', 'nombre positif (m)');
      if (!(estFini(params['seuil_couverture']) && params['seuil_couverture'] > 0 && params['seuil_couverture'] <= 1)) ctx.type('parametres.seuil_couverture', 'fraction dans ]0,1]');
      else seuil = params['seuil_couverture'];
      if (!(Array.isArray(params['source_annees']) && params['source_annees'].length && params['source_annees'].every(estEntier))) ctx.type('parametres.source_annees', 'liste d’années');
      else sourceAnnees = params['source_annees'] as number[];
      if (!(typeof params['parametres_hash'] === 'string' && HEX64.test(params['parametres_hash']))) ctx.type('parametres.parametres_hash', 'SHA-256 hexadécimal minuscule (64 caractères)');
    }
    const liste = brut['candidats'];
    if (!Array.isArray(liste)) return ctx.type('candidats', 'liste');
    const ids = new Set<string>();
    liste.forEach((x, i) => {
      const ch = `candidats[${i}]`;
      if (!estObjet(x) || !estObjet(x['geometry'])) return ctx.type(ch, 'objet { id, source_uid, statut, longueur_m, geometry }');
      for (const k of ['id', 'source_annee', 'source_uid', 'statut', 'raison', 'longueur_m', 'couverture', 'gain_paires']) ctx.champ(x, k, ch);
      if (!estChaineNonVide(x['id'])) return ctx.type(`${ch}.id`, 'texte non vide');
      if (ids.has(x['id'])) c.erreur('id_duplique', fichier, `${ch}.id`, `Candidat « ${x['id']} » en double.`);
      ids.add(x['id']);
      if (!estChaineNonVide(x['source_uid'])) ctx.type(`${ch}.source_uid`, 'texte non vide (traçabilité source)');
      if (!estEntier(x['source_annee'])) ctx.type(`${ch}.source_annee`, 'année entière');
      else if (sourceAnnees.length && !sourceAnnees.includes(x['source_annee'])) c.erreur('reference_orpheline', fichier, `${ch}.source_annee`, `Année ${x['source_annee']} hors de parametres.source_annees.`);
      const statut = ctx.enumeration(x['statut'], STATUTS_CANDIDAT, `${ch}.statut`) ? (x['statut'] as string) : null;
      const raison = x['raison'];
      if (statut === 'candidat') {
        if (raison !== null) ctx.type(`${ch}.raison`, 'null pour un candidat retenu');
      } else if (statut) {
        if (!estChaineNonVide(raison)) c.erreur('valeur_interdite', fichier, `${ch}.raison`, `Un candidat « ${statut} » doit porter une raison (texte).`);
      }
      if (!(estFini(x['longueur_m']) && x['longueur_m'] > 0)) ctx.type(`${ch}.longueur_m`, 'nombre strictement positif (m)');
      const couv = x['couverture'];
      if (couv !== null && !(estFini(couv) && couv >= 0 && couv <= 1)) ctx.type(`${ch}.couverture`, 'fraction dans [0,1] ou null');
      else if (statut === 'candidat') {
        if (couv === null) c.erreur('valeur_interdite', fichier, `${ch}.couverture`, 'Un candidat retenu doit porter sa couverture (non null).');
        else if (!Number.isNaN(seuil) && couv >= seuil) c.erreur('valeur_interdite', fichier, `${ch}.couverture`, `Couverture ${couv} ≥ seuil ${seuil} : ce tracé est maintenu, pas un candidat « disparu ».`);
      }
      if (x['gain_paires'] !== null && !(Number.isSafeInteger(x['gain_paires']) && estFini(x['gain_paires']) && x['gain_paires'] >= 0)) ctx.type(`${ch}.gain_paires`, 'entier ≥ 0 ou null (non calculé)');
      const g = x['geometry'];
      if (g['type'] !== 'LineString' && g['type'] !== 'MultiLineString') ctx.type(`${ch}.geometry.type`, 'LineString ou MultiLineString');
      else controlerGeometrie(ctx, g, `${ch}.geometry`);
    });
    if ('bilan' in brut) {
      const bilan = brut['bilan'];
      if (!Array.isArray(bilan) || bilan.length !== sourceAnnees.length) ctx.type('bilan', 'bilan par année source');
      else {
        const annees = new Set<number>();
        for (const b of bilan) {
          if (!estObjet(b) || !estEntier(b['annee']) || !sourceAnnees.includes(b['annee']) || annees.has(b['annee']) ||
              !estEntier(b['haies']) || b['haies'] < 0 || !estObjet(b['statuts'])) { ctx.type('bilan', 'année et effectifs valides'); continue; }
          annees.add(b['annee']);
          const st = b['statuts'];
          if (!STATUTS_CANDIDAT.every(k => estEntier(st[k]) && st[k] >= 0) ||
              STATUTS_CANDIDAT.reduce((n, k) => n + Number(st[k]), 0) !== b['haies'] ||
              ['candidat', 'indetermine'].some(k => st[k] !== liste.filter(x => estObjet(x) && x['source_annee'] === b['annee'] && x['statut'] === k).length))
            ctx.type('bilan', 'effectifs cohérents avec les candidats et indéterminés chargés');
        }
      }
    }
    if (!ids.size) c.avertissement('resultat_absent', fichier, 'candidats', 'Aucun candidat dans ce produit (liste vide).');
  },
  chronologie(c, fichier, brut) {
    const ctx = new Contexte(c,fichier);
    if (!estObjet(brut)) return ctx.type('', 'objet');
    ctx.version(brut,'1.0');
    if(brut['mode'] !== 'descriptif') ctx.type('mode','descriptif');
    const etats=brut['etats']; if(!Array.isArray(etats) || etats.length !== 3) return ctx.type('etats','trois états');
    const annees=new Set<number>();
    etats.forEach((e,i)=>{
      const ch=`etats[${i}]`; if(!estObjet(e)) return ctx.type(ch,'objet');
      if(![1947,2010,2016].includes(e['annee'] as number) || annees.has(e['annee'] as number)) ctx.type(ch,'année distincte 1947/2010/2016');
      annees.add(e['annee'] as number);
      if(e['dossier'] !== `etats/${e['annee']}/` || e['archive'] !== `h11-${e['annee']}.json.gz`) ctx.type(ch,'chemins locaux versionnés');
      for(const k of ['haies','bois','longueur_haies_m','surface_boisee_m2']) if(!estFini(e[k]) || e[k]<0) ctx.type(`${ch}.${k}`,'nombre positif ou nul');
      if(!Array.isArray(e['anomalies_2000']) || !e['anomalies_2000'].every(estChaineNonVide)) ctx.type(ch,'identifiants des anomalies');
    });
  },
  secteurs(c, fichier, brut, troncons, millesime) {
    const ctx = new Contexte(c, fichier);
    if (!estObjet(brut)) return ctx.type('', 'objet');
    ctx.version(brut, '1.0');
    if (brut['projection_calcul'] !== 'EPSG:2154' || brut['millesime'] !== millesime)
      c.erreur('unite_incoherente', fichier, '', 'Projection ou millésime incompatible avec le cœur.');
    if (brut['regle'] !== 'union-geometrique-frontiere-code-croissant-v1') ctx.type('regle', 'règle versionnée connue');
    if (!Array.isArray(brut['sources_ids']) || !brut['sources_ids'].length || !brut['sources_ids'].every(estChaineNonVide)) ctx.type('sources_ids', 'références de sources');
    const liste = brut['secteurs'];
    if (!Array.isArray(liste)) return ctx.type('secteurs', 'liste');
    const ids = new Set<string>();
    liste.forEach((s, i) => {
      const ch = `secteurs[${i}]`;
      if (!estObjet(s)) return ctx.type(ch, 'objet');
      if (!estChaineNonVide(s['id']) || !estChaineNonVide(s['nom'])) return ctx.type(ch, 'id et nom non vides');
      if (ids.has(s['id'])) c.erreur('id_duplique', fichier, ch, 'Secteur en double.');
      ids.add(s['id']);
      ctx.enumeration(s['couverture'], COUVERTURES, `${ch}.couverture`);
      const b = s['emprise'];
      if (!(Array.isArray(b) && b.length === 4 && b.every(estFini) && b[0]! <= b[2]! && b[1]! <= b[3]! && Math.abs(b[0]!) <= 180 && Math.abs(b[2]!) <= 180 && Math.abs(b[1]!) <= 90 && Math.abs(b[3]!) <= 90)) ctx.type(`${ch}.emprise`, 'emprise longitude/latitude');
      for (const k of ['longueur_haies_m', 'nombre_objets', 'surface_boisee_m2']) {
        if (!(k in s) || !(s[k] === null || (estFini(s[k]) && s[k] >= 0))) ctx.type(`${ch}.${k}`, 'nombre positif ou nul, ou null');
      }
      if (!(estFini(s['surface_couverte_m2']) && s['surface_couverte_m2'] > 0)) ctx.type(`${ch}.surface_couverte_m2`, 'surface positive en m²');
      if (estFini(s['surface_boisee_m2']) && estFini(s['surface_couverte_m2']) && s['surface_boisee_m2'] > s['surface_couverte_m2'] + 1) ctx.type(`${ch}.surface_boisee_m2`, 'surface sans double compte');
      if (s['fragmentation'] !== null) ctx.type(`${ch}.fragmentation`, 'null tant que la définition scientifique est ouverte');
      const refs = s['troncons_ids'];
      if (!Array.isArray(refs) || !refs.every(estChaineNonVide)) return ctx.type(`${ch}.troncons_ids`, 'liste d’identifiants');
      if (new Set(refs).size !== refs.length) c.erreur('id_duplique', fichier, ch, 'Objet de secteur en double.');
      if (refs.some(id => !troncons.has(id))) c.erreur('reference_orpheline', fichier, ch, 'Objet de secteur absent du catalogue.');
      if (s['nombre_objets'] !== null && s['nombre_objets'] !== refs.length) ctx.type(`${ch}.nombre_objets`, 'nombre des identifiants intersectants distincts');
    });
    if (!ids.has('pilote')) ctx.type('secteurs', 'secteur pilote obligatoire');
  },
  communes(c, fichier, brut) {
    const ctx = new Contexte(c, fichier);
    const features = collection(ctx, brut);
    if (!features || !estObjet(brut)) return;
    ctx.version(brut, VERSION_EXTENSIONS);
    const codes = new Set<string>();
    features.forEach((f, i) => {
      const ch = `features[${i}]`;
      if (!estObjet(f) || !estObjet(f['properties']) || !estObjet(f['geometry'])) return ctx.type(ch, 'Feature');
      const p = f['properties'];
      for (const k of ['code', 'nom', 'couverture']) ctx.champ(p, k, `${ch}.properties`);
      const code = p['code'];
      if ('code' in p && !(typeof code === 'string' && /^[0-9][0-9AB][0-9]{3}$/.test(code))) ctx.type(`${ch}.properties.code`, 'code INSEE à 5 caractères (texte)');
      else if (typeof code === 'string') {
        if (codes.has(code)) c.erreur('id_duplique', fichier, `${ch}.properties.code`, `Commune « ${code} » en double.`);
        codes.add(code);
      }
      if ('nom' in p && !estChaineNonVide(p['nom'])) ctx.type(`${ch}.properties.nom`, 'texte non vide');
      if ('couverture' in p) ctx.enumeration(p['couverture'], COUVERTURES, `${ch}.properties.couverture`);
      if (f['geometry']['type'] !== 'Polygon' && f['geometry']['type'] !== 'MultiPolygon') ctx.type(`${ch}.geometry.type`, 'Polygon ou MultiPolygon');
      else controlerGeometrie(ctx, f['geometry'], `${ch}.geometry`);
    });
  },
  historique(c, fichier, brut, troncons, millesime) {
    const ctx = new Contexte(c, fichier);
    if (!estObjet(brut)) return ctx.type('', 'objet JSON');
    ctx.version(brut, VERSION_EXTENSIONS);
    for (const k of ['annees', 'methode', 'appariements']) ctx.champ(brut, k, '');
    const annees = brut['annees'];
    if (!(Array.isArray(annees) && annees.length > 0 && annees.every(estEntier))) return ctx.type('annees', 'liste non vide d’années');
    const m = brut['methode'];
    if ('methode' in brut) {
      if (!estObjet(m) || !estChaineNonVide(m['id']) || !estChaineNonVide(m['description']) || !('tolerance_m' in m) || !(m['tolerance_m'] === null || estFini(m['tolerance_m'])))
        ctx.type('methode', 'objet { id, description, tolerance_m (nombre ou null) }');
    }
    const liste = brut['appariements'];
    if (!Array.isArray(liste)) return ctx.type('appariements', 'liste');
    const groupes = new Set<string>();
    liste.forEach((a, i) => {
      const ch = `appariements[${i}]`;
      if (!estObjet(a)) return ctx.type(ch, 'objet');
      for (const k of ['groupe_id', 'membres', 'statut']) ctx.champ(a, k, ch);
      if (estChaineNonVide(a['groupe_id'])) {
        if (groupes.has(a['groupe_id'])) c.erreur('id_duplique', fichier, `${ch}.groupe_id`, `Groupe « ${a['groupe_id']} » en double.`);
        groupes.add(a['groupe_id']);
      } else if ('groupe_id' in a) ctx.type(`${ch}.groupe_id`, 'texte non vide');
      if ('statut' in a) ctx.enumeration(a['statut'], STATUTS_APPARIEMENT, `${ch}.statut`);
      const membres = a['membres'];
      if (!Array.isArray(membres) || membres.length === 0) return ctx.type(`${ch}.membres`, 'liste non vide');
      membres.forEach((mb, j) => {
        const mc = `${ch}.membres[${j}]`;
        if (!estObjet(mb) || !estEntier(mb['annee']) || !estChaineNonVide(mb['source_uid'])) return ctx.type(mc, 'objet { annee, source_uid }');
        if (!annees.includes(mb['annee'])) c.erreur('reference_orpheline', fichier, `${mc}.annee`, `Année ${mb['annee']} absente de la liste « annees ».`);
        if (mb['annee'] === millesime && !troncons.has(mb['source_uid']))
          c.erreur('reference_orpheline', fichier, `${mc}.source_uid`, `« ${mb['source_uid']} » (${millesime}) absent de troncons.geojson.`);
      });
    });
  },
  contexte(c, fichier, brut) {
    const ctx=new Contexte(c,fichier);
    if(!estObjet(brut))return ctx.type('', 'objet');
    ctx.version(brut,'1.0');
    if(typeof brut['fictif']!=='boolean' || brut['usage']!=='contexte_visuel')ctx.type('', 'contexte visuel signalé réel/fictif');
    if(!Array.isArray(brut['couches']))return ctx.type('couches','liste');
    const ids=new Set<string>();
    brut['couches'].forEach((x,i)=>{
      const ch=`couches[${i}]`;if(!estObjet(x))return ctx.type(ch,'couche');
      if(!['routes','hydrographie'].includes(String(x['id'])) || ids.has(String(x['id'])))ctx.type(ch,'identifiant de couche reconnu et unique');
      ids.add(String(x['id']));
      if(!estChaineNonVide(x['source_id'])||!estChaineNonVide(x['libelle'])||!(x['millesime']===null||estEntier(x['millesime']))||
         typeof x['date_recuperation']!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x['date_recuperation'])||typeof x['entree_sha256']!=='string'||!HEX64.test(x['entree_sha256']))ctx.type(ch,'provenance, date et empreinte complètes');
      if(!Array.isArray(x['features']))return ctx.type(ch,'features');
      const objets=new Set<string>();
      x['features'].forEach((f,j)=>{
        const fc=`${ch}.features[${j}]`;
        if(!estObjet(f)||f['type']!=='Feature'||!estObjet(f['properties'])||!estObjet(f['geometry']))return ctx.type(fc,'Feature');
        const id=f['properties']['id'];if(!estChaineNonVide(id)||objets.has(id))ctx.type(fc,'id unique');else objets.add(id);
        if(!['LineString','MultiLineString'].includes(String(f['geometry']['type'])))ctx.type(fc,'ligne');
        else controlerGeometrie(ctx,f['geometry'],fc);
      });
    });
  },
  restaurations(c, fichier, brut, _troncons, millesime) {
    const message = verifierRestaurations(brut, millesime);
    if (message) c.erreur('valeur_interdite', fichier, '', message);
  },
  sensibilite(c, fichier, brut, troncons, millesime) {
    const message = verifierSensibilite(brut, troncons, millesime);
    if (message) c.erreur('valeur_interdite', fichier, '', message);
  },
  variantes(c, fichier, brut, troncons) {
    const ctx = new Contexte(c, fichier);
    if (!estObjet(brut)) return ctx.type('', 'objet JSON');
    ctx.version(brut, VERSION_EXTENSIONS);
    for (const k of ['metric_id', 'unite', 'reference_id', 'variantes']) ctx.champ(brut, k, '');
    for (const k of ['metric_id', 'unite', 'reference_id']) if (k in brut && !estChaineNonVide(brut[k])) ctx.type(k, 'texte non vide');
    const liste = brut['variantes'];
    if (!Array.isArray(liste) || liste.length === 0) return ctx.type('variantes', 'liste non vide');
    const ids = new Set<string>();
    let reference: string | null = null;
    liste.forEach((v, i) => {
      const ch = `variantes[${i}]`;
      if (!estObjet(v)) return ctx.type(ch, 'objet');
      for (const k of ['variante_id', 'libelle', 'parametres', 'parametres_hash', 'valeurs']) ctx.champ(v, k, ch);
      if (estChaineNonVide(v['variante_id'])) {
        if (ids.has(v['variante_id'])) c.erreur('id_duplique', fichier, `${ch}.variante_id`, `Variante « ${v['variante_id']} » en double.`);
        ids.add(v['variante_id']);
      }
      if ('parametres' in v && !estObjet(v['parametres'])) ctx.type(`${ch}.parametres`, 'objet');
      if ('parametres_hash' in v && !(typeof v['parametres_hash'] === 'string' && HEX64.test(v['parametres_hash']))) ctx.type(`${ch}.parametres_hash`, 'SHA-256 hexadécimal');
      const valeurs = v['valeurs'];
      if (!Array.isArray(valeurs)) return ctx.type(`${ch}.valeurs`, 'liste');
      const vus = new Set<string>();
      valeurs.forEach((x, j) => {
        const xc = `${ch}.valeurs[${j}]`;
        if (!estObjet(x) || !estChaineNonVide(x['source_uid']) || !('valeur' in x) || !('rang' in x)) return ctx.type(xc, 'objet { source_uid, valeur, rang }');
        const uid = x['source_uid'];
        if (vus.has(uid)) c.erreur('id_duplique', fichier, `${xc}.source_uid`, `« ${uid} » en double dans la variante.`);
        vus.add(uid);
        if (!troncons.has(uid)) c.erreur('reference_orpheline', fichier, `${xc}.source_uid`, `« ${uid} » absent de troncons.geojson.`);
        if (x['valeur'] !== null && !estFini(x['valeur'])) ctx.type(`${xc}.valeur`, 'nombre ou null');
        if (x['rang'] !== null && !(estFini(x['rang']) && x['rang'] >= 1)) ctx.type(`${xc}.rang`, 'nombre ≥ 1 ou null');
        if (x['rang'] !== null && x['valeur'] === null) c.erreur('valeur_interdite', fichier, `${xc}.rang`, 'Rang sans valeur : un classement exige une valeur.');
      });
      const cle = [...vus].sort().join('\u0000');
      if (reference === null) reference = cle;
      else if (cle !== reference)
        c.erreur('variantes_identifiants_differents', fichier, `${ch}.valeurs`, 'Toutes les variantes doivent porter exactement les mêmes identifiants (même univers de classement).');
    });
    if (estChaineNonVide(brut['reference_id']) && !ids.has(brut['reference_id']))
      c.erreur('reference_orpheline', fichier, 'reference_id', `Variante de référence « ${brut['reference_id']} » absente.`);
  },
};

export function validerExtension<E extends NomExtension>(
  nom: E,
  fichier: string,
  brut: unknown,
  troncons: ReadonlyMap<string, Troncon>,
  millesime: number,
): ResultatValidation<FichiersExtensions[E]> {
  const c = new CollecteurProblemes();
  validateurs[nom](c, fichier, brut, troncons, millesime);
  const ok = !c.aDesErreurs;
  return { ok, problemes: c.resultat(), valeur: ok ? (brut as FichiersExtensions[E]) : null };
}
