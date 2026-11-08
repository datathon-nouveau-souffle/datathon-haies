"""D45 : séries agrégées par code postal, extrait normand sans imputation.

Le filtre porte sur le code postal de l'acheteur, pas sur la parcelle traitée.
Les fichiers nationaux originaux restent locaux, leurs empreintes sont publiées.
"""
import argparse,concurrent.futures,csv,gzip,hashlib,io,json,re,urllib.request
from pathlib import Path
from datetime import datetime,timezone
ROOT=Path(__file__).resolve().parents[3];META=ROOT/'02_donnees/collecte_regionale';LOCAL=META/'local/bnvd';LOCAL.mkdir(parents=True,exist_ok=True)
info=json.loads((META/'fiches/achats-de-pesticides-par-code-postal.json').read_text(encoding='utf-8'));assert info['licence']=='lov2'
resources=[r for r in info['resources'] if re.search(r'ACHAT_CP_SUBSTANCE_20\d\d\.csv\.gz$',r['title'])]
ap=argparse.ArgumentParser();ap.add_argument('--only',nargs='*',type=int);args=ap.parse_args()
if args.only:resources=[r for r in resources if int(re.search(r'(20\d\d)\.csv',r['title']).group(1)) in args.only]
def acquire(r):
 year=int(re.search(r'(20\d\d)\.csv',r['title']).group(1));report={'id':'D45','year':year,'source_url':r['url'],'licence':'lov2','fiche':info['page'],'status':'non reçu'}
 try:
  source=LOCAL/r['title']
  if source.exists():raw=source.read_bytes()
  else:
   with urllib.request.urlopen(r['url'],timeout=120) as response:raw=response.read()
   assert raw.startswith(b'\x1f\x8b');source.write_bytes(raw)
  text=gzip.decompress(raw).decode('utf-8-sig');dialect=csv.Sniffer().sniff(text[:20000],delimiters=';,\t');reader=csv.DictReader(io.StringIO(text),dialect=dialect)
  fields=reader.fieldnames;assert fields
  assert not any(any(w in c.lower() for w in ['raison_sociale','siret','siren','nom_acheteur','nom_distributeur','observateur','email']) for c in fields)
  postal=next(c for c in fields if 'postal' in c.lower() and 'acheteur' in c.lower())
  buffer=io.StringIO(newline='');writer=csv.DictWriter(buffer,fieldnames=fields,delimiter=';');writer.writeheader()
  total=selected=unknown=0
  for row in reader:
   total+=1;code=(row[postal] or '').strip()
   if not re.fullmatch(r'\d{5}',code):unknown+=1;continue
   if code[:2] in {'14','27','50','61','76'}:writer.writerow(row);selected+=1
  assert selected,'Aucune ligne normande : vérifier la définition du code postal'
  out=ROOT/'02_donnees/processed/D45';out.mkdir(exist_ok=True)
  path=out/f'achats_substances_cp_normandie_{year}.csv.gz';path.write_bytes(gzip.compress(buffer.getvalue().encode('utf-8'),mtime=0))
  report.update(status='reçu et extrait',source_bytes=len(raw),source_sha256=hashlib.sha256(raw).hexdigest(),source_rows=total,
   rows=selected,source_rows_unknown_postal=unknown,file=path.relative_to(ROOT).as_posix(),bytes=path.stat().st_size,
   sha256=hashlib.sha256(path.read_bytes()).hexdigest(),fields=fields,postal_field=postal,checked_utc=datetime.now(timezone.utc).isoformat(),
   transformation='Conservation des lignes dont le code postal acheteur a cinq chiffres et commence par 14,27,50,61,76. Valeurs, masques et colonnes conservés ; CSV réécrit en UTF-8, séparateur point-virgule, gzip.',
   limits='Achats localisés par code postal agrégé, pas lieux ni quantités d’application agricole mesurés. Code postal et frontière administrative peuvent différer ; aucune causalité avec les haies/biodiversité déduite.')
 except Exception as e:report['error']=str(e)
 print('D45',year,report['status'],report.get('rows'),report.get('error'),flush=True);return report
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:reports=list(pool.map(acquire,resources))
existing=META/'D45_RECEPTION.json'
if args.only and existing.exists():
 old=json.loads(existing.read_text(encoding='utf-8'));years={r['year'] for r in reports};reports+= [r for r in old if r['year'] not in years]
 reports.sort(key=lambda r:r['year'])
(META/'D45_RECEPTION.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2),encoding='utf-8')
