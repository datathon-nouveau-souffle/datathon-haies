"""Production réelle C1, socle local EPSG:2154, aucune source ni référence modifiée."""
from pathlib import Path
import argparse
import csv
import hashlib
import json
import sys
import time
from collections import Counter

import pandas as pd
import geopandas as gpd
import networkx as nx
import shapely
from shapely import STRtree, union_all
from shapely.geometry import mapping
from modele import InfluenceSupports, paires

RACINE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / '04_pipeline/sensibilite'))
from rapporter import produire as rapporter

REGLE = ('D03-proximite-parents-v1 : L2 exact conserve a 0 m ; toutes les paires haie-haie et haie-bois '
         'avec 0 < distance minimale EPSG:2154 <= T ajoutent un lien virtuel. '
         'Chaque lien disparait si un de ses parents haies est retire. Bois-bois exacts inchanges. '
         'Les parents sont connexes par leurs propres segments ; representants techniques equivalant a une contraction de connexite, '
         'sans distance de trajet ni interpretation biologique.')


def canonique(v):
    return json.dumps(v, ensure_ascii=False, sort_keys=True, separators=(',', ':'), allow_nan=False)


def empreinte(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def ecrire(p, v):
    p.write_text(canonique(v) + '\n')


def charger(p, couche=None):
    g = gpd.read_file(p, layer=couche, engine='pyogrio')
    assert g.crs.to_epsg() == 2154 and g.geometry.notna().all() and not g.is_empty.any() and g.is_valid.all(), str(p)
    return g


def construire_reference(racine):
    dossier = racine / '04_pipeline/l2/segmentation_reference'
    for f in json.loads((dossier / 'manifest.json').read_text()):
        assert empreinte(dossier / f['file']) == f['sha256'], f['file']
    sg = charger(dossier / 'reseau_segments.gpkg', 'segments')
    h = charger(racine / '04_pipeline/l2/export_minimal/reseau.gpkg', 'haies_contacts_exacts')
    b = charger(racine / '04_pipeline/l2/export_minimal/reseau.gpkg', 'boisements')
    assert h.id.is_unique and b.id.is_unique and set(sg.source_uid) == set(h.id)
    g = nx.MultiGraph()
    g.add_nodes_from((str(uid), {'genre': 'bois'}) for uid in b.id)
    representants = {}
    par_parent = defaultdict_graphs(sg)
    for parent, sous_graphe in par_parent.items():
        assert nx.is_connected(sous_graphe), 'Parent non connexe : la contraction serait interdite'
        representants[parent] = min(sous_graphe)
    for r in sg.itertuples():
        g.add_edge(r.noeud_debut, r.noeud_fin, key=r.segment_id, parent=r.source_uid)
    for r in csv.DictReader((dossier / 'contacts_bois.csv').open()):
        g.add_edge(r['noeud_id'], r['bois_source_uid'], key='contact:' + r['bois_source_uid'])
    aa, bb = b.sindex.query(b.geometry, predicate='intersects')
    for i, j in zip(aa, bb):
        if i < j:
            g.add_edge(str(b.id.iloc[i]), str(b.id.iloc[j]), key='bois-bois')
    return g, h, b, representants


def defaultdict_graphs(sg):
    resultat = {}
    for r in sg.itertuples():
        resultat.setdefault(r.source_uid, nx.Graph()).add_edge(r.noeud_debut, r.noeud_fin)
    return resultat


def proximites(h, b):
    lignes, bois = list(h.geometry), list(b.geometry)
    liens = []
    aa, bb = STRtree(lignes).query(lignes, predicate='dwithin', distance=10)
    for i, j in sorted(zip(aa.tolist(), bb.tolist())):
        if i >= j:
            continue
        d = lignes[i].distance(lignes[j])
        if d > 0:
            liens.append((str(h.id.iloc[i]), str(h.id.iloc[j]), float(d), 'haie-haie'))
    aa, bb = STRtree(bois).query(lignes, predicate='dwithin', distance=10)
    for i, j in sorted(zip(aa.tolist(), bb.tolist())):
        d = lignes[i].distance(bois[j])
        if d > 0:
            liens.append((str(h.id.iloc[i]), str(b.id.iloc[j]), float(d), 'haie-bois'))
    return liens


def variantes(g0, h, representants, liens, reference, meta, audit):
    ids = sorted(h.id)
    controle = {v['source_uid'] for v in sorted(reference['valeurs'], key=lambda x: -x['paires_perdues'])[:4]}
    controle.update(ids[::max(1, len(ids)//12)])
    liste = []
    for t in [0, 1, 2, 5, 10]:
        debut = time.monotonic()
        g = g0.copy()
        for k, (a, b, d, genre) in enumerate(liens):
            if d <= t:
                g.add_edge(representants[a], representants[b] if genre == 'haie-haie' else b,
                           key='raccord:' + str(k), supports=frozenset([a, b] if genre == 'haie-haie' else [a]))
        modele = InfluenceSupports(g)
        valeurs = []
        for uid in ids:
            n = modele.calculer(uid)
            if uid in controle:
                assert n == modele.complet(uid), (t, uid)
            valeurs.append({'source_uid': uid, 'paires_perdues': n, 'valeur': 100*n/modele.reference if modele.reference else None})
        niveaux = {n: i+1 for i, n in enumerate(sorted({v['paires_perdues'] for v in valeurs}, reverse=True))}
        for v in valeurs:
            v['rang'] = niveaux[v['paires_perdues']] if v['valeur'] is not None else None
        if t == 0:
            assert modele.reference == reference['reference_paires']
            attendu = {v['source_uid']: v for v in reference['valeurs']}
            assert all(v == attendu[v['source_uid']] for v in valeurs), 'Référence D01 non reproduite exactement'
        va = {'variante_id': 'raccord_' + str(t), 'tolerance_m': t, 'reference_paires': modele.reference, 'valeurs': valeurs}
        liste.append(va)
        preuve = {'tolerance_m': t, 'paires_reliees': modele.reference, 'positifs': sum(v['paires_perdues'] > 0 for v in valeurs),
                  'raccords_virtuels': sum(d <= t for _, _, d, _ in liens), 'recalculs_complets': len(controle), 'secondes': time.monotonic()-debut}
        audit['variantes'].append(preuve)
        print('variante', json.dumps(preuve), flush=True)
    entree = {'schema_version': '1.0', 'fictif': False, 'millesime': 2016, 'metric_id': reference['metric_id'], 'unite': reference['unite'],
              'reference_id': 'raccord_0', 'paquet_parametres_hash': meta['parametres']['parametres_hash'],
              'provenance': {'producteur': 'Pipeline C1 proximite-parents-v1', 'regle_raccord': REGLE}, 'variantes': liste}
    resultat = rapporter(entree)
    resultat['provenance']['entree_sha256'] = hashlib.sha256(canonique(entree).encode()).hexdigest()
    return resultat


def couverture(geom, geoms, arbre, t, resolution=32):
    voisins = arbre.query(geom, predicate='dwithin', distance=t)
    if not len(voisins):
        return 0., 0
    zone = union_all([geoms[int(i)].buffer(t, quad_segs=resolution) for i in voisins])
    return max(0., min(1., geom.intersection(zone).length / geom.length)), len(voisins)


def coordonnees(v):
    if isinstance(v, dict):
        return {k: coordonnees(x) for k, x in v.items()}
    if isinstance(v, (list, tuple)):
        return [round(x, 6) for x in v] if v and isinstance(v[0], (float, int)) else [coordonnees(x) for x in v]
    return v


def date_brute(v):
    return None if pd.isna(v) else str(v)


def candidats(socle, g, h, b, representants, sortie, audit):
    recent = list(h.geometry)
    autres = charger(socle / 'H11_haies_2016.gpkg')
    autres = list(autres[autres.Nature.str.upper().isin(['CR', 'ZB'])].geometry) + list(b.geometry)
    arbre, arbre_autres = STRtree(recent), STRtree(autres)
    composants = list(nx.connected_components(g))
    comp = {n: i for i, c in enumerate(composants) for n in c}
    nb_bois = [sum(g.nodes[n].get('genre') == 'bois' for n in c) for c in composants]
    arbre_bois = STRtree(list(b.geometry))
    r0 = paires(g)
    liste, scenarios, lignes_audit = [], [], []
    params = {'tolerance_m': 10, 'seuil_couverture': 0.5, 'source_annees': [1947, 2010], 'methode': 'couverture-objet-EPSG2154-v1',
              'regle_ambiguite': 'annee_disp2000, trace non simple, seuil numeriquement instable, ou couverture >=50% en ajoutant CR/ZB/bois',
              'sources_sha256': audit['sources_sha256']}
    params['parametres_hash'] = hashlib.sha256(canonique(params).encode()).hexdigest()
    for annee in [1947, 2010]:
        hist = charger(socle / f'H11_haies_{annee}.gpkg')
        hist = hist[hist.Nature.eq('haie')].sort_values('source_uid').reset_index(drop=True)
        assert hist.source_uid.is_unique
        comptes = Counter()
        for i, r in enumerate(hist.itertuples()):
            geom = r.geometry
            couv, voisins = couverture(geom, recent, arbre, 10)
            couv_fine = couverture(geom, recent, arbre, 10, 64)[0] if 0.49 < couv < 0.51 else couv
            raison = None
            if date_brute(r.annee_disp) in ['2000', '2000.0']:
                raison = 'Date source 2000 contradictoire : chronologie indéterminée, valeur brute conservée.'
            elif not geom.is_simple:
                raison = 'Tracé source non simple : couverture et restauration nécessitent une revue.'
            elif (couv < 0.5) != (couv_fine < 0.5):
                raison = 'Couverture au seuil dépendante de la discrétisation du tampon : revue nécessaire.'
            elif couv < 0.5:
                autres_ids = arbre_autres.query(geom, predicate='dwithin', distance=10)
                recent_ids = arbre.query(geom, predicate='dwithin', distance=10)
                if len(autres_ids):
                    zone = union_all([recent[int(j)].buffer(10, quad_segs=32) for j in recent_ids] + [autres[int(j)].buffer(10, quad_segs=32) for j in autres_ids])
                    if geom.intersection(zone).length / geom.length >= 0.5:
                        raison = 'Couverture majoritaire par haies et CR/ZB/boisements : changement de catégorie possible, pas de disparition automatique.'
            statut = 'indetermine' if raison else 'candidat' if couv < 0.5 else 'exclu'
            comptes[statut] += 1
            lignes_audit.append({'annee': annee, 'source_uid': r.source_uid, 'couverture': couv, 'statut': statut,
                                 'raison': raison, 'contributeurs_2016': voisins, 'longueur_m': geom.length,
                                 'annee_appa_brute': date_brute(r.annee_appa), 'annee_disp_brute': date_brute(r.annee_disp)})
            if statut == 'exclu':
                continue  # Géométries maintenues non chargées inutilement dans le produit de candidats.
            gain = None
            if statut == 'candidat':
                hs = arbre.query(geom, predicate='intersects')
                bs = arbre_bois.query(geom, predicate='intersects')
                touches = {comp[representants[str(h.id.iloc[j])]] for j in hs} | {comp[str(b.id.iloc[j])] for j in bs}
                n = sum(nb_bois[j] for j in touches)
                gain = n*(n-1)//2 - sum(nb_bois[j]*(nb_bois[j]-1)//2 for j in touches)
                # Recalcul indépendant sur une copie complète pour un échantillon fixe et tout grand gain.
                if i % 127 == 0 or gain > 0:
                    copie = g.copy(); nouveau = 'restauration:' + r.source_uid
                    for j in hs: copie.add_edge(nouveau, representants[str(h.id.iloc[j])])
                    for j in bs: copie.add_edge(nouveau, str(b.id.iloc[j]))
                    assert paires(copie) - r0 == gain
                    audit['recalculs_restauration_complets'] += 1
            affiche = geom.simplify(1, preserve_topology=True)
            assert affiche.is_valid and not affiche.is_empty and affiche.geom_type == 'LineString'
            ll = gpd.GeoSeries([affiche], crs=2154).to_crs(4326).iloc[0]
            ident = f'c1:{annee}:' + r.source_uid
            candidat = {'id': ident, 'source_annee': annee, 'source_uid': r.source_uid, 'statut': statut, 'raison': raison,
                        'longueur_m': geom.length, 'couverture': couv, 'gain_paires': gain, 'geometry': coordonnees(mapping(ll)),
                        'annee_appa_brute': date_brute(r.annee_appa), 'annee_disp_brute': date_brute(r.annee_disp)}
            liste.append(candidat)
            if statut == 'candidat' and gain > 0:
                scenarios.append({'id': 'restauration:' + ident, 'candidat_id': ident, 'gain_paires': gain,
                                  'paires_apres': r0 + gain, 'longueur_m': geom.length, 'statut': 'calcule'})
            if i % 1000 == 0:
                print('historique', annee, i, '/', len(hist), dict(comptes), flush=True)
        audit['historique'].append({'annee': annee, 'haies': len(hist), 'statuts': dict(comptes),
                                   'seuils_a_10m': {str(seuil): sum(x['couverture'] < seuil for x in lignes_audit if x['annee'] == annee) for seuil in [0.4, 0.5, 0.7]}})
        print('bilan historique', audit['historique'][-1], flush=True)
    with (sortie / 'audit_historique.csv').open('w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(lignes_audit[0])); w.writeheader(); w.writerows(lignes_audit)
    produit = {'schema_version': '1.0', 'mode': 'descriptif', 'millesime_reference': 2016, 'parametres': params, 'candidats': liste,
               'bilan': audit['historique'], 'affichage': 'Simplification1m puis EPSG4326 arrondi6decimales ; mesures sur sources2154.'}
    restaurations = {'schema_version': '1.0', 'fictif': False, 'millesime': 2016, 'metric_id': 'paires_bois_reliees_v1', 'unite': 'paires_bois',
                    'reference_paires': r0, 'candidats_parametres_hash': params['parametres_hash'],
                    'parametres': {'methode': 'D01-connexite-binaire', 'tolerance_raccord_m': 0, 'restauration': 'objet historique entier isole, contacts exacts, aucune somme de gains', 'selection_scenarios': 'gain_paires > 0'},
                    'scenarios': scenarios}
    restaurations['parametres']['parametres_hash'] = hashlib.sha256(canonique(restaurations['parametres']).encode()).hexdigest()
    return produit, restaurations


def produire(racine, socle, sortie):
    assert not sortie.exists(), 'Choisir une sortie neuve'
    sortie.mkdir(parents=True)
    audit = {'schema_version': '1.0', 'sources_sha256': {}, 'variantes': [], 'historique': [], 'recalculs_restauration_complets': 0,
             'code_sha256': {p.name: empreinte(p) for p in Path(__file__).parent.glob('*.py')},
             'environnement': {'python': sys.version.split()[0], 'geopandas': gpd.__version__, 'shapely': shapely.__version__, 'networkx': nx.__version__}}
    for nom in ['H11_haies_1947.gpkg', 'H11_haies_2010.gpkg', 'H11_haies_2016.gpkg']:
        audit['sources_sha256']['socle/' + nom] = empreinte(socle / nom)
    for nom in ['04_pipeline/l2/segmentation_reference/reseau_segments.gpkg', '04_pipeline/l2/segmentation_reference/contacts_bois.csv', '04_pipeline/l2/export_minimal/reseau.gpkg']:
        audit['sources_sha256'][nom] = empreinte(racine / nom)
    reference = json.loads((racine / '04_pipeline/priorite/reference/priorites.json').read_text())
    meta = json.loads((racine / '05_application/data/metadata.json').read_text())
    g, h, b, representants = construire_reference(racine)
    assert paires(g) == 2719 and len(h) == 15520 and len(b) == 610
    liens = proximites(h, b)
    sensibilite = variantes(g, h, representants, liens, reference, meta, audit)
    ecrire(sortie / 'sensibilite.json', sensibilite)
    cands, restos = candidats(socle, g, h, b, representants, sortie, audit)
    restos['paquet_parametres_hash'] = meta['parametres']['parametres_hash']
    ecrire(sortie / 'candidats.json', cands); ecrire(sortie / 'restaurations.json', restos)
    audit['resultats'] = {'candidats_charges': len(cands['candidats']), 'scenarios': len(restos['scenarios']),
                          'scenarios_gain_positif': sum(s['gain_paires'] > 0 for s in restos['scenarios']), 'candidats_gain_nul': sum(c['gain_paires'] == 0 for c in cands['candidats'])}
    ecrire(sortie / 'controle.json', audit)
    print('termine', audit['resultats'], flush=True)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--racine', type=Path, default=RACINE); ap.add_argument('--socle', type=Path, required=True); ap.add_argument('--sortie', type=Path, required=True)
    args = ap.parse_args(); produire(args.racine.resolve(), args.socle.resolve(), args.sortie.resolve())
