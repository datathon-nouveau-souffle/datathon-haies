import type { ScenarioAffichable } from '../contracts/restaurations';
/**
 * Chargement d’un paquet depuis un dossier (URL relative ou absolue se terminant par « / »).
 *
 * 1. `paquet.json` (v0.3) : 404 → paquet v0.2 hérité ; autre échec → `echec`.
 * 2. Les quatre fichiers du cœur, en parallèle : tout échec → `echec` (rien d’affiché à moitié).
 * 3. Validation du cœur + empreinte des paramètres : erreur → `invalide`.
 * 4. Extensions déclarées, indépendamment : échec ou invalidité → disponibilité `erreur`/`invalide`
 *    pour les seules fonctions qui en dépendent ; le reste du paquet reste utilisable.
 * 5. Paquet gelé en profondeur et indexé par identifiant.
 */
import type { Disponibilite, PaquetDonnees, ResultatChargement } from '../contracts/modele';
import { NOMS_FICHIERS_COEUR, type Boisement, type FichiersCoeur, type Troncon } from '../contracts/v0_2';
import { EXTENSIONS, NOM_MANIFESTE, type FichiersExtensions, type Manifeste, type NomExtension } from '../contracts/v0_3';
import { messageEchec, type EchecChargement, type Probleme } from '../errors/problemes';
import { empreinteParametres } from './canonique';
import { validerCoeur, validerExtension, validerManifeste } from './valider';

export type Lecteur = (url: string) => Promise<Response>;

type Lecture = { readonly ok: true; readonly json: unknown } | { readonly ok: false; readonly echec: EchecChargement };

async function lireJson(lecteur: Lecteur, base: string, fichier: string): Promise<Lecture> {
  let reponse: Response;
  try {
    reponse = await lecteur(new URL(fichier, base).href);
  } catch {
    return { ok: false, echec: { fichier, cause: 'reseau', statutHttp: null, message: '' } };
  }
  if (!reponse.ok) return { ok: false, echec: { fichier, cause: 'http', statutHttp: reponse.status, message: '' } };
  try {
    return { ok: true, json: JSON.parse(await reponse.text()) as unknown };
  } catch {
    return { ok: false, echec: { fichier, cause: 'json', statutHttp: reponse.status, message: '' } };
  }
}

const echec = (e: EchecChargement): ResultatChargement => ({ etat: 'echec', ...e, message: messageEchec(e) });

/** Gel récursif : une vue dérivée ne peut pas modifier le paquet source. */
export function gelerProfond<T>(valeur: T): T {
  if (valeur !== null && typeof valeur === 'object' && !Object.isFrozen(valeur)) {
    Object.freeze(valeur);
    for (const v of Object.values(valeur)) gelerProfond(v);
  }
  return valeur;
}

async function controleEmpreinte(fichier: string, chemin: string, parametres: Readonly<Record<string, unknown>>, attendu: unknown): Promise<Probleme | null> {
  const calcule = await empreinteParametres(parametres);
  if (calcule === null)
    return { code: 'empreinte_non_verifiable', gravite: 'avertissement', fichier, chemin, message: 'Empreinte des paramètres non vérifiable dans ce navigateur (Web Crypto indisponible hors contexte sécurisé).' };
  if (calcule !== attendu)
    return { code: 'empreinte_incoherente', gravite: 'erreur', fichier, chemin, message: `Les paramètres ne correspondent pas à leur empreinte (calculée ${calcule.slice(0, 12)}…, déclarée ${String(attendu).slice(0, 12)}…). Paramètres modifiés sans recalcul ?` };
  return null;
}

export interface OptionsChargement {
  /** `fetch` par défaut ; injectable pour les tests. */
  readonly lecteur?: Lecteur;
}

