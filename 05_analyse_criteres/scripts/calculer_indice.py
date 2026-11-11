"""Indice expérimental reproductible ; sources locales en lecture seule."""
from pathlib import Path
import argparse, json, math, hashlib, gzip
import geopandas as gpd
from shapely import STRtree, intersection, union_all

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--socle', type=Path, required=True)
    ap.add_argument('--application', type=Path, required=True)
    ap.add_argument('--rayon', type=float, default=100)
    args = ap.parse_args()
    if args.rayon <= 0:
        raise ValueError('Rayon strictement positif requis')
    data = args.application / 'data'
    prio = json.loads((data / 'priorites.json').read_text())
    lookup = {v['source_uid'].rsplit(':', 1)[-1]: v for v in prio['valeurs']}
    paths = []
    def lire(n):
        p = args.socle / (n + '.gpkg'); paths.append(p)
        g = gpd.read_file(p, engine='pyogrio')
        if g.crs.to_epsg() != 2154 or g.geometry.isna().any() or (~g.geometry.is_valid).any():
            raise ValueError(f'Géométries ou projection invalides : {n}')
        return g
    h = lire('H11_haies_2016'); h = h[h.Nature == 'haie']
    keys = [str(x).rsplit(':', 1)[-1] for x in h.source_uid]
    assert len(set(keys)) == len(h) == len(lookup) and set(keys) == set(lookup)
    mos = lire('MOS61'); mt = STRtree(mos.geometry.values)
    classes = sorted(mos.typocc_n3.unique())
    eau = lire('IGN_troncon_hydrographique'); et = STRtree(eau.geometry.values)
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
        diversite = -sum((x/total)*math.log(x/total) for x in a if x > 0)/math.log(len(classes)) if total else None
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
            'raison_absence': None if complet else 'Voisinage partiellement couvert par le MOS',
            'contexte': {'distance_eau_m': float(geom.distance(eau.geometry.iloc[et.nearest(geom)])),
                'contacts_routes_xy': len(rt.query(geom, predicate='intersects')),
                'part_inventaire_humide': min(1., union_all(intersection(humide.geometry.iloc[wi].values,b)).area/b.area)}})
    # Voisins au contact exact, une étape du réseau de haies. Pas de diffusion récursive.
    arbre = STRtree(h.geometry.values)
    troncons_path = data / 'troncons.geojson'
    composantes = {f['properties']['id']: f['properties']['composante_id'] for f in json.loads(troncons_path.read_text())['features']}
    for v in valeurs:
        v['score_propre'] = v['score']
        v['composante_id'] = composantes.get(v['id'])
    for i, v in enumerate(valeurs):
        voisins = [int(j) for j in arbre.query(h.geometry.iloc[i], predicate='intersects') if j != i and v['composante_id'] is not None and valeurs[int(j)]['composante_id'] == v['composante_id']]
        connus = [j for j in voisins if valeurs[j]['score'] is not None]
        poids_voisins = [1 / max((h.geometry.iloc[i].length + h.geometry.iloc[j].length)/2, 1e-9) for j in connus]
        v['score_propre'] = v['score']
        v['nombre_voisins'] = len(voisins)
        v['voisins_ids'] = [valeurs[j]['id'] for j in voisins]
        v['nombre_voisins_renseignes'] = len(connus)
        v['score_voisinage'] = sum(w*valeurs[j]['score_propre'] if 'score_propre' in valeurs[j] else w*valeurs[j]['score'] for j,w in zip(connus,poids_voisins))/sum(poids_voisins) if connus else None
    for v in valeurs:
        propre, voisin = v['score_propre'], v['score_voisinage']
        # Une haie isolée conserve son score propre ; des voisins manquants ne valent pas zéro.
        v['score_combine'] = None if propre is None or v['nombre_voisins_renseignes'] != v['nombre_voisins'] else propre if voisin is None else .8*propre+.2*voisin
        v['effet_voisinage'] = v['score_combine']-propre if v['score_combine'] is not None else None
    bruts = [v['score_combine'] for v in valeurs if v['score_combine'] is not None]
    minimum, maximum = min(bruts), max(bruts)
    for v in valeurs:
        v['score'] = (v['score_combine']-minimum)/(maximum-minimum) if v['score_combine'] is not None and maximum > minimum else None
    sortie = {'version': 'contexte-experimental-3', 'millesime': 2016, 'rayon_m': args.rayon,
        'composantes_sha256': hashlib.sha256(troncons_path.read_bytes()).hexdigest(),
        'reseau': {'poids_propre': .8, 'poids_voisinage': .2, 'voisins': 'haies en contact géométrique exact, un saut, hors traversée des bois', 'distance': 'inverse de la demi-somme des longueurs, approximation entre milieux des haies', 'isolee': 'score propre conservé'},
        'normalisation': {'methode':'min-max sur le jeu 2016 complet, fixe après calcul', 'minimum': minimum, 'maximum': maximum},
        'poids': poids, 'formules': {'connexion':'ln(1+paires_perdues)/ln(1+reference_paires)',
        'prairies':'surface prairie ou pelouse naturelle / surface voisinage',
        'diversite':'entropie des classes MOS niveau 3 / ln(nombre de classes)'},
        'limite': 'Préférences exploratoires, sans validation écologique. Eau et routes descriptives. Espèces et habitats détaillés non notés.',
        'sources': {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}, 'valeurs': valeurs}
    assert all(all(s is None or 0 <= s <= 1+1e-9 for s in v['scores'].values()) for v in valeurs)
    out = data / 'indices-contexte.json.gz'
    out.write_bytes(gzip.compress(json.dumps(sortie,ensure_ascii=False,separators=(',',':')).encode(),mtime=0))
    print(f'{len(valeurs)} haies ; {sum(v["score"] is not None for v in valeurs)} scores complets ; {out.stat().st_size} octets gzip')

if __name__ == '__main__':
    main()
