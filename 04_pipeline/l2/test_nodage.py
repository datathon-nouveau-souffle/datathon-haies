import unittest
import geopandas as gpd
from shapely.geometry import LineString,box
from noder_reseau import noder

def frame(geoms,prefix):return gpd.GeoDataFrame({'source_uid':[f'{prefix}{i}' for i in range(len(geoms))]},geometry=geoms,crs=2154)
def run(lines,woods=()):return noder(frame(lines,'h'),frame(list(woods),'b'))

class Nodage(unittest.TestCase):
    def test_croisement_quatre_branches(self):
        s,n,_,_,r=run([LineString([(-1,0),(1,0)]),LineString([(0,-1),(0,1)])])
        self.assertEqual(len(s),4);self.assertEqual(len(n),5);self.assertEqual(r['composantes_avec_relations_bois'],1)

    def test_jonction_T_et_longueurs(self):
        s,_,_,a,_=run([LineString([(0,0),(2,0)]),LineString([(1,0),(1,1)])])
        self.assertEqual(len(s),3);self.assertAlmostEqual(s.longueur_m.sum(),3)
        self.assertEqual({x['source_uid'] for x in a},{'h0','h1'})

    def test_aucun_raccord_dun_micrometre(self):
        _,_,_,_,r=run([LineString([(0,0),(1,0)]),LineString([(1.000001,0),(2,0)])])
        self.assertEqual(r['composantes_avec_relations_bois'],2)

    def test_retrace_corrige_avec_parent(self):
        s,_,_,a,r=run([LineString([(0,0),(1,0),(2,0),(1,0),(0,0)])])
        self.assertAlmostEqual(s.longueur_m.sum(),2);self.assertEqual(r['retraces_corriges'],['h0'])
        self.assertAlmostEqual(a[0]['longueur_source_m'],4)

    def test_recouvrement_parents_distincts(self):
        s,_,_,_,r=run([LineString([(0,0),(2,0)]),LineString([(1,0),(3,0)])])
        self.assertEqual(len(s),4);self.assertEqual(s.source_uid.nunique(),2)
        self.assertEqual(r['paires_avec_recouvrement_conservees'],1)

    def test_bois_et_ligne_interieure(self):
        _,_,c,_,r=run([LineString([(-2,0),(2,0)])],[box(-1,-1,1,1)])
        self.assertEqual(len(c),2);self.assertEqual(r['composantes_avec_relations_bois'],1)

    def test_boucle_conservee(self):
        s,n,_,_,_=run([LineString([(0,0),(1,0),(1,1),(0,0)])])
        self.assertEqual(len(s),1);self.assertEqual(len(n),1)
        self.assertEqual(s.iloc[0].noeud_debut,s.iloc[0].noeud_fin)

if __name__=='__main__':unittest.main()
