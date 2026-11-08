"""Vérifie les codes officiels D46 et leur correspondance au tableau LiDAR reçu."""
import csv,hashlib,json,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3];META=ROOT/'02_donnees/collecte_regionale'

def main():
    results={d['id']:d for d in json.loads((META/'wfs_resultats.json').read_text(encoding='utf-8'))}
    collections={}
    for kind in ['commune','departement']:
        record=results['D46_'+kind];archive=ROOT/record['archive']
        assert hashlib.sha256(archive.read_bytes()).hexdigest()==record['archive_sha256']
        features=[]
        with zipfile.ZipFile(archive) as z:
            assert z.testzip() is None
            for name in z.namelist():
                if name.endswith('.geojson'):features.extend(json.loads(z.read(name))['features'])
        assert len(features)==record['returned']==record['selected']
        assert all(f['properties']['code_insee_de_la_region']=='28' for f in features)
        codes=[f['properties']['code_insee'] for f in features]
        assert len(set(codes))==len(codes)
        collections[kind]=set(codes)
    assert collections['departement']=={'14','27','50','61','76'}
    with (ROOT/'02_donnees/processed/D35_lidar_normandie.csv').open(encoding='utf-8-sig',newline='') as f:
        lidar={r['code_insee'] for r in csv.DictReader(f)}
    report={'id':'D46','communes':len(collections['commune']),'departements':sorted(collections['departement']),
            'all_region_codes':'28','unique_insee_codes':True,'sha256_and_zip_crc':'OK',
            'comparison_to_lidar_table':{'communes_only_admin':sorted(collections['commune']-lidar),'communes_only_lidar':sorted(lidar-collections['commune'])},
            'limit':'La concordance des codes ne valide ni les dates de vol ni les hauteurs LiDAR.'}
    (META/'D46_CONTROLE.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps(report,ensure_ascii=False))

if __name__=='__main__':main()
