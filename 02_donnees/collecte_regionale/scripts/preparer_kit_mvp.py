"""Petit kit local de sources H11 2016 intactes ; bibliothèque standard seule."""
import argparse,hashlib,json,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3];META=ROOT/'02_donnees/collecte_regionale'

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--socle-brut',type=Path,required=True);args=ap.parse_args()
    h11=args.socle_brut.resolve()/'H11'
    source_manifest=json.loads((ROOT/'04_controles/manifest_H11.json').read_text(encoding='utf-8'))
    expected={x['path']:x for x in source_manifest}
    shapes=sorted(h11.rglob('*2016*.shp'));assert len(shapes)==2
    files=[]
    for directory in [p.parent for p in shapes]:files.extend(p for p in sorted(directory.iterdir()) if p.is_file())
    files.extend(sorted(h11.glob('*.xml')))
    records=[]
    for p in files:
        name='02_donnees/brut/H11/'+p.relative_to(h11).as_posix()
        digest=hashlib.sha256(p.read_bytes()).hexdigest();assert digest==expected[name]['sha256']
        records.append({'path':name,'sha256':digest,'bytes':p.stat().st_size})
    report={'kit':'H11 2016 — sources minimales','state_year':2016,'kind':'sources brutes, pas un graphe ou un résultat biologique',
            'source_delivery':'https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/socle-brut-2026-11-07',
            'source_files':records,'layer_count':2,'source_objects':{'haies_all_Nature_values':18117,'boisements':610},
            'scope':'Fichiers H11 2016 entiers, incluant leur contexte disponible ; limite officielle Natura séparée. Pas de découpe des sources.',
            'transformation':'Sélection de fichiers sans modification de leurs octets ; contour Natura dérivé par sélection SITECODE FR2502014, coordonnées EPSG:2154 conservées.',
            'limits':['Nature haie, CR, ZB et zb distinctes ; choix de réseau à documenter.','État historique 2016 ; aucun état actuel ou effet biologique déduit.','Ne pas couper le graphe aux limites sans analyse des effets de bord.'],
            'licences':[{'source':'H11','licence':'lov2','reference':'https://www.data.gouv.fr/datasets/haies-et-zones-boisees-du-site-natura-2000-fr2502014-bocages-et-vergers-du-sud-pays-dauge-normandie'},
                        {'source':'Contour Natura DREAL','licence':'lov2','reference':'https://www.data.gouv.fr/datasets/natura-2000-directive-habitats-zsc-sic-psic-normandie'}]}
    boundary=META/'CANDIDAT_H11_2154.geojson'
    report['boundary_sha256']=hashlib.sha256(boundary.read_bytes()).hexdigest()
    readme='''# Kit MVP H11 2016\n\nDeux couches sources : haies et boisements de 2016, avec leurs fichiers associés et métadonnées. Les originaux sont intacts et contrôlés par SHA-256. Le contour officiel Natura FR2502014 est fourni séparément en GeoJSON EPSG:2154.\n\nLe fichier haies contient aussi CR/ZB/zb : ne pas assimiler tous les objets à Nature=haie. Ces sources ne sont pas un graphe prêt ni un état actuel du paysage. Conserver le contexte disponible et documenter les choix de réseau.\n\nDREAL Normandie, Licence Ouverte v2, références et empreintes dans PROVENANCE.json. Aucun téléchargement supplémentaire ni logiciel installé par ce kit. Pour le contexte MOS facultatif et les prochaines étapes, voir MVP_REDUIT.md dans le dépôt.\n'''
    archive=META/'local/livraisons/MVP_H11_2016_minimal_sources_20261108.zip';archive.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for p,r in zip(files,records,strict=True):z.writestr(r['path'],p.read_bytes())
        z.writestr('CANDIDAT_H11_2154.geojson',boundary.read_bytes())
        z.writestr('LIRE_MOI.md',readme)
        z.writestr('PROVENANCE.json',json.dumps(report,ensure_ascii=False,indent=2))
    with zipfile.ZipFile(archive) as z:
        assert z.testzip() is None
        for r in records:assert hashlib.sha256(z.read(r['path'])).hexdigest()==r['sha256']
    report.update(archive=archive.relative_to(ROOT).as_posix(),archive_bytes=archive.stat().st_size,archive_sha256=hashlib.sha256(archive.read_bytes()).hexdigest(),zip_crc='OK',source_files_byte_identical=True)
    (META/'SELECTION_MVP.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print('KIT',archive.stat().st_size,'octets ;',len(records),'fichiers source intacts ; SHA/CRC OK')

if __name__=='__main__':main()
