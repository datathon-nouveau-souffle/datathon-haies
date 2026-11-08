"""Collecte paginée, reprenable et contrôlée des couches régionales.

Requêtes sur une enveloppe couvrant la Normandie ; objets intersectant son
contour officiel conservés entiers dans les extraits. Les réponses brutes
compressées restent locales. Aucun seuil biologique ni simplification.
"""
import argparse
import concurrent.futures
from datetime import datetime, timezone
import gzip
import hashlib
import json
from pathlib import Path
import time
import urllib.parse
import urllib.request
import zipfile
from shapely.geometry import shape
from shapely.prepared import prep

ROOT=Path(__file__).resolve().parents[3]
META=ROOT/'02_donnees/collecte_regionale'
LOCAL=META/'local'

def get(url,timeout=120):
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Datathon-collecte/1.0','Accept-Encoding':'gzip'}),timeout=timeout) as r:
                raw=r.read()
                if r.headers.get('Content-Encoding')=='gzip':raw=gzip.decompress(raw)
            return raw,json.loads(raw)
        except Exception:
            if attempt==2:raise
            time.sleep(attempt+1)

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--workers',type=int,default=5);ap.add_argument('--only',nargs='*');ap.add_argument('--prefetch',type=int,default=1);args=ap.parse_args()
    if not 1<=args.prefetch<=4:ap.error('--prefetch doit être entre 1 et 4')
    jobs=json.loads((META/'wfs_jobs.json').read_text(encoding='utf-8'))
    region=json.loads((META/'normandie_2154.geojson').read_text(encoding='utf-8'))
    polygon=shape(region['features'][0]['geometry']);region_prepared=prep(polygon)
    bbox=','.join(str(x) for x in polygon.bounds)+',EPSG:2154'
    if args.only:jobs=[j for j in jobs if j['id'] in args.only]
    def collect(job):
        key=job['id'];folder=LOCAL/'wfs'/key;folder.mkdir(parents=True,exist_ok=True)
        complete=folder/'result.json'
        if complete.exists():
            previous=json.loads(complete.read_text(encoding='utf-8'))
            archive=ROOT/previous['archive']
            assert hashlib.sha256(archive.read_bytes()).hexdigest()==previous['archive_sha256']
            print(key,'déjà complet',previous['selected'],flush=True)
            return previous
        result={**job,'status':'en cours','bbox_query':None if job.get('whole_layer') or job.get('cql_filter') else bbox,
                'crs':'EPSG:2154','pages':[],'selected':0,'returned':0,'invalid_geometries':0,
                'empty_geometries':0,'missing_geometries':0,'property_fields':set(),
                'scope':'Objets entiers intersectant le contour ADMIN EXPRESS COG 2026 de Normandie ; pas un découpage à la frontière.'}
        ids=set();start=0;matched=None;failed=False
        output=folder/'selection';output.mkdir(exist_ok=True)
        def read_page(offset):
                params=dict(service='WFS',version='2.0.0',request='GetFeature',typenames=job['layer'],
                            srsName='EPSG:2154',outputFormat='application/json',count=5000,startIndex=offset)
                if job.get('cql_filter'):params['CQL_FILTER']=job['cql_filter']
                elif not job.get('whole_layer'):params['bbox']=bbox
                url=job['service']+'?'+urllib.parse.urlencode(params)
                page=folder/f'page_{offset:09d}.geojson.gz';receipt=page.with_suffix('.receipt.json')
                if page.exists() and receipt.exists():
                    raw=gzip.decompress(page.read_bytes());data=json.loads(raw)
                    provenance=json.loads(receipt.read_text(encoding='utf-8'))
                    assert hashlib.sha256(raw).hexdigest()==provenance['raw_sha256']
                else:
                    raw,data=get(url)
                    if data.get('type')!='FeatureCollection':raise ValueError('Réponse non FeatureCollection')
                    temporary=page.with_suffix('.tmp');temporary.write_bytes(gzip.compress(raw,mtime=0));temporary.replace(page)
                    provenance={'url':url,'received_utc':datetime.now(timezone.utc).isoformat(),'raw_sha256':hashlib.sha256(raw).hexdigest()}
                    temporary=receipt.with_suffix('.tmp');temporary.write_text(json.dumps(provenance,indent=2),encoding='utf-8');temporary.replace(receipt)
                return raw,data,provenance
        readers=concurrent.futures.ThreadPoolExecutor(max_workers=args.prefetch)
        pending={}
        try:
            while True:
                future=pending.pop(start,None)
                raw,data,provenance=future.result() if future is not None else read_page(start)
                crs=((data.get('crs') or {}).get('properties') or {}).get('name','')
                if '2154' not in crs:raise ValueError('Projection de réponse non confirmée : '+crs)
                features=data['features'];current=data.get('numberMatched')
                if matched is None:matched=int(current) if str(current).isdigit() else None
                elif str(current).isdigit() and int(current)!=matched:raise ValueError('Total serveur change pendant la pagination')
                if matched is not None and len(features)==5000:
                    for offset in range(start+5000,min(matched,start+5000*(args.prefetch+1)),5000):
                        if offset not in pending:pending[offset]=readers.submit(read_page,offset)
                selected=[]
                for feature in features:
                    uid=feature.get('id')
                    if uid is None:raise ValueError('Identifiant source absent')
                    if uid in ids:raise ValueError('Identifiant reçu deux fois : pagination instable')
                    ids.add(uid)
                    props=feature.get('properties') or {}
                    result['property_fields'].update(props)
                    if any(any(word in p.lower() for word in ['observateur','email','courriel','proprietaire','nom_exploitant','pacage']) for p in props):
                        raise ValueError('Attribut personnel possible : revue requise avant publication')
                    if feature.get('geometry') is None:
                        result['missing_geometries']+=1;continue
                    geom=shape(feature['geometry'])
                    if geom.is_empty:result['empty_geometries']+=1;continue
                    if not geom.is_valid:result['invalid_geometries']+=1
                    # No repair of received geometries, no attribute modifications.
                    if region_prepared.intersects(geom):selected.append(feature)
                result['returned']+=len(features);result['selected']+=len(selected)
                page_obj={'type':'FeatureCollection','crs':{'type':'name','properties':{'name':'EPSG:2154'}},'features':selected}
                export=output/f'page_{start:09d}.geojson'
                export.write_text(json.dumps(page_obj,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
                result['pages'].append(dict(provenance,returned=len(features),selected=len(selected),
                                            selection_sha256=hashlib.sha256(export.read_bytes()).hexdigest()))
                print(key,'page',start,'reçus',len(features),'total',result['returned'],'/',matched,flush=True)
                if matched is not None and result['returned']>=matched:break
                if len(features)<5000:break
                start+=len(features)
            if matched is not None and result['returned']!=matched:raise ValueError('Pagination incomplète')
            if not result['selected']:raise ValueError('Aucun objet normand : vérifier la couverture')
            result['matched']=matched;result['status']='complet'
            result['property_fields']=sorted(result['property_fields'])
            outdir=LOCAL/'livraisons';outdir.mkdir(exist_ok=True)
            archive=outdir/f'{key}_normandie_20261108.zip'
            with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
                for p in sorted(output.glob('*.geojson')):z.write(p,p.name)
                z.writestr('PROVENANCE.json',json.dumps(result,ensure_ascii=False,indent=2))
            with zipfile.ZipFile(archive) as z:assert z.testzip() is None
            result['archive']=archive.relative_to(ROOT).as_posix()
            result['archive_bytes']=archive.stat().st_size
            result['archive_sha256']=hashlib.sha256(archive.read_bytes()).hexdigest()
            complete.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
            print(key,'COMPLET',result['selected'],'objets',result['archive_bytes'],'octets',flush=True)
        except Exception as error:
            result['status']='échec';result['error']=str(error);result['property_fields']=sorted(result['property_fields'])
            (folder/'echec.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
            print(key,'ECHEC',str(error),flush=True)
        finally:
            readers.shutdown(wait=True,cancel_futures=True)
        return result
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        results=list(pool.map(collect,jobs))
    # Per-layer checkpoints are authoritative when several bounded invocations run.
    allresults=[json.loads(p.read_text(encoding='utf-8')) for p in (LOCAL/'wfs').glob('*/result.json')]
    (META/'wfs_resultats.json').write_text(json.dumps(allresults,ensure_ascii=False,indent=2),encoding='utf-8')

if __name__=='__main__':main()
