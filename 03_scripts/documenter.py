from pathlib import Path
import json,hashlib,datetime
import geopandas as gpd
R=Path(__file__).resolve().parents[1]; records=[]
for p in sorted((R/'02_donnees/brut').rglob('manifest.json')):
 value=json.loads(p.read_text());records.append({'manifest':str(p.relative_to(R)),'details':value})
(R/'02_donnees/registre_telechargements.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
stamp=datetime.datetime.now(datetime.timezone.utc).isoformat()
lines=['# État des couches préparées','', f'Inventaire généré à {stamp} (UTC). Coordonnées EPSG:2154, unités mètres. Les effectifs portent sur des objets, pas des haies écologiquement indépendantes.','', '| Couche | Objets | Invalides | Champs |','|---|---:|---:|---|']
dictionary=['# Dictionnaire des champs observés','', 'Types et taux de valeurs manquantes : audit descriptif, pas interprétation écologique. source_uid identifie un objet dans cette extraction figée ; ne pas le joindre entre millésimes.','']
for p in sorted((R/'02_donnees/preparees').glob('*.gpkg')):
 g=gpd.read_file(p);lines.append(f'| {p.name} | {len(g)} | {int((~g.is_valid).sum())} | {len(g.columns)} |')
 dictionary+=['## '+p.stem,'','| Champ | Type | Valeurs manquantes |','|---|---|---:|']
 for c in g.columns:
  if c!='geometry':dictionary.append(f'| {c} | {g[c].dtype} | {int(g[c].isna().sum())} |')
 dictionary+=['']
(R/'04_controles/SYNTHESE.md').write_text('\n'.join(lines))
(R/'02_donnees/DICTIONNAIRE.md').write_text('\n'.join(dictionary))
print('\n'.join(lines))
