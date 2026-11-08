"""Localise les cas à examiner ; n'ajoute aucun raccord au réseau livré."""
from pathlib import Path
import argparse, json, os, csv
os.environ.setdefault('MPLCONFIGDIR','/tmp/datathon-mpl')
import geopandas as gpd
import networkx as nx
from shapely import STRtree, union_all, line_merge
from shapely.geometry import LineString
from shapely.ops import nearest_points
from diagnostic import charger
from axel_graphe import construire_graphe

def classer(a,b):
    if a.crosses(b):return 'croisement_interieur'
    if a.overlaps(b):return 'superposition_partielle'
    if a.equals(b):return 'egalite_topologique'
    if a.covers(b) or b.covers(a):return 'inclusion_lineaire'
    return None

def anomalie_interne(line):
    coords=list(line.coords)
    segments=[LineString([a,b]) for a,b in zip(coords,coords[1:]) if a!=b]
    left,right=STRtree(segments).query(segments,predicate='intersects')
    relations=[]
    for i,j in zip(left,right):
        if i>=j:continue
        inter=segments[i].intersection(segments[j])
        # Une simple jonction entre sommets consécutifs est attendue ; un retracé ne l'est pas.
        if abs(i-j)==1 and inter.length==0:continue
        if i==0 and j==len(segments)-1 and line.is_ring and inter.length==0:continue
        relations.append(inter)
    return union_all(relations) if relations else line.representative_point()

def collecter(haies,bois,max_gap=5):
    g=construire_graphe(haies,bois,{'tolerance_m':0,'largeur_haie_habitat_m':0})
    comp={node:k for k,nodes in enumerate(nx.connected_components(g)) for node in nodes}
    geometries=list(haies.geometry)+list(bois.geometry)
    ids=list(haies.source_uid)+list(bois.source_uid)
    keys=[('h',i) for i in range(len(haies))]+[('b',i) for i in range(len(bois))]
    tree=STRtree(geometries);left,right=tree.query(geometries,predicate='dwithin',distance=max_gap)
    cases=[]
    def add(kind,i,j,geometry,distance):
        cases.append({'cas_id':f'qa{len(cases)+1:05d}','type_controle':kind,'source_a':ids[i],
            'source_b':ids[j] if j is not None else None,'nature_a':'haie' if i<len(haies) else 'bois',
            'nature_b':('haie' if j<len(haies) else 'bois') if j is not None else None,
            'ecart_m':distance,'relie_composantes_distinctes':bool(comp[keys[i]]!=comp[keys[j]]) if j is not None else False,
            'statut':'a_examiner','decision':None,'geometry':geometry})
    for i,geom in enumerate(haies.geometry):
        if not geom.is_simple:add('ligne_non_simple',i,None,anomalie_interne(geom),0)
    for i,j in sorted(zip(left.tolist(),right.tolist())):
        if i>=j:continue
        a,b=geometries[i],geometries[j];distance=float(a.distance(b))
        if distance>0:
            p,q=nearest_points(a,b)
            # GEOS peut produire deux points identiques pour un écart positif de l'ordre de 1e-12 m.
            # Représenter le contrôle par un point dans ce cas, sans changer la mesure source.
            add('ecart_proche',i,j,p if p.equals(q) else LineString([p,q]),distance)
        elif i<len(haies) and j<len(haies):
            kind=classer(a,b)
            if kind:add(kind,i,j,a.intersection(b),0)
    return gpd.GeoDataFrame(cases,geometry='geometry',crs=2154)

