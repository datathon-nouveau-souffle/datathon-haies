import json,tempfile,unittest
from pathlib import Path
from provenance import date_recuperation

class ProvenanceTest(unittest.TestCase):
    def calculer(self, details):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'registre.json'
            p.write_text(json.dumps([{'manifest':'02_donnees/brut/IGN/troncon_de_route/manifest.json','details':details}]))
            return date_recuperation(p,'troncon_de_route')
    def test_fin_acquisition_multipage(self):
        self.assertEqual(self.calculer([{'date_utc':'2026-11-08T01:00:00+00:00'},{'date_utc':'2026-11-07T23:00:00+00:00'}]),'2026-11-08')
    def test_absent_invalide_ou_non_utc_refuse(self):
        for details in [[],[{}],[{'date_utc':'invalide'}],[{'date_utc':'2026-11-07T00:00:00'}]]:
            with self.subTest(details=details),self.assertRaises(ValueError):self.calculer(details)
if __name__=='__main__':unittest.main()
