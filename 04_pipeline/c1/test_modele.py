import unittest
import networkx as nx
from shapely import STRtree
from shapely.geometry import LineString
from modele import InfluenceSupports, paires, gain_restauration
from produire import couverture


class TestsC1(unittest.TestCase):
    def test_retrait_supprime_les_raccords_supportes_par_chaque_parent(self):
        g=nx.MultiGraph()
        g.add_nodes_from([('b1',{'genre':'bois'}),('b2',{'genre':'bois'})])
        g.add_edge('b1','a',parent='h1');g.add_edge('b2','c',parent='h2')
        g.add_edge('a','c',supports=frozenset(['h1','h2']))
        m=InfluenceSupports(g)
        self.assertEqual(m.reference,1)
        for h in ['h1','h2']:
            self.assertEqual(m.calculer(h),1)
            self.assertEqual(m.complet(h),1)

    def test_alternative_zero_parent_multi_enfants_et_liaisons_bois_conservees(self):
        g=nx.MultiGraph()
        g.add_nodes_from([('b1',{'genre':'bois'}),('b2',{'genre':'bois'})])
        g.add_edge('b1','a',parent='h1');g.add_edge('a','b2',parent='h1')
        g.add_edge('b1','b2',parent='h2')
        m=InfluenceSupports(g)
        self.assertEqual(m.calculer('h1'),0)
        self.assertEqual(m.calculer('h2'),0)
        g.add_edge('b1','b2')
        self.assertEqual(InfluenceSupports(g).calculer('h1'),0)

    def test_reference_nulle_et_isole(self):
        g=nx.MultiGraph();g.add_edge('a','b',parent='h')
        m=InfluenceSupports(g)
        self.assertEqual(m.reference,0);self.assertEqual(m.calculer('h'),0)
        self.assertEqual(m.calculer('inconnu'),0)

    def test_optimise_complet_sur_groupes_deterministes(self):
        for graine in range(8):
            base=nx.gnm_random_graph(12,18,seed=graine)
            g=nx.MultiGraph();g.add_nodes_from((i,{'genre':'bois'} if i<4 else {}) for i in base)
            for i,(a,b) in enumerate(base.edges):
                g.add_edge(a,b,supports=frozenset(['p'+str(i%5),'p'+str((i+1)%5)]))
            m=InfluenceSupports(g)
            for i in range(5):self.assertEqual(m.calculer('p'+str(i)),m.complet('p'+str(i)))

    def test_restauration_isolee_ne_somme_pas_des_gains(self):
        g=nx.MultiGraph();g.add_nodes_from((b,{'genre':'bois'}) for b in ['a','b','c'])
        self.assertEqual(gain_restauration(g,['a','b']),1)
        self.assertEqual(gain_restauration(g,['a','b','c']),3)
        self.assertEqual(paires(g),0)
        g.add_edge('a','b')
        self.assertEqual(gain_restauration(g,['a','b']),0)
        self.assertEqual(gain_restauration(g,['a','c']),2)

    def test_couverture_union_ne_compte_pas_deux_fois_et_seuil_strict(self):
        h=LineString([(0,0),(10,0)])
        geoms=[LineString([(0,0),(4,0)]),LineString([(0,0),(4,0)])]
        c,n=couverture(h,geoms,STRtree(geoms),1)
        self.assertEqual(n,2);self.assertAlmostEqual(c,0.5)
        self.assertFalse(c<0.5)
        self.assertEqual(couverture(LineString([(100,0),(110,0)]),geoms,STRtree(geoms),1),(0,0))

if __name__=='__main__':unittest.main()
