import unittest
import networkx as nx
from modele import Influence,paires,sans_parent
class Modele(unittest.TestCase):
 def test_chaine_parent_multi_enfants(self):
  g=nx.MultiGraph();g.add_nodes_from([('b1',{'genre':'bois'}),('b2',{'genre':'bois'}),('b3',{'genre':'bois'})])
  g.add_edge('b1','a',parent='p1');g.add_edge('a','b2',parent='p1');g.add_edge('b2','b3',parent='p2')
  m=Influence(g);self.assertEqual(m.reference,3)
  self.assertEqual(m.calculer('p1'),{'paires_perdues':2,'valeur':200/3})
  self.assertEqual(m.calculer('p1'),m.complet('p1'))
  self.assertEqual(sans_parent(g,'p1').number_of_edges(),1)
 def test_alternative_isole_superpositions(self):
  g=nx.MultiGraph();g.add_nodes_from([('b1',{'genre':'bois'}),('b2',{'genre':'bois'}),('b3',{'genre':'bois'})])
  g.add_edge('b1','b2',parent='a');g.add_edge('b1','b2',parent='b');g.add_edge('x','y',parent='isole')
  m=Influence(g)
  for parent in ['a','b','isole']:
   self.assertEqual(m.calculer(parent),{'paires_perdues':0,'valeur':0});self.assertEqual(m.calculer(parent),m.complet(parent))
  self.assertEqual(paires(g),1)
 def test_reference_nulle(self):
  m=Influence(nx.MultiGraph());self.assertEqual(m.calculer('absent'),{'paires_perdues':0,'valeur':None})

 def test_groupes_multiaretes_complet_optimise(self):
  import random
  rng=random.Random(2026)
  for _ in range(10):
   g=nx.MultiGraph();g.add_nodes_from((i,{'genre':'bois' if i<4 else 'jonction'}) for i in range(12))
   for _ in range(30):g.add_edge(rng.randrange(12),rng.randrange(12),parent='p'+str(rng.randrange(8)))
   m=Influence(g)
   for p in ['p'+str(i) for i in range(8)]:self.assertEqual(m.calculer(p),m.complet(p))
