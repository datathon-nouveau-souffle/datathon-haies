"""Anticipation bornée des pages distantes du bâti ; le collecteur reste validateur.

Ne modifie ni sélection, ni manifeste de livraison. Ignore les pages proches du
collecteur actif pour éviter de concurrencer ses écritures. Les pages reçues
sont traitées ensuite dans l'ordre par collecter_wfs.py.
"""
import argparse,concurrent.futures,gzip,hashlib,json,urllib.parse
from datetime import datetime,timezone
from pathlib import Path
from shapely.geometry import shape
from collecter_wfs import get

ROOT=Path(__file__).resolve().parents[3];META=ROOT/'02_donnees/collecte_regionale'

def processed_until(folder):
    return max((int(p.stem.split('_')[1])+5000 for p in (folder/'selection').glob('page_*.geojson')),default=0)

def receive(offset,job,folder,bbox,total):
    page=folder/f'page_{offset:09d}.geojson.gz';receipt=page.with_suffix('.receipt.json')
    if page.exists() and receipt.exists():return 'déjà en cache'
    if offset<=processed_until(folder)+50000:return 'proche du collecteur : ignorée'
    params=dict(service='WFS',version='2.0.0',request='GetFeature',typenames=job['layer'],srsName='EPSG:2154',outputFormat='application/json',count=5000,startIndex=offset,bbox=bbox)
    url=job['service']+'?'+urllib.parse.urlencode(params)
    print(offset,'requête démarrée',flush=True)
    raw,data=get(url,timeout=600)
    assert data.get('type')=='FeatureCollection'
    assert int(data['numberMatched'])==total
    assert '2154' in data.get('crs',{}).get('properties',{}).get('name','')
    assert len(data['features'])==min(5000,total-offset)
    if page.exists() and receipt.exists():return 'reçue entre-temps'
    if offset<=processed_until(folder)+50000:return 'collecteur rapproché : ignorée'
    body=page.with_suffix('.warm.tmp');body.write_bytes(gzip.compress(raw,mtime=0));body.replace(page)
    proof={'url':url,'received_utc':datetime.now(timezone.utc).isoformat(),'raw_sha256':hashlib.sha256(raw).hexdigest()}
    tmp=receipt.with_suffix('.warm.tmp');tmp.write_text(json.dumps(proof,indent=2),encoding='utf-8');tmp.replace(receipt)
    return 'reçue et empreinte enregistrée'

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--start',type=int,required=True);ap.add_argument('--workers',type=int,default=4);args=ap.parse_args()
    assert 1<=args.workers<=8 and args.start%5000==0
    job=next(j for j in json.loads((META/'wfs_jobs.json').read_text(encoding='utf-8')) if j['id']=='D03_bati')
    folder=META/'local/wfs/D03_bati'
    assert not (folder/'result.json').exists()
    first=json.loads(gzip.decompress((folder/'page_000000000.geojson.gz').read_bytes()));total=int(first['numberMatched'])
    region=json.loads((META/'normandie_2154.geojson').read_text(encoding='utf-8'))
    bbox=','.join(str(x) for x in shape(region['features'][0]['geometry']).bounds)+',EPSG:2154'
    errors=[]
    def task(offset):
        try:print(offset,receive(offset,job,folder,bbox,total),flush=True)
        except Exception as e:
            errors.append({'offset':offset,'error':str(e)});print(offset,'échec conservé pour reprise normale',str(e),flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:list(pool.map(task,range(args.start,total,5000)))
    (folder/'anticipation_erreurs.json').write_text(json.dumps(errors,ensure_ascii=False,indent=2),encoding='utf-8')
    print('ANTICIPATION TERMINÉE, erreurs',len(errors),'; aucune livraison déclarée complète',flush=True)

if __name__=='__main__':main()
