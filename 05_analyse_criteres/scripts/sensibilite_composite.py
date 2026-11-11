"""Compare les variantes du composite sur le même univers de haies, en lecture seule."""
import argparse
import gzip
import hashlib
import json
import math
from pathlib import Path
from statistics import median

import geopandas as gpd
import shapely

from calculer_indice import index_unique

CRITERES = ('connexion', 'prairies', 'diversite')
POIDS = (.5, .25, .25)


def lire(path):
    with gzip.open(path, 'rt') as flux:
        return json.load(flux)


def rangs(scores):
    ordre = sorted((k for k, v in scores.items() if v is not None), key=lambda k: (-scores[k], k))
    return {k: i for i, k in enumerate(ordre, 1)}


def normaliser(scores, bornes=None):
    connus = [v for v in scores.values() if v is not None]
    if not connus:
        return dict.fromkeys(scores), (None, None)
    bas, haut = bornes if bornes is not None else (min(connus), max(connus))
    return {k: (v - bas) / (haut - bas) if v is not None and haut > bas else None
            for k, v in scores.items()}, (bas, haut)


def classe(score):
    return None if score is None else max(0, min(5, math.floor(score * 6)))


def comparer(reference, variante, ordre_ref, ordre):
    communs = ordre_ref.keys() & ordre.keys()
    ecarts = [abs(ordre_ref[k] - ordre[k]) for k in communs]
    return {
        'scores_calcules': len(ordre),
        'top20_communs': sum(ordre_ref[k] <= 20 and ordre[k] <= 20 for k in communs),
        'top50_communs': sum(ordre_ref[k] <= 50 and ordre[k] <= 50 for k in communs),
        'ecart_rang_median': median(ecarts) if ecarts else None,
        'ecart_rang_p90': sorted(ecarts)[math.ceil(.9 * len(ecarts)) - 1] if ecarts else None,
        'classes_modifiees_sur_communs': sum(classe(reference[k]) != classe(variante[k]) for k in communs),
        'devenus_non_calcules': len(ordre_ref.keys() - ordre.keys()),
        'hors_echelle_fixe': sum(v is not None and not 0 <= v <= 1 for v in variante.values()),
    }


