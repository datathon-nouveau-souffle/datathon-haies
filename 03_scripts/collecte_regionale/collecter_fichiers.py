"""Acquisitions régionales depuis les fiches vérifiées. Originaux conservés.

Les données reçues restent dans local/ avant validation et publication.
"""
import concurrent.futures
from datetime import datetime, timezone
import gzip
import hashlib
import io
import json
from pathlib import Path
import urllib.request
import zipfile

R = Path(__file__).resolve().parents[2] / '02_donnees/collecte_regionale'
SOURCES = {
 'D01':'haies-et-zones-boisees-du-site-natura-2000-fr2502014-bocages-et-vergers-du-sud-pays-dauge-normandie',
 'D05':'zones-humides-normandie',
 'D06_14':'grain-bocager-5m-4-classes-2020-calvados-normandie',
 'D06_50':'grain-bocager-5m-4-classes-2022-manche-normandie',
 'D06_61':'grain-bocager-5m-4-classes-2023-orne-normandie',
 'D09':'densite-des-haies-de-normandie-bd-haie-normandie',
 'D20':'carte-de-synthese-des-habitats-dans-les-sites-natura-2000-de-normandie-occidentale-14-50-61-version-20260325',
 'D22':'natura-2000-directive-habitats-zsc-sic-psic-normandie',
 'D24':'srce-reservoirs-de-biodiversite-normandie',
 'D25_BN':'srce-corridors-basse-normandie',
 'D25_HN':'srce-corridors-haute-normandie',
 'D25_eau':'srce-cours-deau-basse-normandie',
 'D27':'perimetres-du-parc-geoparc-normandie-maine',
 'D30':'zones-ramsar-normandie',
 'D32_76':'milieux-predisposes-a-la-presence-de-zones-humides-en-seine-maritime-normandie',
 'D35':'carte-du-lidar-hd-de-lign-par-commune-date-du-vol-et-couverture-en-france',
 'D44':'les-parcs-eoliens-terrestres-representes-par-des-surfaces-normandie-1',
}

def acquire(item):
    key, slug = item
    info = json.loads((R/'fiches'/f'{slug}.json').read_text(encoding='utf-8'))
    report = {'id':key,'fiche':info.get('page'),'licence':info.get('licence'),
              'metadata_file':f'fiches/{slug}.json','status':'non reçu'}
    if info.get('licence') not in {'lov2','fr-lo','cc-by','cc-zero','odc-odbl'}:
        return dict(report, error='Licence non confirmée')
    resources=info['resources']
    if key=='D35': candidates=[r for r in resources if r['format']=='csv']
    elif key=='D27': candidates=[r for r in resources if r['title']=='perimetre-2025.7z']
    else: candidates=[r for r in resources if 'shp' in (r.get('format') or '').lower() or 'shapefile' in (r.get('format') or '').lower()]
    if not candidates:
        return dict(report,error='Pas de fichier vectoriel direct identifié')
    resource=candidates[0]
    url=resource['url']; report['url']=url; report['resource_id']=resource['id']
    suffix='.csv' if key=='D35' else '.7z' if key=='D27' else '.zip'
    folder=R/'local'/'recus'/key;folder.mkdir(parents=True,exist_ok=True)
    target=folder/('source'+suffix)
    try:
        if target.exists():
            raw=target.read_bytes()
            previous=json.loads((folder/'manifest.json').read_text(encoding='utf-8'))
            if hashlib.sha256(raw).hexdigest()!=previous['sha256']: raise ValueError('Fichier existant modifié')
            return previous
        req=urllib.request.Request(url,headers={'User-Agent':'Datathon-Normandie-collecte/1.0'})
        with urllib.request.urlopen(req,timeout=90) as response:
            final=response.url
            raw=response.read(300*1024*1024+1)
        if len(raw)>300*1024*1024: raise ValueError('Fichier >300 Mio : stockage à adapter, pas publié tronqué')
        if suffix=='.zip':
            with zipfile.ZipFile(io.BytesIO(raw)) as z:
                if z.testzip(): raise ValueError('CRC ZIP invalide')
                report['shapefiles']=[n for n in z.namelist() if n.lower().endswith('.shp')]
                if not report['shapefiles']: raise ValueError('Archive sans shapefile')
        elif suffix=='.7z':
            if not raw.startswith(b'7z\xbc\xaf\x27\x1c'): raise ValueError('Signature 7z incorrecte')
        else:
            text=raw.decode('utf-8-sig')
            if '<html' in text[:200].lower() or len(text.splitlines())<2: raise ValueError('Pas un CSV de données')
            report['header']=text.splitlines()[0]
        target.write_bytes(raw)
        report.update(status='reçu',file=str(target.relative_to(R)).replace('\\','/'),
                      final_url=final,bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),
                      downloaded_utc=datetime.now(timezone.utc).isoformat())
        (folder/'manifest.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    except Exception as error:
        report['error']=str(error)
    print(json.dumps({k:report.get(k) for k in ['id','status','bytes','error']},ensure_ascii=True),flush=True)
    return report

if __name__=='__main__':
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        results=list(pool.map(acquire,SOURCES.items()))
    (R/'acquisitions.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
