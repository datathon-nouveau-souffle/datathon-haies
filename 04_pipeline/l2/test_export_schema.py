"""Tests négatifs sur le contrat livré, sans modifier les données réelles."""
import json, shutil, tempfile, unittest
from pathlib import Path
from valider_exports import verifier

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT/'05_application/data'
GPKG = Path(__file__).with_name('export_minimal')/'reseau.gpkg'

class Contrat(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.data = Path(self.tmp.name)
        for name in ['troncons.geojson','boisements.geojson','metadata.json','scenarios.json']:
            shutil.copyfile(DATA/name,self.data/name)

    def tearDown(self):
        self.tmp.cleanup()

    def change(self,name,fn):
        p=self.data/name;d=json.loads(p.read_text());fn(d);p.write_text(json.dumps(d))

    def test_dpc_zero_refuse_avant_L3(self):
        self.change('troncons.geojson',lambda d:d['features'][0]['properties'].update(dpc=0))
        with self.assertRaises(AssertionError):verifier(self.data,GPKG)

    def test_id_distinct_source_refuse(self):
        self.change('troncons.geojson',lambda d:d['features'][0]['properties'].update(id='inconnu'))
        with self.assertRaises(AssertionError):verifier(self.data,GPKG)

    def test_dispersion_non_validee_refusee(self):
        self.change('metadata.json',lambda d:d['parametres'].update(dmax_m=500))
        with self.assertRaises(AssertionError):verifier(self.data,GPKG)

    def test_reference_restauration_absente_refusee(self):
        self.change('scenarios.json',lambda d:d['scenarios'].append({'id':'test','type':'restauration','statut':'non_valide','troncons_ids':['absent']}))
        with self.assertRaises(AssertionError):verifier(self.data,GPKG)

if __name__=='__main__':unittest.main()