def calculer(lignes, distances, poids=POIDS, voisinage=.2, structure=None, adjacence=None):
    propres = {}
    for k, v in lignes.items():
        c, p, d = (v['scores'][nom] for nom in CRITERES)
        if structure is not None:
            c = structure[k]
        propres[k] = None if None in (c, p, d) else sum(w * x for w, x in zip(poids, (c, p, d)))
    scores = {}
    for k, v in lignes.items():
        propre = propres[k]
        voisins = v['voisins_ids'] if adjacence is None else adjacence[k]
        if propre is None or (voisinage and any(propres[n] is None for n in voisins)):
            scores[k] = None
        elif not voisinage or not voisins:
            scores[k] = propre
        else:
            w = [1 / distances[k, n] for n in voisins]
            moyenne = sum(poids_n * propres[n] for poids_n, n in zip(w, voisins)) / sum(w)
            scores[k] = (1 - voisinage) * propre + voisinage * moyenne
    return scores


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    for nom in ('reference', 'rayon50', 'rayon200', 'd03', 'geometries', 'site', 'sortie'):
        ap.add_argument('--' + nom, type=Path, required=True)
    a = ap.parse_args()
    fichiers = {k: getattr(a, k) for k in ('reference', 'rayon50', 'rayon200', 'd03', 'geometries', 'site')}
    if a.sortie.resolve() in {p.resolve() for p in fichiers.values()}:
        ap.error('La sortie doit être distincte des entrées.')
    livree, r50, r200 = (lire(fichiers[k]) for k in ('reference', 'rayon50', 'rayon200'))
    ref, l50, l200 = (index_unique(d['valeurs'], lambda v: v['id'], 'Indice') for d in (livree, r50, r200))
    if (livree['rayon_m'], r50['rayon_m'], r200['rayon_m']) != (100, 50, 200) or any(set(d) != set(ref) for d in (l50, l200)):
        raise ValueError('Rayons ou univers incompatibles')
    g = gpd.read_file(a.geometries, engine='pyogrio')
    if g.crs is None or g.crs.to_epsg() != 2154:
        raise ValueError('Géométries attendues en Lambert-93')
    h = g[g.Nature == 'haie']
    geometries = dict(zip((f'{Path(f).stem}:{u.partition(":")[2]}' for f, u in zip(h.source_file, h.source_uid)), h.geometry))
    if set(geometries) != set(ref) or len(geometries) != len(h):
        raise ValueError('Jointure géométrique incomplète')
    longueurs = {k: g.length for k, g in geometries.items()}
    paires = [(k, n) for k, v in ref.items() for n in v['voisins_ids']]
    distances = {(k, n): max((longueurs[k] + longueurs[n]) / 2, 1e-9) for k, n in paires}
    milieux = {k: g.interpolate(.5, normalized=True) for k, g in geometries.items()}
    distances_reelles = {(k, n): max(milieux[k].distance(milieux[n]), 1) for k, n in paires}
    couples = [(k, n) for k, n in paires if k < n]
    bandes = {k: g.buffer(100) for k, g in geometries.items()}
    gauche, droite = ([bandes[k] for k, n in couples], [bandes[n] for k, n in couples])
    recouvrement = shapely.area(shapely.intersection(gauche, droite)) / shapely.area(shapely.union(gauche, droite))

    reference = {k: v['score'] for k, v in ref.items()}
    ordre_ref = rangs(reference)
    bornes_ref = tuple(livree['normalisation'][k] for k in ('minimum', 'maximum'))
    brut_ref = calculer(ref, distances)
    controle, _ = normaliser(brut_ref)
    if any(controle[k] != reference[k] for k in ref):
        raise ValueError('Le calcul ne reproduit pas exactement la référence.')
    variantes = {
        'poids_structure_40': calculer(ref, distances, (.4, .3, .3)),
        'poids_structure_60': calculer(ref, distances, (.6, .2, .2)),
        'voisinage_0': calculer(ref, distances, voisinage=0),
        'voisinage_10': calculer(ref, distances, voisinage=.1),
        'voisinage_30': calculer(ref, distances, voisinage=.3),
        'distance_milieux_reelle': calculer(ref, distances_reelles),
        'rayon_50': calculer(l50, distances),
        'rayon_200': calculer(l200, distances),
    }
    d03 = json.loads(a.d03.read_text())
    structures = {}
    for var in d03['variantes']:
        t = var['tolerance_m']
        valeurs = index_unique(var['valeurs'], lambda v: v['source_uid'], 'D03')
        if set(valeurs) != set(ref) or var['reference_paires'] <= 0:
            raise ValueError('Variante D03 incompatible')
        structures[t] = {k: math.log1p(v['paires_perdues']) / math.log1p(var['reference_paires'])
                         if v['paires_perdues'] is not None else None for k, v in valeurs.items()}
    if any(structures[0][k] != v['scores']['connexion'] for k, v in ref.items()):
        raise ValueError('Le scénario D03 à 0 m diffère de la référence')
    for t, structure in sorted(structures.items()):
        if t:
            variantes[f'd03_structure_{t}m'] = calculer(ref, distances, structure=structure)
    ids = list(geometries)
    lignes = list(geometries.values())
    indices = shapely.STRtree(lignes).query(lignes, predicate='dwithin', distance=5)
    liens = [(ids[i], ids[j], lignes[i].distance(lignes[j])) for i, j in zip(*indices) if i < j]
    ajouts = {}
    for t in (2, 5):
        adj = {k: list(v['voisins_ids']) for k, v in ref.items()}
        nb = 0
        for k, n, d in liens:
            if 0 < d <= t and n not in adj[k]:
                adj[k].append(n)
                adj[n].append(k)
                distances[k, n] = distances[n, k] = max((longueurs[k] + longueurs[n]) / 2, 1e-9)
                nb += 1
        ajouts[t] = nb
        variantes[f'd03_structure_et_voisinage_{t}m'] = calculer(ref, distances, structure=structures[t], adjacence=adj)
        if t == 2:
            variantes['combine_50m_60_10_d03_2m'] = calculer(l50, distances, (.6, .2, .2), .1, structures[t], adj)
        else:
            variantes['combine_200m_40_30_d03_5m'] = calculer(l200, distances, (.4, .3, .3), .3, structures[t], adj)

    site = gpd.read_file(a.site, engine='pyogrio')
    if site.crs != g.crs or site.empty:
        raise ValueError('Périmètre du site absent ou projection incompatible')
    limite = shapely.union_all(site.geometry.values).boundary
    proches = {k for k, g in geometries.items() if g.distance(limite) <= 200}
    resultats = {}
    for nom, brut in variantes.items():
        scores, bornes = normaliser(brut)
        fixe, _ = normaliser(brut, bornes_ref)
        ordre = rangs(brut) if bornes[0] != bornes[1] else {}
        resultats[nom] = {
            'bornes_min_max': bornes,
            'min_max_propre': comparer(reference, scores, ordre_ref, ordre),
            'bornes_fixes': comparer(reference, fixe, ordre_ref, ordre),
            'ecart_median_pres_limite': median(abs(ordre_ref[k] - ordre[k]) for k in ordre.keys() & proches) if ordre.keys() & proches else None,
            'ecart_median_autres': median(abs(ordre_ref[k] - ordre[k]) for k in ordre.keys() - proches) if ordre.keys() - proches else None,
            'rangs_cas_audit': {k.rsplit(':', 1)[-1]: ordre.get(k) for k in ref if k.rsplit(':', 1)[-1] in ('6271', '15590')},
        }
    rapport = {
        'empreintes': {k: hashlib.sha256(p.read_bytes()).hexdigest() for k, p in fichiers.items()},
        'haies_reference': len(ordre_ref),
        'regle_d03': 'Variantes structure seules : voisins directs exacts. Variantes conjointes : ajout des liens haie-haie à distance positive, avec le critère structurel D03 qui inclut aussi les liens haie-bois.',
        'recouvrement_bandes_100m': {'paires': len(couples), 'iou_mediane': float(median(recouvrement))},
        'paires_voisines_ajoutees': ajouts,
        'haies_a_200m_de_la_limite_du_site': len(proches),
        'resultats': resultats,
    }
    a.sortie.write_text(json.dumps(rapport, ensure_ascii=False, indent=2, allow_nan=False) + '\n')


if __name__ == '__main__':
    main()
