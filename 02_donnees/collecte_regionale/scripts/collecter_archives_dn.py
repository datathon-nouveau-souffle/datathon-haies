"""Accès SHAPE-ZIP annoncé par le WFS officiel, vérifié contre resultType=hits.

Permet de recevoir les couches départementales en une archive, lorsque le
serveur le permet. Aucun fichier n'est annoncé complet sans égalité des comptes.
"""
import argparse,concurrent.futures,hashlib,io,json,struct,urllib.parse,urllib.request,zipfile
from datetime import datetime,timezone
from pathlib import Path

ROOT=Path(__file__).resolve().parents[3];META=ROOT/'02_donnees/collecte_regionale';LOCAL=META/'local'

def fetch(url,timeout=240):
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Datathon-collecte/1.0'}),timeout=timeout) as r:return r.read()

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--only',nargs='*');ap.add_argument('--workers',type=int,default=2);args=ap.parse_args()
    jobs=[j for j in json.loads((META/'wfs_jobs.json').read_text(encoding='utf-8')) if j.get('whole_layer')]
    if args.only:jobs=[j for j in jobs if j['id'] in args.only]
    def collect(j):
        key=j['id'];folder=LOCAL/'wfs'/key;folder.mkdir(parents=True,exist_ok=True)
        if (folder/'result.json').exists():print(key,'déjà complet',flush=True);return
        result={**j,'status':'en cours'}
        try:
            params=dict(service='WFS',version='2.0.0',request='GetFeature',typenames=j['layer'],resultType='hits')
            hiturl=j['service']+'?'+urllib.parse.urlencode(params)
            import xml.etree.ElementTree as ET
            hits=ET.fromstring(fetch(hiturl));expected=int(hits.attrib['numberMatched'])
            params.pop('resultType');params.update(srsName='EPSG:2154',outputFormat='SHAPE-ZIP',count=expected)
            url=j['service']+'?'+urllib.parse.urlencode(params)
            print(key,'ARCHIVE démarrée',expected,'objets',flush=True)
            received=folder/'archive_recue.zip'
            receipt=folder/'archive_recue.receipt.json'
            if received.exists() and receipt.exists():
                raw=received.read_bytes()
                previous=json.loads(receipt.read_text(encoding='utf-8'))
                assert previous['url']==url and hashlib.sha256(raw).hexdigest()==previous['sha256']
            else:
                raw=fetch(url)
                received.write_bytes(raw)
                receipt.write_text(json.dumps({'url':url,'sha256':hashlib.sha256(raw).hexdigest()},indent=2),encoding='utf-8')
            counts=0;fields=set();missing=0;bounds=[]
            with zipfile.ZipFile(io.BytesIO(raw)) as z:
                assert z.testzip() is None
                shps=[n for n in z.namelist() if n.lower().endswith('.shp')]
                assert shps
                for shp in shps:
                    base=shp[:-4]
                    prj=z.read(base+'.prj').decode('utf-8','replace')
                    assert ('Lambert' in prj or 'LAMBERT' in prj) and '93' in prj, 'Projection Lambert-93 non confirmée'
                    shp_raw=z.read(shp);shx_raw=z.read(base+'.shx');dbf_raw=z.read(base+'.dbf')
                    dbf_count=struct.unpack_from('<I',dbf_raw,4)[0]
                    shx_count=(len(shx_raw)-100)//8
                    assert dbf_count==shx_count,'Comptes SHX et DBF différents'
                    counts+=dbf_count
                    header_length=struct.unpack_from('<H',dbf_raw,8)[0]
                    for pos in range(32,header_length-1,32):
                        fields.add(dbf_raw[pos:pos+11].split(b'\0')[0].decode('ascii','replace'))
                    bounds.append(struct.unpack_from('<4d',shp_raw,36))
                    for f in fields:
                        assert not any(s in f.lower() for s in ['observateur','email','courriel','propriet','exploitant']), 'Attribut personnel à examiner'
                    for offset,_length in struct.iter_unpack('>ii',shx_raw[100:]):
                        missing+=struct.unpack_from('<i',shp_raw,offset*2+8)[0]==0
            assert counts==expected,f'Réponse partielle : {counts}/{expected}'
            out=LOCAL/'livraisons'/f'{key}_departement_complet_20261108.zip';out.parent.mkdir(exist_ok=True)
            out.write_bytes(raw)
            result.update(status='complet',matched=expected,returned=counts,selected=counts-missing,
                          invalid_geometries=None,empty_geometries=None,missing_geometries=missing,
                          geometry_validation='non effectuée : acquisition brute contrôlée par CRC, PRJ, comptes SHX/DBF et types nuls ; aucun contrôle de topologie',
                          source_bounds=bounds,identifier_uniqueness_check='non vérifiée dans cette archive brute',
                          property_fields=sorted(fields),crs='EPSG:2154',scope='Couche départementale complète reçue en SHAPE-ZIP ; géométries et attributs conservés, pas de filtre régional supplémentaire.',
                          url=url,hits_url=hiturl,received_utc=datetime.now(timezone.utc).isoformat(),
                          archive=out.relative_to(ROOT).as_posix(),archive_bytes=len(raw),archive_sha256=hashlib.sha256(raw).hexdigest(),
                          archive_crc='OK',feature_count_check='égalité avec numberMatched du WFS hits',pages=[])
            (folder/'result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
            print(key,'ARCHIVE COMPLETE',counts,len(raw),'octets',flush=True)
        except Exception as e:
            result.update(status='échec',error=str(e))
            (folder/'echec_archive.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
            print(key,'ARCHIVE ECHEC',str(e),flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:list(pool.map(collect,jobs))

if __name__=='__main__':main()
