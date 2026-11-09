import unittest
import geopandas as gpd
from shapely.geometry import LineString, box
from preparer import statistiques

class Secteurs(unittest.TestCase):
    def test_traversante_et_surface_union(self):
        h=gpd.GeoDataFrame({'id':['a']},geometry=[LineString([(0,1),(20,1)])],crs=2154)
        b=gpd.GeoDataFrame(geometry=[box(0,0,8,2),box(4,0,12,2)],crs=2154)
        total,_=statistiques(h,b,box(0,0,20,2))
        a,sa=statistiques(h,b,box(0,0,10,2))
        c,_=statistiques(h,b,box(10,0,20,2),sa)
        self.assertEqual(total['longueur_haies_m'],20)
        self.assertEqual(a['longueur_haies_m']+c['longueur_haies_m'],20)
        self.assertEqual(total['surface_boisee_m2'],24)
        self.assertEqual(a['surface_boisee_m2']+c['surface_boisee_m2'],24)
        self.assertEqual(a['nombre_objets']+c['nombre_objets'],2)
    def test_ligne_sur_frontiere_attribuee_une_fois(self):
        h=gpd.GeoDataFrame({'id':['a','b']},geometry=[LineString([(10,0),(10,2)])]*2,crs=2154)
        b=gpd.GeoDataFrame(geometry=[],crs=2154)
        a,sa=statistiques(h,b,box(0,0,10,2))
        c,_=statistiques(h,b,box(10,0,20,2),sa)
        self.assertEqual(a['longueur_haies_m'],2)
        self.assertEqual(c['longueur_haies_m'],0)
        self.assertEqual(a['nombre_objets'],2)
    def test_hors_secteur(self):
        h=gpd.GeoDataFrame({'id':['a']},geometry=[LineString([(0,0),(1,0)])],crs=2154)
        b=gpd.GeoDataFrame(geometry=[],crs=2154)
        s,_=statistiques(h,b,box(10,10,20,20))
        self.assertEqual(s['longueur_haies_m'],0)
        self.assertEqual(s['nombre_objets'],0)

if __name__=='__main__':unittest.main()
