import concurrent.futures
import json
from pathlib import Path
import urllib.request
import xml.etree.ElementTree as ET
R=Path(__file__).resolve().parents[3] / '02_donnees/collecte_regionale'
URLS={
 'ign':'https://data.geopf.fr/wfs/ows?service=WFS&version=2.0.0&request=GetCapabilities',
 'dn':'https://carto.datanormandie.fr/geoserver/wfs?service=WFS&version=2.0.0&request=GetCapabilities',
 'region':'https://geo.api.gouv.fr/regions/28?geometry=contour&format=geojson',
 'admin_licence':'https://www.data.gouv.fr/api/1/datasets/?q=ADMIN%20EXPRESS&page_size=3',
}
def run(kv):
 k,u=kv
 try:
  with urllib.request.urlopen(u,timeout=45) as r: raw=r.read()
  (R/'local'/f'{k}_service.txt').write_bytes(raw)
  if k in ['ign','dn']:
   root=ET.fromstring(raw)
   names=[el.text for ft in root.iter() if ft.tag.endswith('}FeatureType') for el in ft if el.tag.endswith('}Name')]
   (R/'local'/f'{k}_layers.json').write_text(json.dumps(names),encoding='utf-8')
   selected=[n for n in names if any(s in n.lower() for s in ['haie','mos','bocage','boise','srce','natura','znieff','humide','reserv','paysag','rpg.202','ocsge','adminexpress'])]
   print(k,len(raw),len(names),json.dumps(selected),flush=True)
  else:print(k,len(raw),raw[:300].decode('utf-8','replace'),flush=True)
 except Exception as e:print(k,'ERROR',str(e),flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as p:list(p.map(run,URLS.items()))
