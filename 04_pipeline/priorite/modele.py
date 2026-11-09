"""Influence structurelle : paires de bois déconnectées par retrait interne d’un parent."""
import networkx as nx
from collections import defaultdict

def paires(g):
    return sum((n:=sum(g.nodes[v].get('genre')=='bois' for v in c))*(n-1)//2 for c in nx.connected_components(g))

def sans_parent(g,parent):
    copie=g.copy()
    copie.remove_edges_from([(u,v,k) for u,v,k,d in g.edges(keys=True,data=True) if d.get('parent')==parent])
    return copie

class Influence:
    def __init__(self,g):
        self.g=g;self.reference=paires(g)
        self.composantes=[g.subgraph(c).copy() for c in nx.connected_components(g)]
        self.index=defaultdict(set)
        for i,c in enumerate(self.composantes):
            for _,_,d in c.edges(data=True):
                if d.get('parent') is not None:self.index[d['parent']].add(i)
        self.paires_composantes=[paires(c) for c in self.composantes]
    def calculer(self,parent):
        perdues=0
        for i in self.index[parent]:
            c=self.composantes[i]
            vue=nx.subgraph_view(c,filter_edge=lambda u,v,k:c.edges[u,v,k].get('parent')!=parent)
            perdues+=self.paires_composantes[i]-paires(vue)
        assert 0<=perdues<=self.reference
        return {'paires_perdues':perdues,'valeur':100*perdues/self.reference if self.reference>0 else None}
    def complet(self,parent):
        perdues=self.reference-paires(sans_parent(self.g,parent))
        return {'paires_perdues':perdues,'valeur':100*perdues/self.reference if self.reference>0 else None}
