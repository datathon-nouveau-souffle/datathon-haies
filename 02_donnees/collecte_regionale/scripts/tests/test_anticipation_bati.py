"""Contrôles fictifs des caches anticipés, sans requête réseau."""
import gzip,hashlib,importlib.util,json,sys,tempfile,unittest
from pathlib import Path
from unittest.mock import Mock

SCRIPT=Path(__file__).resolve().parents[1]/'anticiper_pages_bati.py'
TEST_TMP=SCRIPT.parent.parent/'local/test_runs';TEST_TMP.mkdir(parents=True,exist_ok=True)

def module_with(get):
    spec=importlib.util.spec_from_file_location('anticipation_test',SCRIPT)
    module=importlib.util.module_from_spec(spec)
    previous=list(sys.path);sys.path.insert(0,str(SCRIPT.parent))
    try:spec.loader.exec_module(module)
    finally:sys.path[:]=previous
    module.get=get
    return module

class AnticipationTests(unittest.TestCase):
    def test_distant_page_has_matching_hash_and_no_delivery(self):
        obj={'type':'FeatureCollection','numberMatched':105000,'crs':{'properties':{'name':'EPSG:2154'}},'features':[{'id':str(i)} for i in range(5000)]}
        raw=json.dumps(obj).encode();get=Mock(return_value=(raw,obj));module=module_with(get)
        with tempfile.TemporaryDirectory(dir=TEST_TMP) as temp:
            folder=Path(temp)
            module.receive(100000,{'layer':'test','service':'https://example.invalid'},folder,'0,0,10,10,EPSG:2154',105000)
            page=folder/'page_000100000.geojson.gz';receipt=page.with_suffix('.receipt.json')
            self.assertEqual(gzip.decompress(page.read_bytes()),raw)
            self.assertEqual(json.loads(receipt.read_text())['raw_sha256'],hashlib.sha256(raw).hexdigest())
            self.assertFalse((folder/'result.json').exists())
            module.receive(100000,{'layer':'test','service':'https://example.invalid'},folder,'bbox',105000)
            self.assertEqual(get.call_count,1)

    def test_near_active_collector_is_not_requested(self):
        get=Mock(side_effect=AssertionError('Ne doit pas télécharger'));module=module_with(get)
        with tempfile.TemporaryDirectory(dir=TEST_TMP) as temp:
            folder=Path(temp);(folder/'selection').mkdir()
            (folder/'selection/page_000050000.geojson').write_text('{}')
            module.receive(100000,{'layer':'test','service':'https://example.invalid'},folder,'bbox',105000)
            get.assert_not_called()
            self.assertFalse(list(folder.glob('*.gz')))

if __name__=='__main__':unittest.main()
