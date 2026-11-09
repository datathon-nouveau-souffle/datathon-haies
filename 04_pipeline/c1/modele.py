"""Connexité D01 sur le L2 conservé ; les liens virtuels dépendent de leurs parents."""
from collections import defaultdict
import networkx as nx


def paires(g):
    return sum(n * (n-1)//2 for n in (sum(g.nodes[v].get('genre') == 'bois' for v in c) for c in nx.connected_components(g)))


class InfluenceSupports:
    def __init__(self, g):
        self.g = g
        for _, _, _, d in g.edges(keys=True, data=True):
            if 'supports' not in d:
                d['supports'] = frozenset([d['parent']]) if d.get('parent') is not None else frozenset()
        self.reference = paires(g)
        self.composantes = [g.subgraph(c).copy() for c in nx.connected_components(g)]
        self.compte = [paires(c) for c in self.composantes]
        self.index = defaultdict(set)
        for i, c in enumerate(self.composantes):
            for _, _, d in c.edges(data=True):
                for parent in d['supports']:
                    self.index[parent].add(i)

    def calculer(self, parent):
        perdues = 0
        for i in self.index[parent]:
            c = self.composantes[i]
            vue = nx.subgraph_view(c, filter_edge=lambda u, v, k: parent not in c.edges[u, v, k]['supports'])
            perdues += self.compte[i] - paires(vue)
        assert 0 <= perdues <= self.reference
        return perdues

    def complet(self, parent):
        g = self.g.copy()
        g.remove_edges_from([(u, v, k) for u, v, k, d in g.edges(keys=True, data=True) if parent in d['supports']])
        return self.reference - paires(g)


def gain_restauration(g, contacts):
    composantes = list(nx.connected_components(g))
    index = {v: i for i, c in enumerate(composantes) for v in c}
    nombres = [sum(g.nodes[v].get('genre') == 'bois' for v in c) for c in composantes]
    ids = {index[v] for v in contacts}
    n = sum(nombres[i] for i in ids)
    return n * (n-1)//2 - sum(nombres[i]*(nombres[i]-1)//2 for i in ids)
