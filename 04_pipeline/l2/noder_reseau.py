"""Découpe les haies aux contacts exacts ; conserve les parents et ne comble aucun écart."""
from pathlib import Path
import argparse, csv, json
import geopandas as gpd
import networkx as nx
from shapely import STRtree, union_all, line_merge
from shapely.geometry import Point
from shapely.ops import substring
from diagnostic import charger
from axel_graphe import construire_graphe

EPS_CALCUL_M = 1e-8  # regroupement de positions sur une même ligne ; pas un raccord entre lignes

def points_contact(geom):
    if geom.is_empty:return []
    if geom.geom_type=='Point':return [geom]
    if geom.geom_type=='LineString':return [Point(geom.coords[0]),Point(geom.coords[-1])]
    return [p for part in geom.geoms for p in points_contact(part)]

def noder(haies,bois):
    h=haies.copy().reset_index(drop=True);b=bois.copy().reset_index(drop=True)
    source_lengths=h.length.copy();corrected=[]
    for i in h.index[~h.is_simple]:
        support=line_merge(union_all([h.geometry.iloc[i]]))
        assert support.geom_type=='LineString' and support.is_simple and support.equals(h.geometry.iloc[i]), 'Ligne non simple non résolue'
        h.at[i,'geometry']=support;corrected.append(h.source_uid.iloc[i])
    assert set(h.geom_type)=={'LineString'}
    parents=[];events=[[] for _ in range(len(h))];wood_events=[]
    def token():
        k=len(parents);parents.append(k);return k
    def find(k):
        while parents[k]!=k:
            parents[k]=parents[parents[k]];k=parents[k]
        return k
    def merge(a,c):
        a,c=find(a),find(c)
        if a!=c:parents[max(a,c)]=min(a,c)
    for i,line in enumerate(h.geometry):
        a,c=token(),token();events[i]=[(0.,a),(line.length,c)]
        if line.is_ring:merge(a,c)
    lines=list(h.geometry);tree=STRtree(lines)
    aa,bb=tree.query(lines,predicate='intersects');overlap_pairs=0
    for i,j in sorted(zip(aa.tolist(),bb.tolist())):
        if i>=j:continue
        inter=lines[i].intersection(lines[j])
        if inter.length>0:overlap_pairs+=1
        for p in points_contact(inter):
            t=token();events[i].append((lines[i].project(p),t));events[j].append((lines[j].project(p),t))
    if len(b):
        wt=STRtree(list(b.geometry));aa,bb=wt.query(lines,predicate='intersects')
        for i,j in sorted(zip(aa.tolist(),bb.tolist())):
            for p in points_contact(lines[i].intersection(b.geometry.iloc[j])):
                t=token();events[i].append((lines[i].project(p),t));wood_events.append((t,b.source_uid.iloc[j]))
    grouped=[]
    for i,ev in enumerate(events):
        groups=[]
        for distance,t in sorted(ev):
            if groups and distance-groups[-1][0][0]<=EPS_CALCUL_M:groups[-1].append((distance,t))
            else:groups.append([(distance,t)])
        cuts=[]
        for group in groups:
            for _,t in group[1:]:merge(group[0][1],t)
            ds=[d for d,_ in group]
            d=0. if 0. in ds else lines[i].length if lines[i].length in ds else ds[0]
            cuts.append((d,group[0][1]))
        grouped.append(cuts)
    node_coords={};segments=[];parent_audit=[]
    for i,cuts in enumerate(grouped):
        total=0.;uid=h.source_uid.iloc[i]
        for k,((start,a),(end,c)) in enumerate(zip(cuts,cuts[1:])):
            if end<=start:continue
            geom=substring(lines[i],start,end);assert geom.geom_type=='LineString' and geom.is_valid
            u,v=f'n{find(a):07d}',f'n{find(c):07d}'
            for n,xy in [(u,geom.coords[0]),(v,geom.coords[-1])]:node_coords.setdefault(n,Point(xy))
            segments.append({'segment_id':f'{uid}:segment:{k:05d}','source_uid':uid,'noeud_debut':u,
                'noeud_fin':v,'longueur_m':geom.length,'geometry':geom})
            total+=geom.length
        assert abs(total-lines[i].length)<1e-6, f'Longueur non conservée : {uid}'
        parent_audit.append({'source_uid':uid,'longueur_source_m':float(source_lengths.iloc[i]),
            'longueur_support_m':lines[i].length,'longueur_segments_m':total,'retrace_corrige':uid in corrected})
    sg=gpd.GeoDataFrame(segments,geometry='geometry',crs=2154)
    nodes=gpd.GeoDataFrame([{'noeud_id':k,'geometry':v} for k,v in sorted(node_coords.items())],geometry='geometry',crs=2154)
    contacts=sorted({(f'n{find(t):07d}',uid) for t,uid in wood_events})
    graph=nx.MultiGraph()
    for _,r in sg.iterrows():graph.add_edge(r.noeud_debut,r.noeud_fin,key=r.segment_id,longueur_m=r.longueur_m)
    augmented=nx.Graph(graph)
    for uid in b.source_uid:augmented.add_node('bois:'+uid)
    augmented.add_edges_from((n,'bois:'+uid) for n,uid in contacts)
    # Ces relations servent seulement à comparer les composantes, pas à définir des trajets internes aux bois.
    if len(b):
        aa,bb=STRtree(list(b.geometry)).query(list(b.geometry),predicate='intersects')
        augmented.add_edges_from(('bois:'+b.source_uid.iloc[i],'bois:'+b.source_uid.iloc[j]) for i,j in zip(aa,bb) if i<j)
    baseline=construire_graphe(h,b,{'tolerance_m':0,'largeur_haie_habitat_m':0})
    assert nx.number_connected_components(augmented)==nx.number_connected_components(baseline), 'Composantes changées au nodage'
    after={node:k for k,component in enumerate(nx.connected_components(augmented)) for node in component}
    before={node:k for k,component in enumerate(nx.connected_components(baseline)) for node in component}
    by_parent={}
    max_node_error=0.
    for _,row in sg.iterrows():
        by_parent.setdefault(row.source_uid,set()).update([after[row.noeud_debut],after[row.noeud_fin]])
        for node,xy in [(row.noeud_debut,row.geometry.coords[0]),(row.noeud_fin,row.geometry.coords[-1])]:
            max_node_error=max(max_node_error,node_coords[node].distance(Point(xy)))
    assert all(len(parts)==1 for parts in by_parent.values()), 'Un parent a été déconnecté'
    mapping={};reverse={}
    for i,uid in enumerate(h.source_uid):
        old,new=before[('h',i)],next(iter(by_parent[uid]))
        mapping.setdefault(old,set()).add(new);reverse.setdefault(new,set()).add(old)
    for i,uid in enumerate(b.source_uid):
        old,new=before[('b',i)],after['bois:'+uid]
        mapping.setdefault(old,set()).add(new);reverse.setdefault(new,set()).add(old)
    assert all(len(v)==1 for v in mapping.values()) and all(len(v)==1 for v in reverse.values()), 'Partition des composantes modifiée'
    assert max_node_error<1e-6, 'Coordonnées des jonctions incohérentes'
    report={'parents':len(h),'segments':len(sg),'noeuds':len(nodes),'contacts_noeud_bois':len(contacts),
        'composantes_haies_seules':nx.number_connected_components(graph),
        'composantes_avec_relations_bois':nx.number_connected_components(augmented),
        'composantes_objets_avant':nx.number_connected_components(baseline),
        'paires_avec_recouvrement_conservees':overlap_pairs,'retraces_corriges':corrected,
        'difference_longueur_source_support_m':float(source_lengths.sum()-h.length.sum()),
        'longueur_segments_m':float(sg.longueur_m.sum()),'longueur_support_m':float(h.length.sum()),
        'partition_parents_bois_identique':True,'erreur_max_coordonnees_noeuds_m':max_node_error,
        'epsilon_positions_meme_ligne_m':EPS_CALCUL_M,'tolerance_raccord_interlignes_m':0,'dpc':None,
        'limites':['Segments enfants distincts des objets du contrat du site','Recouvrements gardés avec parents distincts',
            'Contacts géométriques sans validation de terrain','Aucune distance écologique',
            'Les relations aux bois ne définissent pas une distance de traversée']}
    return sg,nodes,contacts,parent_audit,report

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--h11',type=Path,required=True);ap.add_argument('--sortie',type=Path,required=True)
    args=ap.parse_args();assert not args.sortie.exists(),'Sortie neuve requise'
    all_h,b,sources=charger(args.h11);h=all_h[all_h.Nature.eq('haie')].reset_index(drop=True)
    segments,nodes,contacts,audit,report=noder(h,b)
    args.sortie.mkdir(parents=True)
    segments.to_file(args.sortie/'reseau_segments.gpkg',layer='segments',driver='GPKG')
    nodes.to_file(args.sortie/'reseau_segments.gpkg',layer='noeuds',driver='GPKG')
    for name,rows,fields in [('contacts_bois.csv',contacts,['noeud_id','bois_source_uid'])]:
        with (args.sortie/name).open('w',newline='') as f:
            w=csv.writer(f,lineterminator='\n');w.writerow(fields);w.writerows(rows)
    with (args.sortie/'parents.csv').open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(audit[0]),lineterminator='\n');w.writeheader();w.writerows(audit)
    report['sources']=sources
    (args.sortie/'resume.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print(json.dumps({k:v for k,v in report.items() if k!='sources'},ensure_ascii=False,indent=2))

if __name__=='__main__':main()
