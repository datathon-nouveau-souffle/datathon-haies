/**
 * Adaptateur Leaflet 1.9.4 → CarteInteractive (MapPort). SEUL fichier du projet qui importe Leaflet.
 * - Rendu Canvas avec tolérance de clic (haie proche du bord ou fine cliquable).
 * - Aucun fond distant par défaut : la carte fonctionne hors ligne et sans requête externe.
 *   Le fond IGN est facultatif ; son échec n’empêche jamais l’affichage des couches.
 * - Aucun texte issu des données n’est injecté dans le HTML de Leaflet (attribution statique).
 */
import { couleurRampe, normaliserLog } from './rampe';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { PaquetDonnees } from '../core/contracts/modele';
import type { CarteInteractive, Emprise, EtatFond } from '../core/contracts/ports';
import type { Troncon } from '../core/contracts/v0_2';
import { selectEmprise } from '../core/state/selecteurs';

/** Plan IGN v2 (Géoplateforme, Licence Ouverte 2.0), activé seulement à la demande. */
export const FOND_IGN = {
  url: 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image/png&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',
  attribution: '© IGN, Plan IGN v2 (Licence Ouverte 2.0)',
} as const;

export interface OptionsCarte {
  /** Clic sur un objet : son identifiant. */
  readonly surClicMaille?: (id:string) => void;
  readonly surClicObjet: (id: string) => void;
  readonly surEtatFond?: (etat: EtatFond) => void;
  readonly fond?: { readonly url: string; readonly attribution: string };
}

