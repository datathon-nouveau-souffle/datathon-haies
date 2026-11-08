"""Étape 2 : graphe du réseau de haies et indice de connectivité PC.

Graphe : un nœud = une haie (ligne) ou une zone boisée (surface). Deux nœuds sont reliés si leurs
géométries sont à moins de `tolerance_m`. Poids d'une arête = distance à parcourir, approchée par
demi-longueur(haie A) + demi-longueur(haie B) + écart (une zone boisée compte 0). [Hypothèse] :
c'est une approximation « de milieu à milieu », comme les graphes d'éléments de Graphab ; elle ne
suit pas le tracé exact quand deux haies se touchent en leur milieu.

Indice PC (Saura & Pascual-Hortal 2007) : PC_num = Σi Σj ai·aj·exp(−α·dij), α = −ln(k)/dmax,
a = surface d'habitat (ha), d = plus court chemin (m). Le dénominateur A² est constant : il disparaît
dans les variations relatives. Les couples au-delà de cutoff = cutoff_facteur × dmax sont négligés.

Calcul EXACT et LOCAL des variations : un couple (i, j) ne peut passer par la haie k que si i et j
sont tous deux à moins de cutoff de k. On ne recalcule donc que les chemins des habitats proches
de k (tests : comparaison avec un recalcul complet sur petit graphe).
"""
import math

import networkx as nx
from shapely import STRtree


def construire_graphe(haies, bois, params):
    """Renvoie un nx.Graph. Nœuds ("h", i) pour haies.iloc[i], ("b", j) pour bois.iloc[j]."""
    tol = float(params["tolerance_m"])
    larg = float(params["largeur_haie_habitat_m"])
    G = nx.Graph()
    ids, geoms = [], []
    for i, g in enumerate(haies.geometry):
        L = float(g.length)
        G.add_node(("h", i), type="haie", longueur=L, aire=L * larg / 1e4)
        ids.append(("h", i)); geoms.append(g)
    for j, g in enumerate(bois.geometry):
        G.add_node(("b", j), type="bois", longueur=0.0, aire=float(g.area) / 1e4)
        ids.append(("b", j)); geoms.append(g)
    if geoms:
        a, b = STRtree(geoms).query(geoms, predicate="dwithin", distance=tol)
        for p, q in zip(a, b):
            if p < q:
                _relier(G, ids[p], ids[q], float(geoms[p].distance(geoms[q])))
    return G


def _relier(G, u, v, ecart):
    w = G.nodes[u]["longueur"] / 2 + G.nodes[v]["longueur"] / 2 + ecart
    G.add_edge(u, v, poids=w, ecart=ecart)


class Connectivite:
    """PC d'un graphe et variations exactes quand on retire ou ajoute des éléments."""

    def __init__(self, G, params):
        self.G = G
        self.alpha = -math.log(params["k_proba"]) / params["dmax_m"]
        self.R = params["cutoff_facteur"] * params["dmax_m"]
        self.hab = {n: a for n, a in G.nodes(data="aire") if a > 0}
        self.dist = {i: nx.single_source_dijkstra_path_length(G, i, cutoff=self.R, weight="poids")
                     for i in self.hab}
        self.num = sum(self.hab[i] * self.hab[j] * math.exp(-self.alpha * d)
                       for i, di in self.dist.items() for j, d in di.items() if j in self.hab)
        # Référence des pourcentages. "inter" : part de la connectivité ENTRE zones boisées
        # (on retire les termes ai², intérieurs à chaque bois, qu'aucune haie ne peut changer) ;
        # "total" : dPC classique de Saura (souvent < 1 % car dominé par la surface des grands bois).
        # Le classement des haies est identique dans les deux cas.
        self.inter = self.num - sum(a * a for a in self.hab.values())
        self.ref = self.inter if params.get("dpc_reference", "inter") == "inter" else self.num

    def _p(self, d):
        return 0.0 if d is None else math.exp(-self.alpha * d)

    def perte_retrait(self, k):
        """dPC (%) : perte relative de PC si l'élément k disparaît. 0 si aucun habitat."""
        if self.ref <= 0:
            return 0.0
        G, hab = self.G, self.hab
        if k not in hab and G.degree(k) < 2:
            return 0.0                      # une extrémité de réseau ne porte aucun chemin
        dk = nx.single_source_dijkstra_path_length(G, k, cutoff=self.R, weight="poids")
        S = [i for i in dk if i in hab]
        autres = [i for i in S if i != k]
        if k not in hab and len(autres) < 2:
            return 0.0

        def poids_sans_k(u, v, d):
            return None if u == k or v == k else d["poids"]

        delta = 0.0
        for i in S:
            ancien = self.dist[i]
            nouveau = ({} if i == k else
                       nx.single_source_dijkstra_path_length(G, i, cutoff=self.R, weight=poids_sans_k))
            for j in S:
                if j == i and i != k:
                    continue                # terme ai² inchangé
                dn = None if (i == k or j == k) else nouveau.get(j)
                delta += hab[i] * hab[j] * (self._p(ancien.get(j)) - self._p(dn))
        return 100.0 * delta / self.ref

    def gain_ajout(self, nouveaux, aretes):
        """Gain de PC (%) si l'on ajoute des éléments (liaison restaurée).

        nouveaux : {id: {"type", "longueur", "aire"}} ; aretes : [(u, v, ecart)] (u ou v nouveau).
        Le graphe est remis dans son état d'origine à la fin.
        """
        if self.ref <= 0:
            return 0.0
        G = self.G
        for n, attrs in nouveaux.items():
            G.add_node(n, **attrs)
        for u, v, e in aretes:
            _relier(G, u, v, e)
        try:
            hab_new = {n: a["aire"] for n, a in nouveaux.items() if a["aire"] > 0}
            hab = {**self.hab, **hab_new}
            S = set()
            for n in nouveaux:
                S |= {i for i in nx.single_source_dijkstra_path_length(G, n, cutoff=self.R, weight="poids")
                      if i in hab}
            gain = 0.0
            for i in S:
                nouveau = nx.single_source_dijkstra_path_length(G, i, cutoff=self.R, weight="poids")
                ancien = self.dist.get(i, {})
                for j in S:
                    if j == i and i not in hab_new:
                        continue
                    da = None if (i in hab_new or j in hab_new) else ancien.get(j)
                    gain += hab[i] * hab[j] * (self._p(nouveau.get(j)) - self._p(da))
            return 100.0 * gain / self.ref
        finally:
            G.remove_nodes_from(list(nouveaux))


def pc_complet(G, params):
    """Recalcul complet de PC_num (sert aux tests de contrôle)."""
    return Connectivite(G, params).num


def composantes(G):
    """{noeud: id_composante}, {id_composante: surface boisée (ha)}."""
    comp, bois = {}, {}
    for c, noeuds in enumerate(nx.connected_components(G)):
        bois[c] = sum(G.nodes[n]["aire"] for n in noeuds if G.nodes[n]["type"] == "bois")
        for n in noeuds:
            comp[n] = c
    return comp, bois
