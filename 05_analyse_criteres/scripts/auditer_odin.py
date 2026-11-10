"""Audit agrégé d'un export Chrome autorisé. Aucune coordonnée/identité en sortie."""
from pathlib import Path
import csv,json,hashlib,collections,gzip,os
import geopandas as gpd
from shapely import wkt
R=Path(__file__).resolve().parents[2];O=Path(__file__).resolve().parents[1]
OBS=Path(os.environ.get('HAIES_ODIN_OBSERVATIONS','/Users/rayanramdani/Downloads/synthese_observations_2026-11-10T13_24_57.840Z.csv'))
META=Path(os.environ.get('HAIES_ODIN_METADATA','/Users/rayanramdani/Downloads/synthese_metadata_2026-11-10T13_25_12.683Z.csv'))
csv.field_size_limit(20000000)
with OBS.open(encoding='utf-8-sig') as f:rows=list(csv.DictReader(f,delimiter=';'))
with META.open(encoding='utf-8-sig') as f:meta=list(csv.DictReader(f,delimiter=';'))
assert len(rows)==3875
counts=lambda k:dict(collections.Counter(r[k] for r in rows))
site=gpd.read_file(R/'02_donnees/preparees/site_FR2502014.gpkg',engine='pyogrio').to_crs(4326).geometry.union_all()
types=collections.Counter();invalid=empty=intersects=0
for r in rows:
 try:
  g=wkt.loads(r['geometrie_wkt_4326']);types[g.geom_type]+=1
  invalid+=not g.is_valid;empty+=g.is_empty
  if g.is_valid and not g.is_empty:intersects+=g.intersects(site)
 except Exception:types['non_lisible_ou_absente']+=1
allow=['id_synthese','uuid_perm_sinp','date_debut','date_fin','cd_nom','cd_ref','nom_valide','rang_taxo','regne','group1_inpn','group2_inpn','group3_inpn','classe','niveau_validation','statut_observation','jdd_uuid','jdd_id','precision_geographique','niveau_precision_diffusion','niveau_sensibilite','floutage_dee']
sans_sensibles=[{k:r[k] for k in allow} for r in rows if r['niveau_sensibilite']=='Non sensible - Diffusion précise']
with gzip.open(O/'resultats/odin_gace_attributs_sans_noms_sans_geometrie.json.gz','wt',encoding='utf-8') as f:json.dump(sans_sensibles,f,ensure_ascii=False,separators=(',',':'))
rm={r['jdd_uuid'] for r in meta};ro={r['jdd_uuid'] for r in rows};unknown=ro-rm
out={'source':'ODIN Synthèse via Chrome, compte personnel déjà connecté','filtre':'commune Gacé (61), aucun filtre de date/taxon ; présences ; validations par défaut : non réalisable, probable, certain/très probable, en attente','portee':'Export de contrôle, pas inventaire du pilote ni export des29communes','fichiers':[{'nom':p.name,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'octets':p.stat().st_size} for p in [OBS,META]],'observations':len(rows),'taxons_cd_ref_distincts':len({r['cd_ref'] for r in rows}),'jeux_observations':len(ro),'lignes_metadonnees':len(meta),'jeux_sans_ligne_metadonnees':len(unknown),'observations_sans_ligne_metadonnees':sum(r['jdd_uuid'] in unknown for r in rows),'champs':list(rows[0]),'precision_absente':sum(not r['precision_geographique'] for r in rows),'geometry_types':dict(types),'geometries_invalides':invalid,'geometries_vides':empty,'geometries_intersectant_pilote':intersects,'intersection_signification':'Intersection géométrique uniquement : les polygones peuvent être des communes/mailles, jamais attribution à une haie','distributions':{k:counts(k) for k in ['niveau_sensibilite','niveau_validation','floutage_dee','niveau_precision_diffusion','rang_taxo','statut_observation']},'dates':{'min':min(r['date_debut'] for r in rows if r['date_debut']),'max':max(r['date_debut'] for r in rows if r['date_debut'])},'export_partageable':{'lignes_non_sensibles':len(sans_sensibles),'noms_geometries_commentaires_exclus':True,'usage':'Audit de champs uniquement, aucune note espèces calculée'},'licence':{'document':'https://www.anbdd.fr/charte_odin_v2-2-2/','version':'2.2, octobre2023','sections':'II.2.4 p8; III.1–III.2 p10–11','statut':'conditions lues ; données non sensibles sous Etalab selon charte ; données sensibles exclues de la copie dérivée ; métadonnées manquantes à compléter avant intégration'}}
(O/'resultats/audit_odin.json').write_text(json.dumps(out,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in out.items() if k not in ['champs','distributions']},ensure_ascii=False,indent=2))
