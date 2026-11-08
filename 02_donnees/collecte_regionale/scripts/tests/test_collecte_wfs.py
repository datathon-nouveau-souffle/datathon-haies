"""Tests du transport paginé, exclusivement sur des données fictives."""
import hashlib
import importlib.util
import json
from pathlib import Path
import sys
import tempfile
import time
import unittest
from unittest.mock import patch
import urllib.parse

SCRIPT=Path(__file__).resolve().parents[1]/'collecter_wfs.py'
TEST_TMP=(SCRIPT.parent.parent/'local/test_runs').resolve()
assert TEST_TMP.is_relative_to(SCRIPT.parent.parent.resolve())
TEST_TMP.mkdir(parents=True,exist_ok=True)

class PaginationTests(unittest.TestCase):
    def run_collection(self,folder,prefetch,duplicate=False,personal=False,filtered=False):
        spec=importlib.util.spec_from_file_location('wfs_transport_test',SCRIPT)
        module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
        root=Path(folder);assert root.resolve().is_relative_to(TEST_TMP)
        meta=root/'metadata';meta.mkdir();module.ROOT=root;module.META=meta;module.LOCAL=root/'local'
        region={'type':'FeatureCollection','features':[{'type':'Feature','properties':{},'geometry':{'type':'Polygon','coordinates':[[[0,0],[10,0],[10,10],[0,10],[0,0]]]}}]}
        (meta/'normandie_2154.geojson').write_text(json.dumps(region),encoding='utf-8')
        (meta/'wfs_jobs.json').write_text(json.dumps([{'id':'FAUX','service':'https://example.invalid','layer':'test','licence':'fixture'}]),encoding='utf-8')
        if filtered:
            job=json.loads((meta/'wfs_jobs.json').read_text());job[0]['cql_filter']="code_insee_de_la_region='28'"
            (meta/'wfs_jobs.json').write_text(json.dumps(job),encoding='utf-8')
        def fake_get(url):
            query=urllib.parse.parse_qs(urllib.parse.urlsplit(url).query)
            if filtered:
                self.assertEqual(query['CQL_FILTER'],["code_insee_de_la_region='28'"])
                self.assertNotIn('bbox',query)
            start=int(urllib.parse.parse_qs(urllib.parse.urlsplit(url).query)['startIndex'][0])
            if start==5000:time.sleep(.05)
            features=[{'type':'Feature','id':str(1 if duplicate and i==10000 else i),'properties':{},'geometry':{'type':'Point','coordinates':[1,1]}} for i in range(start,min(start+5000,10001))]
            if personal:features[0]['properties']['pacage']='IDENTIFIANT_FICTIF'
            obj={'type':'FeatureCollection','crs':{'properties':{'name':'EPSG:2154'}},'numberMatched':10001,'features':features}
            raw=json.dumps(obj).encode();return raw,obj
        module.get=fake_get
        with patch.object(sys,'argv',['collecter_wfs.py','--workers','1','--prefetch',str(prefetch)]):module.main()
        return root/'local/wfs/FAUX'

    def test_out_of_order_downloads_preserve_pages_and_data(self):
        hashes=[]
        for width in [1,4]:
            with tempfile.TemporaryDirectory(dir=TEST_TMP) as folder:
                result=self.run_collection(folder,width)
                report=json.loads((result/'result.json').read_text(encoding='utf-8'))
                self.assertEqual(report['returned'],10001)
                self.assertEqual(report['selected'],10001)
                starts=[int(urllib.parse.parse_qs(urllib.parse.urlsplit(p['url']).query)['startIndex'][0]) for p in report['pages']]
                self.assertEqual(starts,[0,5000,10000])
                hashes.append([hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted((result/'selection').glob('*.geojson'))])
        self.assertEqual(*hashes)

    def test_duplicate_id_prevents_complete_delivery(self):
        with tempfile.TemporaryDirectory(dir=TEST_TMP) as folder:
            result=self.run_collection(folder,4,duplicate=True)
            self.assertFalse((result/'result.json').exists())
            error=json.loads((result/'echec.json').read_text(encoding='utf-8'))
            self.assertIn('deux fois',error['error'])

    def test_pacage_prevents_raw_delivery(self):
        with tempfile.TemporaryDirectory(dir=TEST_TMP) as folder:
            result=self.run_collection(folder,1,personal=True)
            self.assertFalse((result/'result.json').exists())
            error=json.loads((result/'echec.json').read_text(encoding='utf-8'))
            self.assertIn('personnel',error['error'])

    def test_region_filter_is_sent_instead_of_bbox(self):
        with tempfile.TemporaryDirectory(dir=TEST_TMP) as folder:
            result=self.run_collection(folder,1,filtered=True)
            report=json.loads((result/'result.json').read_text(encoding='utf-8'))
            self.assertIsNone(report['bbox_query'])
            self.assertEqual(report['returned'],10001)

if __name__=='__main__':unittest.main()
