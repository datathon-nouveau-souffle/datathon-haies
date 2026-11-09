import unittest
import networkx as nx
from comparer_pc import controle_pc
class PC(unittest.TestCase):
 def graphe(self,alternative=False):
  g=nx.Graph();g.add_node('b1',type='bois',aire=1);g.add_node('b2',type='bois',aire=2)
  g.add_node('haie',type='haie',aire=0);g.add_node('isole',type='haie',aire=0)
  g.add_edge('b1','haie',poids=50);g.add_edge('haie','b2',poids=50)
  if alternative:g.add_edge('b1','b2',poids=200)
  return g
 def test_unique_alternative_isole_complete_optimisee(self):
  p={'dmax_m':500,'k_proba':0.5,'cutoff_facteur':3,'dpc_reference':'inter'}
  unique=controle_pc(self.graphe(),p,['haie','isole'])['controles']
  alternative=controle_pc(self.graphe(True),p,['haie'])['controles']
  self.assertAlmostEqual(unique[0]['pc_inter_pct'],100)
  self.assertEqual(unique[1]['pc_inter_pct'],0)
  self.assertGreater(alternative[0]['pc_inter_pct'],0);self.assertLess(alternative[0]['pc_inter_pct'],100)
