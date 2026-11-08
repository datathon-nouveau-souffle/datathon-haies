"""Filtre reproductible du tableau communal LiDAR reçu, sans modifier l'original."""
import csv
import hashlib
import json
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
SOURCE=ROOT/'02_donnees/brut/D35/date_acquisition_lidar_france.csv'
TARGET=ROOT/'02_donnees/processed/D35_lidar_normandie.csv'
manifest=json.loads((SOURCE.parent/'manifest.json').read_text(encoding='utf-8'))
assert hashlib.sha256(SOURCE.read_bytes()).hexdigest()==manifest['sha256']
with SOURCE.open(encoding='utf-8-sig',newline='') as f:
    reader=csv.DictReader(f)
    fields=reader.fieldnames
    rows=[row for row in reader if row['code_departement'] in {'14','27','50','61','76'}]
TARGET.parent.mkdir(parents=True,exist_ok=True)
with TARGET.open('w',encoding='utf-8',newline='') as f:
    writer=csv.DictWriter(f,fieldnames=fields)
    writer.writeheader()
    writer.writerows(rows)
expected=json.loads(TARGET.with_suffix('.manifest.json').read_text(encoding='utf-8'))
assert len(rows)==expected['rows']
assert hashlib.sha256(TARGET.read_bytes()).hexdigest()==expected['sha256']
print(len(rows),'communes ; empreinte conforme')
