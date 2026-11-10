import json, unittest
from pathlib import Path
from provenance import sources_historique

class ProvenanceTest(unittest.TestCase):
    def test_cliches_sans_heritage_2016(self):
        source=json.loads((Path(__file__).resolve().parents[2]/'05_application/data/sources.json').read_text())
        avant=json.dumps(source)
        for annee in [1947,2010,2016]:
            f=sources_historique(source,annee,{'haies':'a'*64,'bois':'b'*64},'c'*64)
            h=f['sources'][0]
            self.assertEqual(h['millesime'],annee)
            self.assertIn(str(annee),h['transformations'][0])
            self.assertNotIn('ne sont pas dans ce paquet',str(h))
            self.assertNotIn('Composantes : contacts',str(h))
            self.assertEqual([s['source_id'] for s in f['sources']],['H11','pilote_fr2502014'])
            self.assertEqual(f['sources'][1]['empreinte_sha256'],'c'*64)
        self.assertEqual(json.dumps(source),avant)

if __name__=='__main__':unittest.main()
