"""Reçoit les deux CSV régionaux de densité, licences contrôlées séparément."""
import csv,hashlib,io,json,urllib.request
from datetime import datetime,timezone
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3];META=ROOT/'02_donnees/collecte_regionale'
URLS={2016:'https://www.datanormandie.fr/sites/default/files/dataset/cad/80fe4-980b-41b8-a26f-15a173461859/l_haie_hexa1km2_r28_2016_2.csv',
2022:'https://www.datanormandie.fr/sites/default/files/dataset/3b6/11e41-d847-4d07-afee-05e78bc1b4a1/l_haie_hexa1km2_r28_2022.csv'}
LICENCES={2016:'ab4e0cd1-6961-4130-a6bf-fdf96a81650c',2022:'4c2d5dfd-3538-4b7f-8b2a-a481aa5e7386'}
reports=[]
for year,url in URLS.items():
 report={'id':'D11','year':year,'url':url,'licence_fiche':'https://www.datanormandie.fr/visualisation/information/?id='+LICENCES[year],'status':'non reçu'}
 try:
  with urllib.request.urlopen('https://www.datanormandie.fr/d4c/api/datasets/2.0/DATASETID/id='+LICENCES[year],timeout=45) as response:fiche=json.load(response)['result']
  assert fiche['license_id']=='licence-ouverte-v2-etalab';report['licence']=fiche['license_id'];report['title']=fiche['title']
  with urllib.request.urlopen(url,timeout=90) as response:raw=response.read(100*1024*1024+1)
  assert len(raw)<=100*1024*1024,'CSV >100 Mio : livraison séparée à prévoir'
  text=raw.decode('utf-8-sig');assert '<html' not in text[:500].lower()
  dialect=csv.Sniffer().sniff(text[:10000],delimiters=',;\t');reader=csv.DictReader(io.StringIO(text),dialect=dialect)
  fields=reader.fieldnames;assert fields and len(fields)>1
  assert not any(any(k in c.lower() for k in ['observateur','email','courriel','propriet','exploitant']) for c in fields)
  count=sum(1 for _ in reader);assert count>0
  folder=ROOT/'02_donnees/brut/D11';folder.mkdir(exist_ok=True)
  path=folder/f'densite_haies_normandie_{year}.csv';assert not path.exists(),'Ne pas remplacer un original reçu'
  path.write_bytes(raw)
  report.update(status='reçu',file=path.relative_to(ROOT).as_posix(),rows=count,fields=fields,bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),downloaded_utc=datetime.now(timezone.utc).isoformat())
 except Exception as e:report['error']=str(e)
 reports.append(report);print(year,report['status'],report.get('rows'),report.get('error'),flush=True)
(META/'D11_RECEPTION.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2),encoding='utf-8')
