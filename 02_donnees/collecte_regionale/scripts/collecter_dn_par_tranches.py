"""Reçoit de gros MOS par tranches pour éviter les connexions coupées.

Conserve les ZIP sources des tranches dans un ZIP de livraison. Contrôles
d'acquisition : CRC, comptes SHX/DBF, projection et types NULL. La validité
géométrique et l'unicité inter-tranches ne sont pas déclarées validées.
"""
import argparse,concurrent.futures,hashlib,io,json,struct,urllib.parse,urllib.request,zipfile
import xml.etree.ElementTree as ET
from pathlib import Path
from datetime import datetime,timezone
ROOT=Path(__file__).resolve().parents[3];META=ROOT/'02_donnees/collecte_regionale';LOCAL=META/'local'
def receive(url):
 with urllib.request.urlopen(url,timeout=180) as r:return r.read()
def inspect(raw):
 total=nulls=0;fields=set();bounds=[]
 with zipfile.ZipFile(io.BytesIO(raw)) as z:
  assert z.testzip() is None
  for name in z.namelist():
   if not name.endswith('.shp'):continue
   base=name[:-4];shp=z.read(name);shx=z.read(base+'.shx');dbf=z.read(base+'.dbf');prj=z.read(base+'.prj').decode('utf-8','replace')
   assert ('Lambert' in prj or 'LAMBERT' in prj) and '93' in prj
   n=struct.unpack_from('<I',dbf,4)[0];assert n==(len(shx)-100)//8;total+=n
   for pos in range(32,struct.unpack_from('<H',dbf,8)[0]-1,32):fields.add(dbf[pos:pos+11].split(b'\0')[0].decode('ascii','replace'))
   nulls+=sum(struct.unpack_from('<i',shp,offset*2+8)[0]==0 for offset,_ in struct.iter_unpack('>ii',shx[100:]))
   bounds.append(struct.unpack_from('<4d',shp,36))
 assert not any(any(w in f.lower() for w in ['observateur','email','courriel','propriet','exploitant']) for f in fields)
 return total,nulls,fields,bounds
def collect(job):
 key=job['id'];folder=LOCAL/'wfs'/key;folder.mkdir(parents=True,exist_ok=True)
 if (folder/'result.json').exists():print(key,'déjà complet',flush=True);return
 params=dict(service='WFS',version='2.0.0',request='GetFeature',typenames=job['layer'],resultType='hits')
 hits_url=job['service']+'?'+urllib.parse.urlencode(params)
 expected=int(ET.fromstring(receive(hits_url)).attrib['numberMatched'])
 params.pop('resultType');params.update(srsName='EPSG:2154',outputFormat='SHAPE-ZIP')
 partdir=folder/'tranches_zip';partdir.mkdir(exist_ok=True)
 rows=nulls=0;fields=set();bounds=[];parts=[]
 try:
  for start in range(0,expected,50000):
   size=min(50000,expected-start);params.update(startIndex=start,count=size)
   url=job['service']+'?'+urllib.parse.urlencode(params);path=partdir/f'part_{start:09d}.zip';receipt=path.with_suffix('.json')
   if path.exists() and receipt.exists():
    raw=path.read_bytes();old=json.loads(receipt.read_text(encoding='utf-8'));assert old['url']==url and hashlib.sha256(raw).hexdigest()==old['sha256']
   else:
    raw=receive(url);assert raw.startswith(b'PK')
    path.write_bytes(raw);receipt.write_text(json.dumps({'url':url,'sha256':hashlib.sha256(raw).hexdigest(),'received_utc':datetime.now(timezone.utc).isoformat()}),encoding='utf-8')
   n,m,f,b=inspect(raw);assert n==size,f'Archive partielle {n}/{size}'
   rows+=n;nulls+=m;fields.update(f);bounds+=b;parts.append(json.loads(receipt.read_text(encoding='utf-8')))
   print(key,'TRANCHE',start,n,'total',rows,'/',expected,flush=True)
  final_expected=int(ET.fromstring(receive(hits_url)).attrib['numberMatched']);assert final_expected==expected==rows
  result={**job,'status':'complet','matched':rows,'returned':rows,'selected':rows-nulls,'missing_geometries':nulls,'empty_geometries':None,'invalid_geometries':None,
   'geometry_validation':'non effectuée ; CRC, SHX/DBF, PRJ et types NULL contrôlés','identifier_uniqueness_check':'non vérifiée entre tranches',
   'source_bounds':bounds,'property_fields':sorted(fields),'crs':'EPSG:2154','pages':parts,'hits_url':hits_url,
   'scope':'Couche source complète reçue par tranches de 50 000 en SHAPE-ZIP ; pas de sélection régionale supplémentaire. Le ZIP contient les ZIP sources des tranches.'}
  out=LOCAL/'livraisons'/f'{key}_tranches_completes_20261108.zip'
  with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_STORED) as z:
   for p in sorted(partdir.glob('*.zip')):z.write(p,p.name)
   z.writestr('PROVENANCE.json',json.dumps(result,ensure_ascii=False,indent=2))
  with zipfile.ZipFile(out) as z:assert z.testzip() is None
  result.update(archive=out.relative_to(ROOT).as_posix(),archive_bytes=out.stat().st_size,archive_sha256=hashlib.sha256(out.read_bytes()).hexdigest())
  checkpoint=folder/'result.tmp';checkpoint.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8');checkpoint.replace(folder/'result.json')
  print(key,'COMPLET',rows,out.stat().st_size,'octets',flush=True)
 except Exception as e:
  (folder/'echec_tranches.json').write_text(json.dumps({'id':key,'error':str(e),'returned':rows,'matched':expected},indent=2),encoding='utf-8')
  print(key,'ECHEC',str(e),flush=True)
if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--only',nargs='+',required=True);args=ap.parse_args()
 jobs=[j for j in json.loads((META/'wfs_jobs.json').read_text(encoding='utf-8')) if j['id'] in args.only]
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:list(pool.map(collect,jobs))
