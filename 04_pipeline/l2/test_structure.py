import unittest
import geopandas as gpd
import networkx as nx
from shapely.geometry import LineString, box
from axel_graphe import construire_graphe
from diagnostic import resume_graphe, extremites

def frame(geoms):
    return gpd.GeoDataFrame(geometry=geoms, crs=2154)

def graph(lines, woods=(), tolerance=0):
    return construire_graphe(frame(lines), frame(list(woods)), {'tolerance_m': tolerance, 'largeur_haie_habitat_m': 0})

class Structure(unittest.TestCase):
    def test_liaison_unique_alternative_et_isolee(self):
        bridge = graph([LineString([(0,0),(1,0)]), LineString([(1,0),(2,0)]), LineString([(2,0),(3,0)])])
        self.assertIn(('h',1), set(nx.articulation_points(bridge)))
        loop = graph([LineString([(0,0),(1,0)]), LineString([(1,0),(1,1)]), LineString([(1,1),(0,1)]), LineString([(0,1),(0,0)]), LineString([(10,10),(11,10)])])
        self.assertEqual(set(nx.articulation_points(loop)), set())
        self.assertEqual(loop.degree(('h',4)), 0)

    def test_contact_et_croisement_interieur(self):
        lines = [LineString([(0,0),(2,0)]), LineString([(1,-1),(1,1)]), LineString([(2,0),(3,0)])]
        g = graph(lines)
        self.assertEqual(g.number_of_edges(), 2)
        self.assertEqual(resume_graphe(g)['composantes'], 1)

    def test_trou_non_comble_a_zero(self):
        lines = [LineString([(0,0),(1,0)]), LineString([(1.2,0),(2,0)])]
        self.assertEqual(graph(lines).number_of_edges(), 0)
        self.assertEqual(graph(lines, tolerance=.3).number_of_edges(), 1)

    def test_liaison_deux_bois_et_isolee(self):
        g = graph([LineString([(0,0),(10,0)]), LineString([(20,20),(21,20)])], [box(-1,-1,0,1),box(10,-1,11,1)])
        self.assertEqual(resume_graphe(g)['composantes_avec_au_moins_deux_bois'], 1)
        self.assertEqual(resume_graphe(g)['haies_isolees'], 1)

    def test_contacts_identiques_force_brute(self):
        lines = [LineString([(i, i%3), (i+1, (i+1)%3)]) for i in range(15)]
        for tolerance in [0, .5, 2]:
            expected = {(i,j) for i,a in enumerate(lines) for j,b in enumerate(lines) if i<j and a.distance(b)<=tolerance}
            actual = {tuple(sorted((u[1],v[1]))) for u,v in graph(lines,tolerance=tolerance).edges}
            self.assertEqual(actual, expected)

    def test_extremites_excluent_leur_propre_haie(self):
        r = extremites(frame([LineString([(0,0),(1,0)])]))
        self.assertEqual(r['sans_autre_haie_dans_50m'], 2)
        self.assertEqual(r['raccordees_par_seuil']['0'], 0)

if __name__ == '__main__':
    unittest.main()
