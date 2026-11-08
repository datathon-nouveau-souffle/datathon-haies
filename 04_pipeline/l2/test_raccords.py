import unittest
import geopandas as gpd
from shapely.geometry import LineString,box
from qa_raccords import classer,collecter,anomalie_interne
from shapely import union_all

def frame(geoms,prefix):
    return gpd.GeoDataFrame({'source_uid':[f'{prefix}{i}' for i in range(len(geoms))]},geometry=geoms,crs=2154)

class Raccords(unittest.TestCase):
    def test_retrace_dedouble_support_identique(self):
        line=LineString([(0,0),(1,0),(2,0),(1,0),(0,0)])
        support=union_all([line])
        self.assertTrue(support.equals(line));self.assertAlmostEqual(line.length,2*support.length)
        self.assertGreater(anomalie_interne(line).length,0)

    def test_croisement_et_superposition(self):
        a=LineString([(0,0),(2,0)])
        self.assertEqual(classer(a,LineString([(1,-1),(1,1)])),'croisement_interieur')
        self.assertEqual(classer(a,LineString([(1,0),(3,0)])),'superposition_partielle')
        self.assertEqual(classer(a,LineString([(.5,0),(1,0)])),'inclusion_lineaire')

    def test_ecart_ne_change_pas_le_graphe(self):
        h=frame([LineString([(0,0),(1,0)]),LineString([(1.2,0),(2,0)])],'h')
        r=collecter(h,frame([],'b'),1)
        self.assertEqual(len(r),1);self.assertAlmostEqual(r.iloc[0].ecart_m,.2)
        self.assertTrue(r.iloc[0].relie_composantes_distinctes)
        self.assertEqual(r.iloc[0].statut,'a_examiner')

    def test_chemin_alternatif_deja_connecte(self):
        h=frame([LineString([(0,0),(1,0)]),LineString([(1.2,0),(2,0)]),LineString([(0,0),(0,1),(2,1),(2,0)])],'h')
        r=collecter(h,frame([],'b'),.5)
        gap=r[r.type_controle.eq('ecart_proche')]
        self.assertEqual(len(gap),1);self.assertFalse(gap.iloc[0].relie_composantes_distinctes)

    def test_ligne_auto_croisee_signalee(self):
        h=frame([LineString([(0,0),(2,2),(0,2),(2,0)])],'h')
        r=collecter(h,frame([],'b'))
        self.assertEqual(r.type_controle.tolist(),['ligne_non_simple'])

if __name__=='__main__':unittest.main()
