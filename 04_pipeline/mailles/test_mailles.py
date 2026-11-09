import unittest
from shapely.geometry import LineString,box
from shapely.ops import unary_union
from preparer import partition,variation
class Mailles(unittest.TestCase):
 def test_frontiere_traverse_superpose(self):
  support=unary_union([LineString([(0,1),(2,1)]),LineString([(1,0),(1,2)]),LineString([(0,1),(2,1)])])
  valeurs=partition(support,[box(0,0,1,2),box(1,0,2,2)])
  self.assertEqual(valeurs,[3,1]);self.assertEqual(sum(valeurs),support.length)
 def test_zero_et_signe(self):
  self.assertEqual(variation(0,5),{'delta_m':5,'relative_pct':None})
  self.assertEqual(variation(10,5),{'delta_m':-5,'relative_pct':-50})
