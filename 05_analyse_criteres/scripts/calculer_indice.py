"""Indice expérimental reproductible ; sources locales en lecture seule."""
from pathlib import Path
import argparse, json, math, hashlib, gzip
import geopandas as gpd
from shapely import STRtree, intersection, union_all

def index_unique(elements, cle, source):
    resultat = {}
    for element in elements:
        identifiant = cle(element)
        if not isinstance(identifiant, str) or not identifiant or identifiant in resultat:
            raise ValueError(f'{source} : identifiant absent, invalide ou dupliqué : {identifiant!r}')
        resultat[identifiant] = element
    return resultat


def finaliser_scores(valeurs):
    for v in valeurs:
        propre, voisin = v['score_propre'], v['score_voisinage']
        manquant = v['nombre_voisins_renseignes'] != v['nombre_voisins']
        if propre is None:
            v['score_combine'] = None
            v['raison_absence'] = v.get('raison_absence') or 'Score individuel non calculé'
        elif manquant:
            v['score_combine'] = None
            v['raison_absence'] = 'Score individuel manquant pour au moins une haie voisine'
        else:
            v['score_combine'] = propre if voisin is None else .8*propre+.2*voisin
        v['effet_voisinage'] = v['score_combine']-propre if v['score_combine'] is not None else None
    bruts = [v['score_combine'] for v in valeurs if v['score_combine'] is not None]
    minimum, maximum = (min(bruts), max(bruts)) if bruts else (None, None)
    diagnostic = 'Aucun score combiné calculable' if not bruts else 'Référence constante' if maximum == minimum else None
    for v in valeurs:
        combine = v['score_combine']
        v['score'] = (combine-minimum)/(maximum-minimum) if combine is not None and diagnostic is None else None
        if combine is not None and diagnostic:
            v['raison_absence'] = diagnostic
    return minimum, maximum, diagnostic


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--socle', type=Path, required=True)
    ap.add_argument('--application', type=Path, required=True)
    ap.add_argument('--rayon', type=float, default=100)
    ap.add_argument('--sortie', type=Path, help='Fichier de sortie distinct du produit livré')
    args = ap.parse_args()
    if not math.isfinite(args.rayon) or args.rayon <= 0:
        raise ValueError('Rayon strictement positif requis')
    data = args.application / 'data'
    priorites_path = data / 'priorites.json'
    troncons_path = data / 'troncons.geojson'
    prio = json.loads(priorites_path.read_text())
    reference = prio['reference_paires']
    if type(reference) is not int or reference <= 0:
        raise ValueError('Priorités : référence de paires invalide')
    lookup = index_unique(prio['valeurs'], lambda v: v['source_uid'], 'Priorités')
    if any(type(v['paires_perdues']) is not int or not 0 <= v['paires_perdues'] <= reference for v in lookup.values()):
        raise ValueError('Priorités : nombre de paires perdues invalide')
    troncons = index_unique(json.loads(troncons_path.read_text())['features'],
                            lambda f: f['properties']['id'], 'Tronçons')
    paths = [priorites_path, troncons_path]
    def lire(n):
        p = args.socle / (n + '.gpkg'); paths.append(p)
        g = gpd.read_file(p, engine='pyogrio')
        if g.crs is None or g.crs.to_epsg() != 2154 or g.geometry.isna().any() or g.geometry.is_empty.any() or (~g.geometry.is_valid).any():
            raise ValueError(f'Géométries ou projection invalides : {n}')
        return g
    h = lire('H11_haies_2016'); h = h[h.Nature == 'haie']
    keys = []
    for uid, source in zip(h.source_uid, h.source_file):
        espace, _, numero = uid.partition(':')
        if espace != 'H11_haies_2016' or not numero.isascii() or not numero.isdecimal():
            raise ValueError(f'H11 : identifiant source inattendu : {uid!r}')
        keys.append(f'{Path(source).stem}:{numero}')
    index_unique(keys, lambda x: x, 'H11')
    if set(keys) != set(lookup) or set(keys) != {k for k, f in troncons.items() if f['properties']['nature'] == 'haie'}:
        raise ValueError('Jointure H11 / priorités / tronçons : les identifiants complets des haies diffèrent')
    mos = lire('MOS61'); mt = STRtree(mos.geometry.values)
    classes = sorted(mos.typocc_n3.dropna().unique())
    eau = lire('IGN_troncon_hydrographique'); et = STRtree(eau.geometry.values)
    if eau.empty:
        raise ValueError('Hydrographie : couche vide')
    routes = lire('IGN_troncon_de_route'); rt = STRtree(routes.geometry.values)
    humide = lire('humides_emprise'); ht = STRtree(humide.geometry.values)
    valeurs = []
    for key, geom in zip(keys, h.geometry):
        v = lookup[key]; b = geom.buffer(args.rayon)
        idx = mt.query(b, predicate='intersects'); m = mos.iloc[idx]
        pieces = intersection(m.geometry.values, b)
        couverture = min(1., union_all(pieces).area / b.area)
        a = [union_all(pieces[(m.typocc_n3 == c).values]).area for c in classes]
        total = sum(a)
        diversite = -sum((x/total)*math.log(x/total) for x in a if x > 0)/math.log(len(classes)) if total and len(classes) > 1 else None
        prairie = union_all(pieces[m.libocc_n5.isin(['Prairies naturelles','Pelouses naturelles']).values]).area / b.area
        # Une marge purement numérique ; un voisinage incomplet interdit le score.
        complet = couverture >= 1 - 1e-6
        c = math.log1p(v['paires_perdues']) / math.log1p(prio['reference_paires'])
        scores = {'connexion': c, 'prairies': min(1., prairie) if complet else None,
                  'diversite': diversite if complet else None}
        poids = {'connexion': .5, 'prairies': .25, 'diversite': .25}
        contributions = {k: poids[k]*s if s is not None else None for k,s in scores.items()}
        bas = sum(x for x in contributions.values() if x is not None)
        couvert = sum(poids[k] for k,s in scores.items() if s is not None)
        wi = ht.query(b, predicate='intersects')
        valeurs.append({'id': v['source_uid'], 'scores': scores, 'contributions': contributions,
            'score': bas if couvert == 1 else None, 'couverture': couvert,
            'bornes': [bas, min(1., bas+1-couvert)], 'couverture_mos': couverture,
            'raison_absence': ('Diversité des milieux non calculable' if diversite is None else None) if complet else 'Voisinage partiellement couvert par le MOS',
            'contexte': {'distance_eau_m': float(geom.distance(eau.geometry.iloc[et.nearest(geom)])),
                'contacts_routes_xy': len(rt.query(geom, predicate='intersects')),
                'part_inventaire_humide': min(1., union_all(intersection(humide.geometry.iloc[wi].values,b)).area/b.area)}})
    # Voisins au contact exact, une étape du réseau de haies. Pas de diffusion récursive.
    arbre = STRtree(h.geometry.values)
    for v in valeurs:
        v['score_propre'] = v['score']
        v['composante_id'] = troncons[v['id']]['properties']['composante_id']
    for i, v in enumerate(valeurs):
        voisins = [int(j) for j in arbre.query(h.geometry.iloc[i], predicate='intersects') if j != i and v['composante_id'] is not None and valeurs[int(j)]['composante_id'] == v['composante_id']]
        connus = [j for j in voisins if valeurs[j]['score'] is not None]
        poids_voisins = [1 / max((h.geometry.iloc[i].length + h.geometry.iloc[j].length)/2, 1e-9) for j in connus]
        v['score_propre'] = v['score']
        v['nombre_voisins'] = len(voisins)
        v['voisins_ids'] = [valeurs[j]['id'] for j in voisins]
        v['nombre_voisins_renseignes'] = len(connus)
        v['score_voisinage'] = sum(w*valeurs[j]['score_propre'] for j,w in zip(connus,poids_voisins))/sum(poids_voisins) if connus else None
    minimum, maximum, diagnostic = finaliser_scores(valeurs)
    sortie = {'version': 'contexte-experimental-3', 'millesime': 2016, 'rayon_m': args.rayon,
        'composantes_sha256': hashlib.sha256(troncons_path.read_bytes()).hexdigest(),
        'reseau': {'poids_propre': .8, 'poids_voisinage': .2, 'voisins': 'haies en contact géométrique exact, un saut, hors traversée des bois', 'distance': 'inverse de la demi-somme des longueurs, approximation entre milieux des haies', 'isolee': 'score propre conservé'},
        'normalisation': {'methode':'min-max sur le jeu 2016 complet, fixe après calcul', 'minimum': minimum, 'maximum': maximum, 'diagnostic': diagnostic},
        'poids': poids, 'formules': {'connexion':'ln(1+paires_perdues)/ln(1+reference_paires)',
        'prairies':'surface prairie ou pelouse naturelle / surface voisinage',
        'diversite':'entropie des classes MOS niveau 3 / ln(nombre de classes)'},
        'limite': 'Préférences exploratoires, sans validation écologique. Eau et routes descriptives. Espèces et habitats détaillés non notés.',
        'sources': {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}, 'valeurs': valeurs}
    if any(s is not None and not 0 <= s <= 1+1e-9 for v in valeurs for s in v['scores'].values()):
        raise ValueError('Sous-score hors intervalle')
    out = args.sortie or data / 'indices-contexte.json.gz'
    out.write_bytes(gzip.compress(json.dumps(sortie,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode(),mtime=0))
    if diagnostic:
        print(diagnostic)
    print(f'{len(valeurs)} haies ; {sum(v["score"] is not None for v in valeurs)} scores complets ; {out.stat().st_size} octets gzip')

if __name__ == '__main__':
    main()
