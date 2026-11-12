/**
 * Adaptateur Leaflet 1.9.4 → CarteInteractive (MapPort). SEUL fichier du projet qui importe Leaflet.
 * - Rendu Canvas avec tolérance de clic (haie proche du bord ou fine cliquable).
 * - Les couches locales sont consultables hors ligne sans le fond distant.
 *   Le fond IGN est facultatif ; son échec n’empêche jamais l’affichage des couches.
 * - Aucun texte issu des données n’est injecté dans le HTML de Leaflet (attribution statique).
 */
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { PaquetDonnees } from '../core/contracts/modele';
import type { CarteInteractive, Emprise, EtatFond, ModeCouleur } from '../core/contracts/ports';
import type { Troncon } from '../core/contracts/v0_2';
import { selectEmprise } from '../core/state/selecteurs';
import { chargerScores, couleurScore, CLASSES_SCORE, classeScore, classesActives, changementsScores, reessaisScores, scoreVisible } from '../core/data/indices';
import { indexPriorites } from '../core/data/priorites';
import { classeLiaisons, classesLiaisons, type ClassesLiaisons } from '../core/data/liaisons';

/** Plan IGN v2 (Géoplateforme, Licence Ouverte 2.0), activable depuis l’interface. */
export const FOND_IGN = {
  url: 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image/png&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',
  attribution: '© IGN, Plan IGN v2 (Licence Ouverte 2.0)',
} as const;

export interface OptionsCarte {
  /** Clic sur un objet : son identifiant. */
  readonly surClicMaille?: (id:string) => void;
  readonly surClicObjet: (id: string) => void;
  readonly surEtatFond?: (etat: EtatFond) => void;
  /** Le sélecteur de couleurs change d’indicateur (la liste suit le même choix). */
  readonly surChangementMode?: (mode: ModeCouleur) => void;
  readonly fond?: { readonly url: string; readonly attribution: string };
}

const couleur = (nom: string): string => getComputedStyle(document.documentElement).getPropertyValue(nom).trim() || '#3f5a4d';

interface Styles {
  troncon(t: Troncon): L.PathOptions;
  boisement: L.PathOptions;
  selection: L.PathOptions;
  evidence: L.PathOptions;
  attenue: number;
}

function lireStyles(): Styles {
  const haie = couleur('--map-haie');
  const candidat = couleur('--map-candidat');
  const chemin = couleur('--map-chemin');
  return {
    troncon: t =>
      t.properties.etat === 'candidat_restauration'
        ? { color: candidat, weight: 3, dashArray: '6 4', lineCap: 'butt' }
        : t.properties.nature === 'CR'
          ? { color: chemin, weight: 2.5, dashArray: '1 5', lineCap: 'round' }
          : { color: haie, weight: t.properties.nature === 'ZB' ? 4 : 2.5, dashArray: '', lineCap: 'round' },
    boisement: { color: couleur('--map-bois-contour'), weight: 1, fillColor: couleur('--map-bois'), fillOpacity: 0.55 },
    selection: { color: couleur('--color-text'), weight: 6, opacity: 1 },
    evidence: { color: couleur('--map-priorite'), weight: 5, dashArray: '' },
    attenue: 0.18,
  };
}

/** En dessous, une haie isolée de quelques dizaines de mètres n’est pas discernable. */
const ZOOM_LISIBLE = 14;

const traitAdaptatif = (troncon?: Troncon): boolean =>
  troncon?.properties.nature === 'haie' || troncon?.properties.etat === 'candidat_restauration';

const versLeaflet = (e: Emprise): L.LatLngBounds => L.latLngBounds([e[1], e[0]], [e[3], e[2]]);