def dessiner(cases,haies,bois,path):
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    kinds=['ligne_non_simple','croisement_interieur','superposition_partielle','inclusion_lineaire']
    selected=[]
    for kind in kinds:selected+=list(cases[cases.type_controle.eq(kind)].index[:2])
    gaps=cases[cases.type_controle.eq('ecart_proche') & cases.relie_composantes_distinctes]
    for lo,hi in [(0,.001),(.001,.5),(.5,2),(2,5)]:
        rows=gaps[(gaps.ecart_m>lo)&(gaps.ecart_m<=hi)].sort_values(['ecart_m','cas_id'])
        if len(rows):selected.append(rows.index[0])
    selected=selected[:12]
    fig,axs=plt.subplots(3,4,figsize=(17,12),layout='constrained')
    by_id={r.source_uid:r.geometry for _,r in haies.iterrows()}
    by_id.update({r.source_uid:r.geometry for _,r in bois.iterrows()})
    for ax,index in zip(axs.flat,selected):
        row=cases.loc[index];focus=row.geometry.representative_point();span=35
        limits=(focus.x-span,focus.y-span,focus.x+span,focus.y+span)
        bounds=(haies.bounds.minx<limits[2])&(haies.bounds.maxx>limits[0])&(haies.bounds.miny<limits[3])&(haies.bounds.maxy>limits[1])
        haies[bounds].plot(ax=ax,color='#c3c3c3',linewidth=1)
        for sid,color in [(row.source_a,'#237a45'),(row.source_b,'#b65c1c')]:
            if sid is not None:gpd.GeoSeries([by_id[sid]],crs=2154).plot(ax=ax,color=color,linewidth=2,alpha=.8)
        if row.geometry.geom_type in ['Point','MultiPoint']:gpd.GeoSeries([row.geometry],crs=2154).plot(ax=ax,color='#c22525',markersize=25)
        else:gpd.GeoSeries([row.geometry],crs=2154).plot(ax=ax,color='#c22525',linewidth=1.2)
        ax.set(xlim=(limits[0],limits[2]),ylim=(limits[1],limits[3]),title=f'{row.cas_id} — {row.type_controle}\nÉcart {row.ecart_m:.4g} m ; examen requis')
        ax.tick_params(labelsize=6);ax.ticklabel_format(style='plain',useOffset=False);ax.set_aspect('equal')
    for ax in list(axs.flat)[len(selected):]:ax.axis('off')
    fig.suptitle('H11 2016 — contrôles de raccordement, aucune correction appliquée\nVert : source A ; orange : source B ; rouge : relation examinée ; vues de 70 × 70 m',fontsize=13)
    fig.savefig(path,dpi=130)
    return [cases.loc[i,'cas_id'] for i in selected]

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--h11',required=True,type=Path);ap.add_argument('--sortie',required=True,type=Path)
    args=ap.parse_args();assert not args.sortie.exists(),'Dossier de sortie neuf requis'
    all_haies,bois,sources=charger(args.h11)
    haies=all_haies[all_haies.Nature.eq('haie')].reset_index(drop=True)
    cases=collecter(haies,bois)
    assert cases.is_valid.all() and not cases.is_empty.any()
    args.sortie.mkdir(parents=True)
    cases.to_file(args.sortie/'cas_a_examiner.gpkg',layer='cas',driver='GPKG')
    (args.sortie/'cas_a_examiner.geojson').write_text(cases.to_crs(4326).to_json(drop_id=True))
    cases.drop(columns='geometry').to_csv(args.sortie/'cas_a_examiner.csv',index=False,lineterminator='\n')
    gap=cases[cases.type_controle.eq('ecart_proche')]
    bins=[]
    for lo,hi in [(0,.001),(.001,.5),(.5,2),(2,5)]:
        part=gap[(gap.ecart_m>lo)&(gap.ecart_m<=hi)]
        bins.append({'borne_inferieure_exclue_m':lo,'borne_superieure_incluse_m':hi,'paires':len(part),
            'paires_entre_composantes_exactes_distinctes':int(part.relie_composantes_distinctes.sum()),
            'par_type':part.groupby(['nature_a','nature_b']).size().to_dict()})
        bins[-1]['par_type']={'-'.join(k):int(v) for k,v in bins[-1]['par_type'].items()}
    precision=[]
    for tolerance in [0,.000001,.001,.01,.1,.5,2,5]:
        graph=construire_graphe(haies,bois,{'tolerance_m':tolerance,'largeur_haie_habitat_m':0})
        precision.append({'tolerance_m':tolerance,'composantes':nx.number_connected_components(graph),'contacts':graph.number_of_edges()})
    non_simples=[];propositions=[]
    for _,row in haies[~haies.is_simple].iterrows():
        support=line_merge(union_all([row.geometry]))
        non_simples.append({'source_uid':row.source_uid,'longueur_source_m':row.geometry.length,
            'longueur_support_union_m':support.length,
            'type_relation_interne':anomalie_interne(row.geometry).geom_type})
        if support.geom_type=='LineString' and support.is_simple and support.equals(row.geometry):
            propositions.append({'id':row.source_uid,'source_uid':row.source_uid,
                'longueur_source_m':row.geometry.length,'longueur_support_m':support.length,
                'statut':'copie_corrigee_non_integree','correction':'suppression_du_retrace_interne',
                'geometry':support})
    if propositions:
        gpd.GeoDataFrame(propositions,geometry='geometry',crs=2154).to_file(
            args.sortie/'retraces_corriges.gpkg',layer='copies_corrigees',driver='GPKG')
    assert cases.is_valid.all() and not cases.is_empty.any()
    report={'sources':sources,'natures':['haie'],'bois':len(bois),'rayon_controle_max_m':5,
        'types':cases.type_controle.value_counts().to_dict(),'ecarts':bins,
        'sensibilite_petits_ecarts':precision,'lignes_non_simples':non_simples,
        'cas_atlas':dessiner(cases,haies,bois,args.sortie/'atlas_controles.png'),
        'corrections_appliquees_aux_exports_application':0,'copies_corrigees_a_revoir':len(propositions),'dpc':None,
        'limites':['Géométrie seule : pas de validation de terrain','Aucune tolérance écologique adoptée',
            'Paires candidates, pas nombre de composantes fusionnées','CR exclus du graphe de base ; comparaison séparée dans diagnostic.json']}
    (args.sortie/'resume.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print(json.dumps({k:v for k,v in report.items() if k!='sources'},ensure_ascii=False,indent=2))

if __name__=='__main__':main()
