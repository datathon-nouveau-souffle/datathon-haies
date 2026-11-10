"""Relit les fiches officielles sans télécharger ni écraser les données."""
from pathlib import Path
from datetime import datetime,timezone
from concurrent.futures import ThreadPoolExecutor
import requests,json,hashlib,zipfile,xml.etree.ElementTree as ET
R=Path(__file__).resolve().parents[2];D=Path(__file__).resolve().parents[1]/'preuves'
ids=['67373d148cf405ef3cc25368','61489083dc4223219e50cc35','675871b56e60265b46ab3564','61489da4b77d1697d00d2feb','69c4bc6d8820b72611414ff2','67373d198cf405ef3cc25379','68b91c06a974f8b7867243f0','67373dae8cf405ef3cc253eb','67373df08cf405ef3cc25424']
def lire(id):
 u='https://www.data.gouv.fr/api/1/datasets/'+id+'/'
 v={'id':id,'url':u,'date_utc':datetime.now(timezone.utc).isoformat()}
 try:
  r=requests.get(u,timeout=35);v.update(status=r.status_code,final_url=r.url,sha256=hashlib.sha256(r.content).hexdigest());r.raise_for_status()
  j=r.json();(D/('fiche_live_'+id+'.json')).write_text(json.dumps(j,ensure_ascii=False,indent=2))
  v.update(title=j.get('title'),licence=j.get('license'),producer=(j.get('organization') or {}).get('name'),page=j.get('page'),last_modified=j.get('last_modified'),resources=[{k:x.get(k) for k in ['id','title','url','format','last_modified']} for x in j.get('resources',[])])
 except Exception as e:v['error']=str(e)
 return v
with ThreadPoolExecutor(max_workers=5) as ex:out=list(ex.map(lire,ids))
for name,u in [('mos','https://www.datanormandie.fr/visualisation/information/?id=b362594f-cd73-486d-96e5-1c77a88f3c7d'),('odin_tutoriels','https://odin.anbdd.fr/static_pages/tutoriels'),('licence_ouverte','https://www.etalab.gouv.fr/wp-content/uploads/2017/04/ETALAB-Licence-Ouverte-v2.0.pdf')]:
 v={'name':name,'url':u,'date_utc':datetime.now(timezone.utc).isoformat()}
 try:
  r=requests.get(u,timeout=35);v.update(status=r.status_code,final_url=r.url,sha256=hashlib.sha256(r.content).hexdigest());r.raise_for_status();(D/(name+('.pdf' if name=='licence_ouverte' else '.html'))).write_bytes(r.content)
 except Exception as e:v['error']=str(e)
 out.append(v)
(D/'sources_live.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
p=R/'20261012_Données Datathon Normandie 2026_VF.docx'
with zipfile.ZipFile(p) as z:
 tree=ET.fromstring(z.read('word/document.xml'));ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
 text='\n'.join(''.join(e.itertext()) for e in tree.findall('.//w:t',ns))
 (D/'catalogue_organisateurs_texte.txt').write_text(text)
print(json.dumps([{k:x.get(k) for k in ['id','name','status','licence','error']} for x in out],ensure_ascii=False))
