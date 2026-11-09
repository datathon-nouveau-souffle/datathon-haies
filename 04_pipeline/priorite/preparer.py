from pathlib import Path
import argparse,csv,json,hashlib,time,sys
import geopandas as gpd
import networkx as nx
from modele import Influence

def produire(racine,sortie):
    t=time.monotonic();p=racine/'04_pipeline/l2/segmentation_reference'
    segments=gpd.read_file(p/'reseau_segments.gpkg',layer='segments')
    bois=gpd.read_file(racine/'04_pipeline/l2/export_minimal/reseau.gpkg',layer='boisements')
    assert str(segments.crs).upper()=='EPSG:2154' and segments.is_valid.all() and not segments.is_empty.any()
    assert str(bois.crs).upper()=='EPSG:2154' and bois.is_valid.all() and bois.id.is_unique and not bois.is_empty.any()
    g=nx.MultiGraph();g.add_nodes_from([(str(r.id),{'genre':'bois'}) for _,r in bois.iterrows()])
    for _,r in segments.iterrows():g.add_edge(r.noeud_debut,r.noeud_fin,key=r.segment_id,parent=r.source_uid,longueur_m=float(r.longueur_m))
    for r in csv.DictReader((p/'contacts_bois.csv').open()):
        assert r['bois_source_uid'] in g and r['noeud_id'] in g
        g.add_edge(r['noeud_id'],r['bois_source_uid'],key='contact:'+r['bois_source_uid'],genre='contact-bois')
    # Même relation bois-bois que le L2 : ne pas oublier les polygones en contact.
    aa,bb=bois.sindex.query(bois.geometry,predicate='intersects')
    for i,j in zip(aa,bb):
        if i<j:g.add_edge(str(bois.id.iloc[i]),str(bois.id.iloc[j]),key='bois-bois',genre='contact-bois')
    groupes={}
    for _,r in bois.iterrows():groupes.setdefault(r.composante_id,set()).add(str(r.id))
    observe={frozenset(v for v in c if g.nodes[v].get('genre')=='bois') for c in nx.connected_components(g)}-{frozenset()}
    assert observe=={frozenset(v) for v in groupes.values()},'Partition des bois différente du L2'
    modele=Influence(g);parents=sorted(set(segments.source_uid));resultats=[]
    catalogue=json.loads((racine/'05_application/data/troncons.geojson').read_text())
    assert set(parents)=={f['properties']['source_uid'] for f in catalogue['features']}
    controles=parents[::max(1,len(parents)//32)]
    for parent in parents:
        valeur=modele.calculer(parent)
        if parent in controles:assert valeur==modele.complet(parent)
        resultats.append({'source_uid':parent,**valeur})
    resultats.sort(key=lambda v:(-v['paires_perdues'],v['source_uid']))
    rang=0;precedente=None
    for r in resultats:
        if r['paires_perdues']!=precedente:rang+=1;precedente=r['paires_perdues']
        r['rang']=rang if r['valeur'] is not None else None
    params={'contacts':'exacts L2','CR_inclus':False,'bois':'super-noeud de connexite, aucune distance interne','ponderation':'un bois = une entite, aucune qualite supposee','parents':'tous les segments enfants retires ensemble','denominateur':'paires non ordonnees de bois connectees dans la reference','distance_dispersion_m':None}
    params['parametres_hash']=hashlib.sha256(json.dumps(params,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
    produit={'schema_version':'1.0','fictif':False,'millesime':2016,'metric_id':'influence_paires_bois_v1','unite':'pourcent_paires_reference','reference_paires':modele.reference,'parametres':params,'valeurs':resultats}
    sortie.mkdir(parents=True,exist_ok=True);(sortie/'priorites.json').write_text(json.dumps(produit,ensure_ascii=False,separators=(',',':'))+'\n')
    preuve={'parents':len(parents),'segments':len(segments),'boisements':len(bois),'reference_paires':modele.reference,'parents_effet_positif':sum(r['paires_perdues']>0 for r in resultats),'parents_effet_nul':sum(r['paires_perdues']==0 for r in resultats),'recalculs_complets_identiques':len(controles),'maximum':resultats[:3],'secondes':time.monotonic()-t,'sources_sha256':{str(f.relative_to(racine)):hashlib.sha256(f.read_bytes()).hexdigest() for f in [p/'reseau_segments.gpkg',p/'contacts_bois.csv',racine/'04_pipeline/l2/export_minimal/reseau.gpkg']}}
    (sortie/'controle.json').write_text(json.dumps(preuve,indent=2,ensure_ascii=False)+'\n');print(json.dumps(preuve,indent=2,ensure_ascii=False))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--racine',type=Path,default=Path('.'));p.add_argument('--sortie',type=Path,required=True);a=p.parse_args();produire(a.racine,a.sortie)