export async function chargerPaquet(base: string, options: OptionsChargement = {}): Promise<ResultatChargement> {
  const lecteur: Lecteur = options.lecteur ?? ((url: string) => fetch(url));
  const baseAbs = new URL(base.endsWith('/') ? base : `${base}/`, globalThis.location?.href ?? 'http://localhost/').href;

  // 1. Manifeste facultatif
  let manifeste: Manifeste | null = null;
  const lm = await lireJson(lecteur, baseAbs, NOM_MANIFESTE);
  if (lm.ok) {
    // Validé AVANT toute lecture : les chemins déclarés ne sortent pas du dossier du paquet.
    const vm = validerManifeste(lm.json, null);
    if (!vm.ok || !vm.valeur) return { etat: 'invalide', problemes: vm.problemes };
    manifeste = vm.valeur;
  } else if (!(lm.echec.cause === 'http' && lm.echec.statutHttp === 404)) return echec(lm.echec);

  const noms = manifeste?.fichiers ?? NOMS_FICHIERS_COEUR;

  // 2. Cœur
  const cles = Object.keys(NOMS_FICHIERS_COEUR) as (keyof FichiersCoeur)[];
  const lectures = await Promise.all(cles.map(k => lireJson(lecteur, baseAbs, noms[k])));
  const brut: Record<string, unknown> = {};
  for (const [i, l] of lectures.entries()) {
    if (!l.ok) return echec(l.echec);
    brut[cles[i]!] = l.json;
  }

  // 3. Validation
  const vc = validerCoeur(brut as unknown as FichiersCoeur);
  const problemes: Probleme[] = [...vc.problemes];
  if (manifeste) problemes.push(...validerManifeste(manifeste, vc.valeur?.metadata.fictif ?? null).problemes.filter(p => p.code === 'fictif_mal_signale'));
  if (problemes.some(p => p.gravite === 'erreur') || !vc.valeur) return { etat: 'invalide', problemes };
  const coeur = vc.valeur;
  const pe = await controleEmpreinte(NOMS_FICHIERS_COEUR.metadata, 'parametres.parametres_hash', coeur.metadata.parametres, coeur.metadata.parametres.parametres_hash);
  if (pe) problemes.push(pe);
  if (pe?.gravite === 'erreur') return { etat: 'invalide', problemes };

  const index = {
    troncons: new Map<string, Troncon>(coeur.troncons.features.map(f => [f.properties.id, f])),
    boisements: new Map<string, Boisement>(coeur.boisements.features.map(f => [f.properties.id, f])),
    scenarios: new Map<string, ScenarioAffichable>(coeur.scenarios.scenarios.map(s => [s.id, s])),
  };

  // 4. Extensions, indépendamment
  const extensions = {} as { [E in NomExtension]: Disponibilite<FichiersExtensions[E]> };
  // Écriture générique sans intersection exponentielle des dix unions de disponibilité (TS2590).
  const definir = <E extends NomExtension>(nom: E, valeur: Disponibilite<FichiersExtensions[E]>): void => { Object.defineProperty(extensions, nom, { value: valeur, writable: true, enumerable: true, configurable: true }); };
  await Promise.all(
    EXTENSIONS.map(async nom => {
      const fichier = manifeste?.fichiers[nom];
      if(nom==='contexte'){ definir(nom,{etat:'absente',raison:'Chargement à la demande.'});return; }
      if (!fichier) {
        definir(nom, { etat: 'absente', raison: manifeste ? `Extension « ${nom} » non fournie par ce paquet.` : 'Paquet v0.2 sans paquet.json : extension non disponible.' });
        return;
      }
      const l = await lireJson(lecteur, baseAbs, fichier);
      if (!l.ok) {
        definir(nom, { etat: 'erreur', message: messageEchec(l.echec) });
        return;
      }
      const v = validerExtension(nom, fichier, l.json, index.troncons, coeur.metadata.millesime);
      const ps = [...v.problemes];
      if (v.ok && nom === 'variantes') {
        const fv = v.valeur as FichiersExtensions['variantes'];
        for (const [i, va] of fv.variantes.entries()) {
          const p = await controleEmpreinte(fichier, `variantes[${i}].parametres_hash`, va.parametres, va.parametres_hash);
          if (p) ps.push(p);
        }
      }
      if (v.ok && (nom === 'candidats' || nom === 'restaurations')) {
        const fc = v.valeur as FichiersExtensions['candidats'];
        const pb = await controleEmpreinte(fichier, 'parametres.parametres_hash', fc.parametres, fc.parametres.parametres_hash);
        if (pb) ps.push(pb);
      }
      if (v.ok && nom === 'priorites') {
        const fp = v.valeur as FichiersExtensions['priorites'];
        const p = await controleEmpreinte(fichier, 'parametres.parametres_hash', fp.parametres, fp.parametres.parametres_hash);
        if (p) ps.push(p);
        if (fp.fictif !== coeur.metadata.fictif)
          ps.push({ code: 'fictif_mal_signale', gravite: 'erreur', fichier, chemin: 'fictif', message: `Priorités fictif=${fp.fictif} dans un paquet fictif=${coeur.metadata.fictif} : mélange réel/fictif refusé.` });
      }
      const enErreur = ps.some(p => p.gravite === 'erreur');
      definir(nom, (enErreur ? { etat: 'invalide', problemes: ps } : { etat: 'disponible', donnees: v.valeur }) as never);
      if (!enErreur) problemes.push(...ps);
    }),
  );

  // Liens entre extensions, après leurs lectures parallèles.
  const secteurs = extensions.secteurs;
  if (secteurs.etat === 'disponible') {
    const sources = extensions.sources;
    const communes = extensions.communes;
    const refsOk = sources.etat === 'disponible' && secteurs.donnees.sources_ids.every(id => sources.donnees.sources.some(s => s.source_id === id));
    const codesOk = communes.etat === 'disponible' && secteurs.donnees.secteurs.every(s => s.id === 'pilote' || communes.donnees.features.some(c => c.properties.code === s.id));
    if (!refsOk || !codesOk) extensions.secteurs = { etat: 'invalide', problemes: [{ code: 'reference_orpheline', gravite: 'erreur', fichier: 'secteurs.json', chemin: '', message: 'Sources ou communes des statistiques absentes ou invalides.' }] };
  }

  let lectureContexte: Promise<Disponibilite<FichiersExtensions['contexte']>> | undefined;
  const chargerContexte = (): Promise<Disponibilite<FichiersExtensions['contexte']>> => {
    if(lectureContexte)return lectureContexte;
    lectureContexte=(async()=>{
      const fichier=manifeste?.fichiers.contexte;
      if(!fichier)return {etat:'absente' as const,raison:'Contexte non fourni.'};
      const l=await lireJson(lecteur,baseAbs,fichier);
      if(!l.ok)return {etat:'erreur' as const,message:messageEchec(l.echec)};
      const v=validerExtension('contexte',fichier,l.json,index.troncons,coeur.metadata.millesime);
      if(!v.ok || !v.valeur)return {etat:'invalide' as const,problemes:v.problemes};
      const f=v.valeur,sources=extensions.sources;
      if(f.fictif!==coeur.metadata.fictif || sources.etat!=='disponible' || f.couches.some(c=>!sources.donnees.sources.some(s=>s.source_id===c.source_id && s.statut==='controlee' && s.millesime===c.millesime && s.date_recuperation===c.date_recuperation && s.empreinte_sha256===c.entree_sha256)))
        return {etat:'invalide' as const,problemes:[{code:'reference_orpheline' as const,gravite:'erreur' as const,fichier,chemin:'couches',message:'Provenance du contexte incompatible.'}]};
      return gelerProfond({etat:'disponible' as const,donnees:f});
    })().then(r=>{if(r.etat!=='disponible')lectureContexte=undefined;return r;});
    return lectureContexte;
  };

  // Sensibilité D03 : même paquet et, en réel, même référence D01 contrôlée.
  const sensibilite = extensions.sensibilite;
  if (sensibilite.etat === 'disponible') {
    const f = sensibilite.donnees;
    const ps: Probleme[] = [];
    if (f.fictif !== coeur.metadata.fictif)
      ps.push({ code: 'fictif_mal_signale', gravite: 'erreur', fichier: 'sensibilite.json', chemin: 'fictif', message: 'Mélange réel/fictif refusé pour la sensibilité.' });
    if (f.paquet_parametres_hash !== coeur.metadata.parametres.parametres_hash)
      ps.push({ code: 'empreinte_incoherente', gravite: 'erreur', fichier: 'sensibilite.json', chemin: 'paquet_parametres_hash', message: 'La sensibilité se rapporte à un autre jeu de paramètres de référence.' });
    if (!f.fictif) {
      const pr = extensions.priorites;
      const ref = f.variantes.find(v => v.variante_id === f.reference_id)!;
      const valeurs = new Map(ref.valeurs.map(x => [x.source_uid, x]));
      if (pr.etat !== 'disponible' || ref.reference_paires !== pr.donnees.reference_paires ||
          pr.donnees.valeurs.some(x => valeurs.get(x.source_uid)?.paires_perdues !== x.paires_perdues || valeurs.get(x.source_uid)?.rang !== x.rang) ||
          pr.donnees.valeurs.length !== ref.valeurs.length)
        ps.push({ code: 'reference_orpheline', gravite: 'erreur', fichier: 'sensibilite.json', chemin: 'reference_id', message: 'La référence 0 m ne correspond pas au produit D01 de ce paquet.' });
    }
    if (ps.length) extensions.sensibilite = { etat: 'invalide', problemes: ps };
  }

  // Extension C1 : références croisées obligatoires ; aucune valeur dpc fabriquée.
  const restaurations = extensions.restaurations;
  const scenarios: ScenarioAffichable[] = [...coeur.scenarios.scenarios];
  if (restaurations.etat === 'disponible') {
    const f = restaurations.donnees, cs = extensions.candidats, pr = extensions.priorites;
    const candidats = new Map(cs.etat === 'disponible' ? cs.donnees.candidats.map(c => [c.id, c]) : []);
    const message = f.fictif !== coeur.metadata.fictif || f.paquet_parametres_hash !== coeur.metadata.parametres.parametres_hash ||
      cs.etat !== 'disponible' || f.candidats_parametres_hash !== cs.donnees.parametres.parametres_hash ||
      pr.etat !== 'disponible' || f.reference_paires !== pr.donnees.reference_paires ||
      f.scenarios.some(s => { const c = candidats.get(s.candidat_id); return !c || c.statut !== 'candidat' ||
        c.gain_paires !== s.gain_paires || c.longueur_m !== s.longueur_m || index.scenarios.has(s.id); });
    if (message) extensions.restaurations = { etat: 'invalide', problemes: [{ code: 'reference_orpheline', gravite: 'erreur', fichier: 'restaurations.json', chemin: '', message: 'Restaurations incompatibles avec le paquet, les priorités ou les candidats contrôlés.' }] };
    else for (const s of f.scenarios) {
      const vue: ScenarioAffichable = { id: s.id, type: 'restauration', troncons_ids: [], longueur_m: s.longueur_m,
        indicateur_avant: f.reference_paires, indicateur_apres: s.paires_apres, unite: f.unite, statut: s.statut,
        candidat: candidats.get(s.candidat_id)!, metric_id: f.metric_id };
      scenarios.push(vue); index.scenarios.set(vue.id, vue);
    }
  }

  // 5. Gel et index
  gelerProfond(coeur);
  for (const e of Object.values(extensions)) gelerProfond(e);
  const paquet: PaquetDonnees = gelerProfond({
    chargerContexte,
    version: {
      coeur: '0.2',
      manifeste: manifeste ? '0.3' : null,
      parametres_hash: coeur.metadata.parametres.parametres_hash,
      millesime: coeur.metadata.millesime,
    },
    fictif: coeur.metadata.fictif,
    metadata: coeur.metadata,
    troncons: coeur.troncons.features,
    boisements: coeur.boisements.features,
    scenarios,
    index,
    extensions,
    manifeste: manifeste ? gelerProfond(manifeste) : null,
    avertissements: problemes.filter(p => p.gravite === 'avertissement'),
  });
  return { etat: 'pret', paquet };
}