export { couleurRampe, normaliserLog };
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
  // Écran C : volet de l’ancien millésime, rendu dans son propre canevas et découpé (clip) à gauche du partage.
  const voletGauche = carte.createPane('comparaison');
  voletGauche.style.zIndex = '450';
  voletGauche.style.pointerEvents = 'none';
  const rendGauche = L.canvas({ pane: 'comparaison' });
  const coucheGauche = L.layerGroup();
  let partage: number | null = null;
  const decouper = (): void => {
    const overlay = carte.getPane('overlayPane')!;
    if (partage === null) { voletGauche.style.clip = ''; overlay.style.clip = ''; return; }
    const taille = carte.getSize();
    const no = carte.containerPointToLayerPoint([0, 0]);
    const se = carte.containerPointToLayerPoint(taille);
    const x = carte.containerPointToLayerPoint([taille.x * partage, 0]).x;
    voletGauche.style.clip = `rect(${no.y}px, ${x}px, ${se.y}px, ${no.x}px)`;
    overlay.style.clip = `rect(${no.y}px, ${se.x}px, ${se.y}px, ${x}px)`;
  };
  carte.on('move zoom zoomend moveend resize viewreset', decouper);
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
  const couches = { troncons: L.layerGroup().addTo(carte), boisements: L.layerGroup().addTo(carte), communes: L.layerGroup() };
  let contexteFourni: import('../core/contracts/contexte').FichierContexte | null = null;
  const contextes=new Map<string,L.LayerGroup>();
  const grille=L.layerGroup();
  let legendeGrille: L.Control|null=null;
  const restaurationLayer=L.layerGroup();
  let legendeRestauration:L.Control|null=null;
  const candidatsLayer=L.layerGroup();
  let legendeCandidats: L.Control|null=null;
  const bornesCandidats=new Map<string,L.LatLngBounds>();
  const index = new Map<string, { couche: L.Path; style: L.PathOptions }>();
  let selectionId: string | null = null;
  let visibles: ReadonlySet<string> | null = null;
  let surlignes = new Set<string>();
  let evidence: ReadonlySet<string> | null = null;
  let coloration: { readonly valeurs: ReadonlyMap<string, number | null>; readonly max: number; readonly epaisseur: boolean } | null = null;
  const paliers = (): string[] => [1, 2, 3, 4, 5].map(k => couleur(`--map-rampe-${k}`));
  let scenarioIds: ReadonlySet<string> | null = null;
  let scenarioVue: 'avant' | 'apres' = 'avant';
  let legendeEvidence: L.Control | null = null;
  let cadrage: L.LatLngBounds | null = null;
  let paquet: PaquetDonnees | null = null;

  const fondDef = options.fond ?? FOND_IGN;
  let fond: L.TileLayer | null = null;
  const signalerFond = (e: EtatFond): void => options.surEtatFond?.(e);

  const styleDe = (id: string): L.PathOptions => {
    const o = index.get(id);
    if (!o) return {};
    if (scenarioIds?.has(id) && id !== selectionId) {
      // Référence : la liaison ajoutée n'existe pas, elle n'est pas dessinée. Résultat : trait plein.
      if (scenarioVue === 'avant') return { ...o.style, opacity: 0, fillOpacity: 0 };
      return { ...o.style, color: couleur('--map-candidat'), weight: 5, dashArray: '', opacity: 1 };
    }
    if (surlignes.has(id) && id !== selectionId) return { ...o.style, color: couleur('--color-text'), weight: 4, opacity: 1, fillOpacity: 0.55 };
    if (id === selectionId) return { ...o.style, ...styles.selection, dashArray: o.style.dashArray ?? '' };
    const visible = visibles === null || visibles.has(id) || surlignes.has(id);
    const enEvidence = evidence?.has(id) ?? false;
    let colore: L.PathOptions = {};
    if (coloration && !o.style.fillColor) {
      const v = coloration.valeurs.get(id) ?? null;
      if (v === null) colore = { color: couleur('--map-non-calcule'), weight: 1.5, dashArray: '2 4' };
      else if (v === 0) colore = { color: couleur('--map-haie'), weight: 1.2, dashArray: '' };
      else { const t = normaliserLog(v, coloration.max); colore = { color: couleurRampe(t, paliers()), weight: coloration.epaisseur ? 1.5 + 4.5 * t : 3, dashArray: '' }; }
    }
    const base = { ...o.style, ...(enEvidence ? styles.evidence : {}), ...colore, opacity: visible ? 1 : styles.attenue };
    return o.style.fillColor ? { ...base, fillOpacity: visible ? 0.55 : 0.12 } : base;
  };
  const restyler = (id: string): void => {
    const o = index.get(id);
    if (o) o.couche.setStyle(styleDe(id));
  };

  const port: CarteInteractive = {
    afficher(p, conserverVue = false) {
      contexteFourni=null;
      for(const groupe of contextes.values()) {groupe.remove();groupe.clearLayers();}contextes.clear();
      grille.clearLayers();grille.remove();legendeGrille?.remove();legendeGrille=null;
      candidatsLayer.clearLayers();candidatsLayer.remove();legendeCandidats?.remove();legendeCandidats=null;bornesCandidats.clear();
      evidence = null;legendeEvidence?.remove();legendeEvidence=null;
      coloration = null;
      restaurationLayer.clearLayers();restaurationLayer.remove();legendeRestauration?.remove();legendeRestauration=null;
      scenarioIds = null;scenarioVue = 'avant';
      paquet = p;
      couches.troncons.clearLayers();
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
        l.on('click', () => options.surClicObjet(id));
      };
      const styleBois = (): L.PathOptions => styles.boisement;
      const styleTroncon = (f?: GeoJSON.Feature): L.PathOptions => styles.troncon(f as unknown as Troncon);
      couches.boisements.addLayer(
        L.geoJSON({ type: 'FeatureCollection', features: p.boisements } as unknown as GeoJSON.FeatureCollection, { style: styleBois, onEachFeature: indexer(styleBois) }),
      );
      couches.troncons.addLayer(
        L.geoJSON({ type: 'FeatureCollection', features: p.troncons } as unknown as GeoJSON.FeatureCollection, { style: styleTroncon, onEachFeature: indexer(styleTroncon) }),
      );
      const emprise = selectEmprise(p, [...p.index.troncons.keys(), ...p.index.boisements.keys()]);
      cadrage = emprise ? versLeaflet(emprise) : null;
      // Premier cadrage sans animation : aucune fenêtre où un choix rapide serait ignoré.
      if (!conserverVue && cadrage) { cadrageEnAttente = null; carte.fitBounds(cadrage, { padding: [24, 24], animate: false }); }
    },
    afficherMailles(mailles,avant) {
      grille.clearLayers();grille.remove();legendeGrille?.remove();legendeGrille=null;if(!mailles)return;
      legendeGrille=new L.Control({position:'bottomleft'});
      legendeGrille.onAdd=()=>{const d=L.DomUtil.create('div','legende-mailles');d.textContent=`Linéaire cartographié ${avant} → 2016 : brun inférieur, vert supérieur, gris égal. Bord discontinu : couverture partielle. Consultation descriptive.`;return d;};
      legendeGrille.addTo(carte);
      grille.addLayer(L.geoJSON(mailles as unknown as GeoJSON.FeatureCollection,{
        style:f=>{const p=f!.properties as {longueurs_m:Record<string,number>;couverture:string};const delta=p.longueurs_m['2016']!-p.longueurs_m[avant]!;return {color:'#5f6f68',weight:1,dashArray:p.couverture==='partielle'?'4 3':'',fillColor:delta<0?'#b38a79':delta>0?'#8faea0':'#eceee9',fillOpacity:0.45};},
        onEachFeature:(f,l)=>l.on('click',()=>options.surClicMaille?.(String(f.properties['id'])))
      })).addTo(carte);
    },
    afficherCandidats(cands, texte) {
      candidatsLayer.clearLayers();candidatsLayer.remove();legendeCandidats?.remove();legendeCandidats=null;bornesCandidats.clear();
      if(!cands) return;
      const couleurs: Record<string,string> = { candidat: couleur('--map-candidat'), indetermine: couleur('--map-chemin'), exclu: couleur('--map-bois') };
      for(const c of cands){
        const couche=L.geoJSON({type:'Feature',properties:{},geometry:c.geometry} as unknown as GeoJSON.Feature,{
          style:{color:couleurs[c.statut]??couleur('--map-candidat'),weight:c.statut==='candidat'?4:2.5,dashArray:'6 4',lineCap:'butt'}});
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
    colorerSelon(valeurs, max, epaisseur) {
      coloration = valeurs ? { valeurs, max, epaisseur } : null;
      for (const id of index.keys()) restyler(id);
      // Les valeurs fortes passent devant les faibles ; la haie ouverte reste au-dessus.
      if (valeurs) [...valeurs].filter(([, v]) => v !== null && v > 0).sort((a, b) => a[1]! - b[1]!).forEach(([id]) => index.get(id)?.couche.bringToFront());
      if (selectionId) index.get(selectionId)?.couche.bringToFront();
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
          const geo=L.geoJSON({type:'FeatureCollection',features:donnees.features} as unknown as GeoJSON.FeatureCollection,
            {interactive:false,style:{className:'contexte-'+couche,color:couleur(couche==='routes'?'--map-chemin':'--color-water'),weight:couche==='routes'?1.5:2,opacity:0.7}});
          groupe=L.layerGroup([geo]);contextes.set(couche,groupe);groupe.addTo(carte);geo.bringToBack();
        } else if(groupe) {if(active){groupe.addTo(carte);groupe.eachLayer(l=>(l as L.GeoJSON).bringToBack());}else groupe.remove();}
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
      const groupe = couche === 'troncons' ? couches.troncons : couche === 'boisements' ? couches.boisements : couche === 'communes' ? couches.communes : null;
      if (!groupe) return;
      if (active) groupe.addTo(carte);
      else groupe.remove();
    },
    redimensionner() {
      carte.invalidateSize({ pan: false });
    },
    capturer() {
      const taille = carte.getSize();
      if (!taille.x || !taille.y) return null;
      const dpr = window.devicePixelRatio || 1;
      const sortie = document.createElement('canvas');
      sortie.width = Math.round(taille.x * dpr); sortie.height = Math.round(taille.y * dpr);
      const ctx = sortie.getContext('2d');
      if (!ctx) return null;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sortie.width, sortie.height);
      const boite = conteneur.getBoundingClientRect();
      // Chaque canevas Leaflet est recopié à sa position affichée (transformations comprises), découpé au partage.
      const dessiner = (volet: HTMLElement, x0: number, x1: number): void => {
        for (const c of volet.querySelectorAll('canvas')) {
          const r = c.getBoundingClientRect();
          if (!r.width || !r.height) continue;
          ctx.save();
          ctx.beginPath(); ctx.rect(x0 * dpr, 0, (x1 - x0) * dpr, sortie.height); ctx.clip();
          ctx.drawImage(c, (r.left - boite.left) * dpr, (r.top - boite.top) * dpr, r.width * dpr, r.height * dpr);
          ctx.restore();
        }
      };
      const x = partage === null ? 0 : taille.x * partage;
      dessiner(carte.getPane('overlayPane')!, x, taille.x);
      if (partage !== null) dessiner(voletGauche, 0, x);
      return sortie;
    },
    comparer(gauche) {
      coucheGauche.clearLayers();
      if (!gauche) { coucheGauche.remove(); partage = null; decouper(); return; }
      const st = lireStyles();
      coucheGauche.addLayer(L.geoJSON({ type: 'FeatureCollection', features: gauche.boisements } as unknown as GeoJSON.FeatureCollection, { pane: 'comparaison', renderer: rendGauche, interactive: false, style: () => st.boisement } as L.GeoJSONOptions));
      coucheGauche.addLayer(L.geoJSON({ type: 'FeatureCollection', features: gauche.troncons } as unknown as GeoJSON.FeatureCollection, { pane: 'comparaison', renderer: rendGauche, interactive: false, style: f => st.troncon(f as unknown as Troncon) } as L.GeoJSONOptions));
      coucheGauche.addTo(carte);
      partage = partage ?? 0.5;
      decouper();
    },
    positionComparaison(position) {
      if (partage === null) return;
      partage = Math.min(1, Math.max(0, position));
      decouper();
    },
    liberer() {
      carte.remove();
      index.clear();
    },
  };
  return port;
}
