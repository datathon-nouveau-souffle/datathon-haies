"""Test de sensibilité sur un RÉSEAU SYNTHÉTIQUE (aucune donnée réelle).
But : montrer la méthode (graphe -> dPC par tronçon -> score multicritère -> 4 pondérations).
"""
import itertools, math, random
import networkx as nx
from scipy.stats import spearmanr
import numpy as np

random.seed(42); np.random.seed(42)
# 1. Réseau synthétique : grille bocagère 8x8 de nœuds (carrefours de haies), arêtes = tronçons ~100 m
G = nx.grid_2d_graph(8, 8)
G = nx.convert_node_labels_to_integers(G, label_attribute="pos")
# on retire 30 % des tronçons (haies disparues) en gardant le graphe connexe en un morceau + des îlots
edges = list(G.edges)
random.shuffle(edges)
for e in edges[:int(0.30*len(edges))]:
    G.remove_edge(*e)
for u, v in G.edges:
    G[u][v]["len"] = random.choice([80, 100, 120, 150])
# habitats : 4 boisements (surface en ha) accrochés à des nœuds
hab = {0: 12.0, 7: 5.0, 56: 8.0, 63: 20.0}
for n in G.nodes: G.nodes[n]["area"] = hab.get(n, 0.0)
# attributs de contexte par tronçon (proxy) : proche cours d'eau (0/1), qualité 0..1, coupure routière 0/1
for u, v in G.edges:
    G[u][v]["eau"] = int(random.random() < 0.25)
    G[u][v]["qual"] = round(random.random(), 2)

DMAX = 1500.0   # distance de dispersion (m) — paramètre à sourcer
def pc(H, dmax=DMAX, k=0.05):
    """PC (Saura & Pascual-Hortal) : sum_ij ai*aj*exp(-alpha*d_ij) / A^2, d = plus court chemin pondéré (m)."""
    alpha = -math.log(k)/dmax
    A = sum(a for _, a in H.nodes(data="area"))
    habn = [n for n, a in H.nodes(data="area") if a > 0]
    tot = 0.0
    for i in habn:
        dist = nx.single_source_dijkstra_path_length(H, i, weight="len", cutoff=dmax*3)
        for j in habn:
            d = 0.0 if i == j else dist.get(j)
            if d is None: continue
            tot += H.nodes[i]["area"]*H.nodes[j]["area"]*math.exp(-alpha*d)
    return tot/(A*A)

base = pc(G)
bridges = set(map(frozenset, nx.bridges(G)))
rows = []
for u, v, d in G.edges(data=True):
    H = G.copy(); H.remove_edge(u, v)
    dpc = 100*(base-pc(H))/base           # critère 1+3 : perte relative de connectivité si retrait (%)
    rows.append(dict(e=(u, v), dpc=dpc, pont=int(frozenset((u, v)) in bridges),
                     eau=d["eau"], qual=d["qual"], len=d["len"]))
# critère 'habitats reliés' = surface de boisement atteignable dans la composante (ha)
comp_area = {}
for c in nx.connected_components(G):
    a = sum(G.nodes[n]["area"] for n in c)
    for n in c: comp_area[n] = a
for r in rows: r["hab"] = comp_area[r["e"][0]]

def rk(x): return (np.argsort(np.argsort(x))/(len(x)-1))
C = {k: rk([r[k] for r in rows]) for k in ["dpc", "hab", "eau", "qual"]}
W = {  # 4 pondérations (dpc inclut déjà le "rôle stratégique" : pas de critère pont séparé)
    "A_connexion_dominante": dict(dpc=.7, hab=.1, eau=.1, qual=.1),
    "B_equilibre":           dict(dpc=.4, hab=.2, eau=.2, qual=.2),
    "C_qualite_dominante":   dict(dpc=.2, hab=.1, eau=.1, qual=.6),
    "D_egal":                dict(dpc=.25, hab=.25, eau=.25, qual=.25),
}
S = {n: sum(w[k]*C[k] for k in w) for n, w in W.items()}
print(f"Tronçons: {len(rows)} | tronçons avec dPC>0: {sum(r['dpc']>1e-9 for r in rows)} | ponts: {sum(r['pont'] for r in rows)}")
top = {n: set(np.argsort(-s)[:int(0.1*len(rows))]) for n, s in S.items()}
names = list(W)
print("\nSpearman (rang des tronçons) entre pondérations :")
for a, b in itertools.combinations(names, 2):
    rho = spearmanr(S[a], S[b]).correlation
    ov = len(top[a] & top[b])/len(top[a])
    print(f" {a:24s} vs {b:24s} rho={rho:.2f}  recouvrement top10%={ov:.0%}")
inter = set.intersection(*top.values())
print(f"\nTronçons dans le top 10 % sous les 4 pondérations : {len(inter)} / {len(top[names[0]])}")
# sensibilité à DMAX
print("\nSensibilité au paramètre de dispersion (dPC seul) :")
ref = np.array([r["dpc"] for r in rows])
for dm in [500, 1000, 1500, 3000]:
    DMAX = dm
    b0 = pc(G, dm); v = []
    for u, w_, d in G.edges(data=True):
        H = G.copy(); H.remove_edge(u, w_); v.append(100*(b0-pc(H, dm))/b0)
    print(f" dmax={dm:5d} m  rho vs dmax=1500 : {spearmanr(ref, v).correlation:.2f}")
