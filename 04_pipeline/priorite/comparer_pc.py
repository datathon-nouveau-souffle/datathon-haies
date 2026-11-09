"""Diagnostic PC Axel vs influence de connexité : paramètres PC expérimentaux, non adoptés."""
from pathlib import Path
import sys,json,math
import geopandas as gpd
import networkx as nx
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'l2'))
from axel_graphe import construire_graphe,Connectivite

def controle_pc(g,params,cibles):
    m=Connectivite(g,params);resultats=[]
    inter=m.num-sum(a*a for a in m.hab.values())
    for parent in cibles:
        if inter<=0:
            resultats.append({'parent':str(parent),'pc_inter_pct':None});continue
        copie=g.copy();copie.remove_node(parent)
        complet=100*(m.num-Connectivite(copie,params).num)/m.num
        optimise=m.perte_retrait(parent)
        assert math.isclose(complet,optimise,abs_tol=1e-8,rel_tol=1e-8),(parent,complet,optimise)
        resultats.append({'parent':str(parent),'pc_total_pct':optimise,'pc_inter_pct':optimise*m.num/inter,'ecart_complet':complet-optimise})
    return {'reference_num':m.num,'reference_inter':inter,'controles':resultats}

def produire(racine,sortie):
    haies=gpd.read_file(racine/'04_pipeline/l2/export_minimal/reseau.gpkg',layer='haies_contacts_exacts')
    bois=gpd.read_file(racine/'04_pipeline/l2/export_minimal/reseau.gpkg',layer='boisements')
    priorites=json.loads((racine/'04_pipeline/priorite/reference/priorites.json').read_text())
    index={id:i for i,id in enumerate(haies.id)}
    valeurs=priorites['valeurs'];cibles=[r['source_uid'] for r in valeurs[:4]]+[r['source_uid'] for r in valeurs[-4:]]
    g=construire_graphe(haies,bois,{'tolerance_m':0,'largeur_haie_habitat_m':0})
    # La partition des bois du graphe d’objets coïncide avec celle segmentée.
    ref=sum((n:=sum(g.nodes[v]['type']=='bois' for v in c))*(n-1)//2 for c in nx.connected_components(g))
    assert ref==priorites['reference_paires']
    rapport={'statut':'comparaison diagnostique, aucune distance biologique adoptée','revision_axel_l2':'copie versionnée axel_graphe.py','poids_chemins':'demi-longueurs des objets, approximation non retenue pour le modèle structurel','comparaisons':[]}
    for distance in [100,500,1000]:
        params={'dmax_m':distance,'k_proba':0.5,'cutoff_facteur':3}
        r=controle_pc(g,params,[('h',index[id]) for id in cibles]);r['parametres_experimentaux']=params
        for id,ligne in zip(cibles,r['controles']):
            ligne['source_uid']=id;ligne['structure_pct']=next(v['valeur'] for v in valeurs if v['source_uid']==id)
        rapport['comparaisons'].append(r)
    sortie.write_text(json.dumps(rapport,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':produire(Path('.'),Path('04_pipeline/priorite/comparaison_pc.json'))
