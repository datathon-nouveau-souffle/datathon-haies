import unittest,math
from normalisation import *
class Tests(unittest.TestCase):
 def test_part_et_null(self):
  self.assertIsNone(part(None,10));self.assertIsNone(part(0,0));self.assertEqual(part(0,10),0);self.assertEqual(part(10,10),1)
 def test_refus(self):
  for x,t in [(-1,10),(11,10),(1,-1),(math.nan,10)]:
   with self.assertRaises(ValueError):part(x,t)
 def test_connexion(self):
  self.assertAlmostEqual(connexion(280,2719),.10297903641044502)
  for mode in ['part','log_reference']:
   v=[connexion(i,2719,mode) for i in [0,1,2,20,280,2719]]
   self.assertEqual(v,sorted(v));self.assertEqual(v[0],0);self.assertEqual(v[-1],1)
 def test_shannon(self):
  self.assertAlmostEqual(shannon_fixe([1]*6,6),1);self.assertEqual(shannon_fixe([1,0,0,0,0,0],6),0);self.assertIsNone(shannon_fixe([0]*6,6))
 def test_score_complet(self):
  a=agregation({'a':.2,'b':.8},{'a':.5,'b':.5});self.assertAlmostEqual(a['score'],.5);self.assertEqual(a['couverture_ponderee'],1)
 def test_manquant_pas_zero(self):
  a=agregation({'a':.8,'b':None},{'a':.5,'b':.5});self.assertIsNone(a['score']);self.assertAlmostEqual(a['borne_basse'],.4);self.assertAlmostEqual(a['borne_haute'],.9);self.assertEqual(a['couverture_ponderee'],.5)
 def test_renormalisation_refusee(self):
  with self.assertRaises(ValueError):agregation({'a':.2},{'a':2})
 def test_dominance(self):
  a=agregation({'a':.9,'b':.9},{'a':.5,'b':.5});b=agregation({'a':.1,'b':None},{'a':.5,'b':.5});self.assertTrue(domination_certaine(a,b))
 def test_zero_poids_manquant(self):
  a=agregation({'a':.5,'b':None},{'a':1,'b':0});self.assertEqual(a['score'],.5)
 def test_sens_proximite(self):
  self.assertEqual(proximite(0,100),1);self.assertGreater(proximite(10,100),proximite(100,100));self.assertIsNone(proximite(None,100))
 def test_nan_score(self):
  with self.assertRaises(ValueError):agregation({'a':math.nan},{'a':1})
if __name__=='__main__':unittest.main(verbosity=2)