export function creerCarte(conteneur: HTMLElement, options: OptionsCarte): CarteInteractive {
  const carte = L.map(conteneur, {
    preferCanvas: true,
    renderer: L.canvas({ tolerance: 6 }),
    zoomControl: false,
    attributionControl: true,
    minZoom: 7,
    maxZoom: 19,
  });
  carte.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  L.control.zoom({ position: 'topleft', zoomInTitle: 'Zoom avant', zoomOutTitle: 'Zoom arrière' }).addTo(carte);
  L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(carte);
  carte.setView([48.67, 0.46], 12);
  /**
   * Leaflet 1.9 ignore silencieusement un nouveau cadrage avec changement de zoom pendant une
   * animation de zoom (_tryAnimatedZoom). Un choix rapide de l'utilisateur serait perdu : le cadrage
   * demandé pendant l'animation est appliqué à sa fin (le dernier demandé l'emporte).
   */
  let cadrageEnAttente: (() => void) | null = null;
  carte.on('zoomend', () => { const f = cadrageEnAttente; cadrageEnAttente = null; f?.(); });
  const ajuster = (b: L.LatLngBounds, o: L.FitBoundsOptions): void => {
    if ((carte as unknown as { _animatingZoom?: boolean })._animatingZoom) cadrageEnAttente = () => carte.fitBounds(b, o);
    else { cadrageEnAttente = null; carte.fitBounds(b, o); }
  };

  const styles = lireStyles();
  const traces = {
    troncons: L.layerGroup().addTo(carte),
    croissillons: L.layerGroup().addTo(carte),
    autres: L.layerGroup().addTo(carte),
  };
  const couches = { boisements: L.layerGroup().addTo(carte), communes: L.layerGroup() };
  const facteurTraits = () => Math.min(1, Math.max(0.32, 1 - (15 - carte.getZoom()) * 0.17));
  let echelleTraits = facteurTraits();
  const affinerTrait = (style: L.PathOptions): L.PathOptions => ({ ...style, weight: (style.weight ?? 2.5) * echelleTraits });
  let contexteFourni: import('../core/contracts/contexte').FichierContexte | null = null;
  const contextes = new Map<string, L.GeoJSON>();
  const grille = L.featureGroup<L.GeoJSON>();
  let legendeGrille: L.Control|null=null;
  const restaurationLayer=L.layerGroup();
  let legendeRestauration:L.Control|null=null;
  const candidatsLayer = L.layerGroup();
  let legendeCandidats: L.Control|null=null;
  const bornesCandidats=new Map<string,L.LatLngBounds>();
  const index = new Map<string, { couche: L.Path; style: L.PathOptions }>();
  let selectionId: string | null = null;
  let visibles: ReadonlySet<string> | null = null;
  let surlignes = new Set<string>();
  let evidence: ReadonlySet<string> | null = null;
  let scenarioIds: ReadonlySet<string> | null = null;
  let scenarioVue: 'avant' | 'apres' = 'avant';
  let legendeEvidence: L.Control | null = null;
  let cadrage: L.LatLngBounds | null = null;
  let paquet: PaquetDonnees | null = null;
  let scores: Map<string, number | null> | null = null;
  const fmt = (n: number): string => n.toLocaleString('fr-FR');
  let mode: ModeCouleur = 'note';
  /** Les deux indicateurs n’existent que sur la carte réelle de 2016. */
  const modeActif = (): boolean => paquet?.version.millesime === 2016 && !paquet.fictif;
  /** Liaisons coupées par haie (valeurs du produit livré) et classes d’affichage tirées des données. */
  let liaisons: { valeurs: Map<string, number | null>; classes: ClassesLiaisons; effectifs: number[]; nonCalcule: number; reference: number } | null = null;
  const calculerLiaisons = (p: PaquetDonnees): void => {
    liaisons = null;
    const ip = indexPriorites(p);
    if (!ip || p.fictif || p.version.millesime !== 2016) return;
    const valeurs = new Map<string, number | null>();
    for (const t of p.troncons) {
      if (t.properties.nature !== 'haie') continue;
      const v = ip.parId.get(t.properties.id);
      valeurs.set(t.properties.id, v && v.valeur !== null ? v.paires_perdues : null);
    }
    const classes = classesLiaisons(valeurs.values());
    const effectifs = classes.classes.map(() => 0);
    let nonCalcule = 0;
    for (const v of valeurs.values()) {
      const c = classeLiaisons(v, classes);
      if (c < 0) nonCalcule++;
      else effectifs[c]!++;
    }
    liaisons = { valeurs, classes, effectifs, nonCalcule, reference: ip.fichier.reference_paires };
  };
  const COULEUR_NON_CALCULE = '#808890';
  /** Couleur (et épaisseur) d’une haie selon le mode choisi ; vide hors carte réelle de 2016. */
  const styleCouleurHaie = (t: Troncon): L.PathOptions => {
    if (t.properties.nature !== 'haie' || !modeActif()) return {};
    if (mode === 'liaisons') {
      if (!liaisons) return {};
      const c = classeLiaisons(liaisons.valeurs.get(t.properties.id), liaisons.classes);
      if (c < 0) return { color: COULEUR_NON_CALCULE, weight: 1.5, dashArray: '2 4' };
      const k = liaisons.classes.classes[c]!;
      return { color: k.couleur, weight: k.epaisseur };
    }
    return scores ? { color: couleurScore(scores.get(t.properties.id)) } : {};
  };
  /** Les classes cochées dans la légende de la note ne masquent les haies que dans ce mode. */
  const masqueNote = (id: string): boolean =>
    mode === 'note' && scores !== null && modeActif() && Boolean(paquet?.index.troncons.has(id)) && !scoreVisible(scores.get(id));
  const nouvelleLegende = (titre: string, phrase: string): { d: HTMLElement; details: HTMLDetailsElement } => {
    const d = L.DomUtil.create('div', 'legende-mailles legende-couleurs');
    d.style.background = 'white'; d.style.padding = '8px';
    d.style.maxWidth = 'min(280px,65vw)'; d.style.maxHeight = '45vh'; d.style.overflowY = 'auto';
    const details = document.createElement('details');
    details.open = true;
    const summary = document.createElement('summary'); summary.textContent = titre; details.append(summary);
    const texte = document.createElement('p'); texte.textContent = phrase; details.append(texte);
    d.append(details);
    L.DomEvent.disableClickPropagation(d); L.DomEvent.disableScrollPropagation(d);
    return { d, details };
  };
  const ligneLegende = (couleurPastille: string, texte: string): HTMLElement => {
    const ligne = document.createElement('div'); ligne.style.padding = '3px 0';
    const pastille = document.createElement('span'); pastille.textContent = '● '; pastille.style.color = couleurPastille; pastille.setAttribute('aria-hidden', 'true');
    ligne.append(pastille, document.createTextNode(texte));
    return ligne;
  };
  const legendeScores = new L.Control({ position: 'topright' });
  legendeScores.onAdd = () => {
    const { d, details } = nouvelleLegende('Note de la haie', 'Note de 0 à 1 qui combine liaisons entre bois, prairies et diversité des milieux.');
    CLASSES_SCORE.forEach((c, i) => {
      const n = paquet?.troncons.filter(t => t.properties.nature === 'haie' && classeScore(scores?.get(t.properties.id)) === i).length ?? 0;
      if (i === CLASSES_SCORE.length - 1 && n === 0) return;
      const label = document.createElement('label'); label.style.display = 'block'; label.style.padding = '5px 0'; label.title = c.intervalle;
      const input = document.createElement('input'); input.type = 'checkbox'; input.checked = classesActives.has(i);
      input.addEventListener('change', () => { if (input.checked) classesActives.add(i); else classesActives.delete(i); changementsScores.dispatchEvent(new Event('change')); });
      const swatch = document.createElement('span'); swatch.textContent = ' ● '; swatch.style.color = c.couleur; swatch.setAttribute('aria-hidden', 'true');
      label.append(input, swatch, document.createTextNode(`${c.nom} (${fmt(n)})`)); details.append(label);
    });
    const reset = document.createElement('button'); reset.type = 'button'; reset.textContent = 'Afficher toutes les classes';
    reset.addEventListener('click', () => { CLASSES_SCORE.forEach((_, i) => classesActives.add(i)); details.querySelectorAll('input').forEach(x => (x.checked = true)); changementsScores.dispatchEvent(new Event('change')); });
    details.append(reset);
    return d;
  };
  const legendeLiaisons = new L.Control({ position: 'topright' });
  legendeLiaisons.onAdd = () => {
    const { d, details } = nouvelleLegende('Liaisons coupées si elle disparaît', `Liaisons entre bois coupées si cette haie disparaît (sur ${fmt(liaisons?.reference ?? 0)} dans la zone).`);
    liaisons?.classes.classes.forEach((c, i) => details.append(ligneLegende(c.couleur, i === 0 ? `${c.nom} (${fmt(liaisons!.effectifs[0]!)} haies)` : `${c.nom} liaisons (${fmt(liaisons!.effectifs[i]!)} haies)`)));
    if (liaisons?.nonCalcule) details.append(ligneLegende(COULEUR_NON_CALCULE, `non calculé (${fmt(liaisons.nonCalcule)} haies)`));
    return d;
  };
  /** Sélecteur de couleurs : toujours le premier contrôle en haut à droite, donc au-dessus de la légende. */
  const controleMode = new L.Control({ position: 'topright' });
  let formeMode: HTMLElement | null = null;
  let aideMode: HTMLElement | null = null;
  const MODES: readonly (readonly [ModeCouleur, string])[] = [['note', 'Note de la haie'], ['liaisons', 'Liaisons coupées si elle disparaît']];
  const majSelecteur = (): void => {
    if (!formeMode || !aideMode) return;
    formeMode.hidden = !paquet || paquet.fictif;
    formeMode.querySelectorAll<HTMLInputElement>('input').forEach(i => { i.checked = i.value === mode; i.disabled = !modeActif(); });
    aideMode.textContent = modeActif() ? '' : 'Les deux indicateurs sont calculés sur la carte de 2016.';
    aideMode.hidden = modeActif();
  };
  controleMode.onAdd = () => {
    const d = L.DomUtil.create('div', 'legende-mailles selecteur-mode');
    d.style.background = 'white'; d.style.padding = '8px'; d.style.maxWidth = 'min(280px,65vw)';
    const f = document.createElement('fieldset'); f.style.border = '0'; f.style.margin = '0'; f.style.padding = '0';
    const l = document.createElement('legend'); l.textContent = 'Colorer les haies selon :'; l.style.fontWeight = '700'; f.append(l);
    for (const [valeur, libelle] of MODES) {
      const label = document.createElement('label'); label.style.display = 'block'; label.style.padding = '4px 0';
      const input = document.createElement('input'); input.type = 'radio'; input.name = 'mode-couleur'; input.value = valeur;
      input.addEventListener('change', () => { if (input.checked) port.definirModeCouleur?.(valeur); });
      label.append(input, document.createTextNode(` ${libelle}`)); f.append(label);
    }
    const aide = document.createElement('p'); aide.setAttribute('role', 'status'); aide.style.margin = '4px 0 0'; aide.hidden = true; f.append(aide);
    d.append(f); formeMode = f; aideMode = aide;
    L.DomEvent.disableClickPropagation(d); L.DomEvent.disableScrollPropagation(d);
    majSelecteur();
    return d;
  };
  controleMode.addTo(carte);
  let carteLiberee = false;
  const lireScores = (): void => {
    if (scores || paquet?.version.millesime !== 2016 || paquet.fictif) return;
    void chargerScores().then(s => {
      if (carteLiberee || scores) return;
      scores = s;
      if (modeActif()) { appliquerCouleurs(); majLegendes(); }
    }).catch(() => { /* La carte garde ses couleurs usuelles. */ });
  };
  reessaisScores.addEventListener('retry', lireScores);


  const fondDef = options.fond ?? FOND_IGN;
  let fond: L.TileLayer | null = null;
  const signalerFond = (e: EtatFond): void => options.surEtatFond?.(e);

  const styleDe = (id: string): L.PathOptions => {
    const o = index.get(id);
    if (!o) return {};
    if (masqueNote(id)) return {...o.style,opacity:0,fillOpacity:0,interactive:false};
    if (scenarioIds?.has(id) && id !== selectionId) {
      // Référence : la liaison ajoutée n'existe pas, elle n'est pas dessinée. Résultat : trait plein.
      if (scenarioVue === 'avant') return { ...o.style, opacity: 0, fillOpacity: 0 };
      return { ...o.style, color: couleur('--map-candidat'), weight: 5, dashArray: '', opacity: 1 };
    }
    if (surlignes.has(id) && id !== selectionId) return { ...o.style, color: couleur('--color-text'), weight: 4, opacity: 1, fillOpacity: 0.55 };
    if (id === selectionId) return { ...o.style, ...styles.selection, dashArray: o.style.dashArray ?? '' };
    const visible = visibles === null || visibles.has(id) || surlignes.has(id);
    const enEvidence = evidence?.has(id) ?? false;
    const style = traitAdaptatif(paquet?.index.troncons.get(id)) ? affinerTrait(o.style) : o.style;
    const base = { ...style, ...(enEvidence ? styles.evidence : {}), opacity: visible ? 1 : styles.attenue };
    return o.style.fillColor ? { ...base, fillOpacity: visible ? 0.55 : 0.12 } : base;
  };
  const restyler = (id: string): void => {
    const o = index.get(id);
    if (o) {
      o.couche.setStyle(styleDe(id));
      // Canvas doit ignorer les traits masqués lors du test de clic.
      o.couche.options.interactive = !masqueNote(id);
    }
  };
  carte.on('zoomend', () => {
    const echelle = facteurTraits();
    if (echelle === echelleTraits) return;
    echelleTraits = echelle;
    for (const [id, troncon] of paquet?.index.troncons ?? []) {
      if (traitAdaptatif(troncon)) restyler(id);
    }
    for (const couche of contextes.values()) couche.resetStyle();
    candidatsLayer.eachLayer(couche => (couche as L.GeoJSON).resetStyle());
  });
  changementsScores.addEventListener('change',()=>{for(const id of index.keys())restyler(id);});
  /** Recolore les haies selon le mode ; en mode liaisons, les haies colorées passent au-dessus des grises. */
  const appliquerCouleurs = (): void => {
    if (!paquet) return;
    const dessus: L.Path[] = [];
    for (const t of paquet.troncons) {
      if (t.properties.nature !== 'haie') continue;
      const o = index.get(t.properties.id);
      if (!o) continue;
      o.style = { ...styles.troncon(t), ...styleCouleurHaie(t) };
      restyler(t.properties.id);
      if (mode === 'liaisons' && modeActif() && classeLiaisons(liaisons?.valeurs.get(t.properties.id), liaisons?.classes ?? classesLiaisons([])) !== 0) dessus.push(o.couche);
    }
    for (const c of dessus) c.bringToFront();
  };
  const majLegendes = (): void => {
    legendeScores.remove(); legendeLiaisons.remove();
    if (!modeActif()) return;
    if (mode === 'liaisons') { if (liaisons) legendeLiaisons.addTo(carte); }
    else if (scores) legendeScores.addTo(carte);
  };

  const port: CarteInteractive = {
    afficher(p, conserverVue = false) {
      contexteFourni=null;
      for(const groupe of contextes.values()) {groupe.remove();groupe.clearLayers();}contextes.clear();
      grille.clearLayers();grille.remove();legendeGrille?.remove();legendeGrille=null;
      candidatsLayer.clearLayers();candidatsLayer.remove();legendeCandidats?.remove();legendeCandidats=null;bornesCandidats.clear();
      evidence = null;legendeEvidence?.remove();legendeEvidence=null;
      restaurationLayer.clearLayers();restaurationLayer.remove();legendeRestauration?.remove();legendeRestauration=null;
      scenarioIds = null;scenarioVue = 'avant';
      paquet = p;
      lireScores();
      for (const groupe of Object.values(traces)) groupe.clearLayers().addTo(carte);
      couches.boisements.clearLayers();
      index.clear();
      couches.communes.clearLayers();
      couches.communes.remove();
      couches.boisements.addTo(carte);
      if (p.extensions.communes.etat === 'disponible') couches.communes.addLayer(L.geoJSON(p.extensions.communes.donnees as unknown as GeoJSON.FeatureCollection, { interactive:false, style:{color:couleur('--map-chemin'), weight:2, dashArray:'8 5', fill:false} }));
      selectionId = null;
      visibles = null;
      // Une couche GeoJSON par type (et non par objet) : 15 520 tronçons restent légers à créer.
      const indexer = (style: (f: GeoJSON.Feature) => L.PathOptions) => (f: GeoJSON.Feature, l: L.Layer): void => {
        const id = String((f.properties as { id: string }).id);
        index.set(id, { couche: l as L.Path, style: style(f) });
        l.on('click', () => {
          if (masqueNote(id)) return;
          options.surClicObjet(id);
        });
      };
      const styleBois = (): L.PathOptions => styles.boisement;
      const styleTroncon = (f?: GeoJSON.Feature): L.PathOptions => {
        const t = f as unknown as Troncon;
        return {...styles.troncon(t), ...styleCouleurHaie(t)};
      };
      calculerLiaisons(p);
      majSelecteur();
      majLegendes();
      couches.boisements.addLayer(
        L.geoJSON({ type: 'FeatureCollection', features: p.boisements } as unknown as GeoJSON.FeatureCollection, { style: styleBois, onEachFeature: indexer(styleBois) }),
      );
      const parCouche: Record<keyof typeof traces, Troncon[]> = { troncons: [], croissillons: [], autres: [] };
      for (const troncon of p.troncons) {
        const nature = troncon.properties.nature;
        parCouche[nature === 'haie' ? 'troncons' : nature === 'CR' ? 'croissillons' : 'autres'].push(troncon);
      }
      for (const couche of ['troncons', 'croissillons', 'autres'] as const) {
        traces[couche].addLayer(L.geoJSON(
          { type: 'FeatureCollection', features: parCouche[couche] } as unknown as GeoJSON.FeatureCollection,
          {
            style: f => traitAdaptatif(f as unknown as Troncon) ? affinerTrait(styleTroncon(f)) : styleTroncon(f),
            onEachFeature: indexer(styleTroncon),
          },
        ));
      }
      const emprise = selectEmprise(p, [...p.index.troncons.keys(), ...p.index.boisements.keys()]);
      cadrage = emprise ? versLeaflet(emprise) : null;
      // Premier cadrage sans animation : aucune fenêtre où un choix rapide serait ignoré.
      if (!conserverVue && cadrage) { cadrageEnAttente = null; carte.fitBounds(cadrage, { padding: [24, 24], animate: false }); }
    },
    definirModeCouleur(choix) {
      mode = choix;
      majSelecteur();
      appliquerCouleurs();
      majLegendes();
      options.surChangementMode?.(mode);
    },
    afficherMailles(mailles,avant) {
      grille.clearLayers();grille.remove();legendeGrille?.remove();legendeGrille=null;if(!mailles)return;
      legendeGrille=new L.Control({position:'bottomleft'});
      legendeGrille.onAdd=()=>{const d=L.DomUtil.create('div','legende-mailles');d.textContent=`Linéaire cartographié ${avant} → 2016 · Longueur de haies dessinée en 2016 : plus en vert, moins en brun, identique en gris. Pointillés : partie du carré comparée.`;return d;};
      legendeGrille.addTo(carte);
      grille.addLayer(L.geoJSON(mailles as unknown as GeoJSON.FeatureCollection,{
        style:f=>{const p=f!.properties as {longueurs_m:Record<string,number>;couverture:string};const delta=p.longueurs_m['2016']!-p.longueurs_m[avant]!;return {color:'#5f6f68',weight:1,dashArray:p.couverture==='partielle'?'4 3':'',fillColor:delta<0?'#b38a79':delta>0?'#8faea0':'#eceee9',fillOpacity:0.45};},
        onEachFeature:(f,l)=>l.on('click',()=>options.surClicMaille?.(String(f.properties['id'])))
      })).addTo(carte);
    },
    selectionnerMaille(id) {
      grille.eachLayer(groupe => {
        if (!(groupe instanceof L.GeoJSON)) return;
        groupe.setStyle(feature => {
          const choisie = id !== null && feature?.properties.id === id;
          return {
            color: choisie ? '#20362e' : '#5f6f68',
            weight: choisie ? 4 : 1,
            fillOpacity: id === null || choisie ? 0.45 : 0.16,
          };
        });
      });
    },
    afficherCandidats(cands, texte) {
      candidatsLayer.clearLayers();candidatsLayer.remove();legendeCandidats?.remove();legendeCandidats=null;bornesCandidats.clear();
      if(!cands) return;
      const couleurs: Record<string,string> = { candidat: couleur('--map-candidat'), indetermine: couleur('--map-chemin'), exclu: couleur('--map-bois') };
      for(const c of cands){
        const style: L.PathOptions = {color:couleurs[c.statut]??couleurs['candidat'],weight:c.statut==='candidat'?4:2.5,dashArray:'6 4',lineCap:'butt'};
        const couche=L.geoJSON({type:'Feature',properties:{},geometry:c.geometry} as unknown as GeoJSON.Feature,{
          style: () => affinerTrait(style)});
        candidatsLayer.addLayer(couche);
        const b=couche.getBounds(); if(b.isValid()) bornesCandidats.set(c.id,b);
      }
      candidatsLayer.addTo(carte);
      if(texte){
        legendeCandidats=new L.Control({position:'topleft'});
        legendeCandidats.onAdd=()=>{const d=L.DomUtil.create('div','legende-mailles legende-candidats');d.textContent=texte;return d;};
        legendeCandidats.addTo(carte);
      }
    },
    afficherRestauration(geometry, vue, cadrer = false) {
      restaurationLayer.clearLayers();restaurationLayer.remove();legendeRestauration?.remove();legendeRestauration=null;
      if (!geometry) return;
      const couche = L.geoJSON({type:'Feature',properties:{},geometry} as unknown as GeoJSON.Feature,
        {interactive:false,style:{color:couleur('--map-candidat'),weight:5,opacity:1,dashArray:''}});
      if (vue === 'apres') {
        restaurationLayer.addLayer(couche).addTo(carte);
        legendeRestauration=new L.Control({position:'topleft'});
        legendeRestauration.onAdd=()=>{const d=L.DomUtil.create('div','legende-mailles legende-restauration');d.textContent='Avec la liaison historique : trait plein ajouté au réseau 2016. Scénario calculé, pas un état observé.';return d;};
        legendeRestauration.addTo(carte);
      }
      if (cadrer && couche.getBounds().isValid()) ajuster(couche.getBounds(), {padding:[48,48],maxZoom:16});
    },
    afficherScenario(ids, vue) {
      const avant = scenarioIds;
      scenarioIds = ids ? new Set(ids) : null;
      scenarioVue = vue;
      for (const id of new Set([...(avant ?? []), ...(scenarioIds ?? [])])) {
        restyler(id);
        if (vue === 'apres' && scenarioIds?.has(id)) index.get(id)?.couche.bringToFront();
      }
    },
    montrerCandidat(id) {
      let b=bornesCandidats.get(id);
      if (!b && paquet?.extensions.candidats.etat === 'disponible') {
        const c = paquet.extensions.candidats.donnees.candidats.find(x => x.id === id);
        if (c) { const couche = L.geoJSON({type:'Feature',properties:{},geometry:c.geometry} as unknown as GeoJSON.Feature, {style:{color:couleur('--map-candidat'),weight:4,dashArray:'6 4'}});
          candidatsLayer.clearLayers();candidatsLayer.addLayer(couche).addTo(carte);b=couche.getBounds(); }
      }
      if(b) ajuster(b,{padding:[48,48],maxZoom:Math.max(carte.getZoom(),16)});
    },
    mettreEnEvidence(ids, texte) {
      const avant = evidence;
      evidence = ids;
      legendeEvidence?.remove();legendeEvidence=null;
      if (ids && texte) {
        legendeEvidence = new L.Control({ position: 'topleft' });
        legendeEvidence.onAdd = () => { const d = L.DomUtil.create('div', 'legende-mailles legende-priorites'); d.textContent = texte; return d; };
        legendeEvidence.addTo(carte);
      }
      for (const id of new Set([...(avant ?? []), ...(ids ?? [])])) {
        restyler(id);
        if (ids?.has(id) && id !== selectionId) index.get(id)?.couche.bringToFront();
      }
      if (selectionId) index.get(selectionId)?.couche.bringToFront();
    },
    cadrer(emprise) {
      ajuster(versLeaflet(emprise), { padding: [24, 24] });
    },
    cadrerInitial() {
      if (cadrage) ajuster(cadrage, { padding: [24, 24] });
    },
    selectionner(id) {
      const avant = selectionId;
      selectionId = id !== null && index.has(id) ? id : null;
      if (avant) restyler(avant);
      if (selectionId) {
        restyler(selectionId);
        index.get(selectionId)?.couche.bringToFront();
      }
    },
    montrer(id) {
      const e = paquet ? selectEmprise(paquet, [id]) : null;
      if (!e) return;
      const b = versLeaflet(e);
      // Hors de la vue, ou trop petit pour être vu (zoom < 14 sur un pilote de 15 000 objets) : on s’en approche.
      if (!carte.getBounds().contains(b) || carte.getZoom() < ZOOM_LISIBLE) ajuster(b, { padding: [48, 48], maxZoom: Math.max(carte.getZoom(), 16) });
    },
    surligner(ids) {
      const anciens = surlignes;
      surlignes = new Set(ids);
      for (const id of new Set([...anciens, ...surlignes])) restyler(id);
    },
    filtrer(ids) {
      visibles = ids;
      for (const id of index.keys()) restyler(id);
    },
    fournirContexte(c) {contexteFourni=c;},
    activerCouche(couche, active) {
      if(couche==='routes'||couche==='hydrographie') {
        const donnees=contexteFourni?.couches.find(c=>c.id===couche);
        if(!donnees)return;
        let groupe=contextes.get(couche);
        if(active&&!groupe) {
          const color = couleur(couche === 'routes' ? '--map-chemin' : '--color-water');
          groupe = L.geoJSON({type:'FeatureCollection',features:donnees.features} as unknown as GeoJSON.FeatureCollection, {
            interactive: false,
            style: () => affinerTrait({className:'contexte-'+couche, color, weight:couche==='routes'?1.5:2, opacity:0.7}),
          });
          contextes.set(couche, groupe);
        }
        if (active) groupe?.addTo(carte).bringToBack();
        else groupe?.remove();
        return;
      }
      if (couche === 'fond') {
        if (active && !fond) {
          signalerFond('chargement');
          let erreurs = 0;
          fond = L.tileLayer(fondDef.url, { attribution: fondDef.attribution, maxZoom: 19, crossOrigin: true });
          fond.on('tileerror', () => {
            erreurs++;
            if (erreurs === 1) signalerFond('indisponible');
          });
          fond.on('load', () => {
            if (erreurs === 0) signalerFond('affiche');
          });
          fond.addTo(carte);
          fond.bringToBack();
        } else if (!active && fond) {
          fond.remove();
          fond = null;
          signalerFond('inactif');
        }
        return;
      }
      const groupe = couche === 'troncons' || couche === 'croissillons' ? traces[couche] : couche === 'boisements' ? couches.boisements : couche === 'communes' ? couches.communes : null;
      if (!groupe) return;
      if (active) groupe.addTo(carte);
      else groupe.remove();
    },
    redimensionner() {
      carte.invalidateSize({ pan: false });
    },
    liberer() {
      carteLiberee = true;
      reessaisScores.removeEventListener('retry', lireScores);
      carte.remove();
      index.clear();
    },
  };
  return port;
}
