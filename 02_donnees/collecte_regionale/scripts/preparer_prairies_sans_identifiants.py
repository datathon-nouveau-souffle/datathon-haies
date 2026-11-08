"""Copie dérivée des prairies : géométries intactes, attributs limités aux cultures.

L'original contenant PACAGE reste exclusivement dans le dossier local ignoré.
"""
import hashlib,json,zipfile
from pathlib import Path

ROOT=Path(__file__).resolve().parents[3]
META=ROOT/'02_donnees/collecte_regionale'
FOLDER=META/'local/wfs/D18_prairies_2024'
KEEP={'code_cultu','cat_cult_p','culture_d1','culture_d2','bio','cond_bio','couv_foret','elig_iae'}

def main():
    record=json.loads((FOLDER/'result_identifiants_a_revoir.json').read_text(encoding='utf-8'))
    output=FOLDER/'sans_identifiants';output.mkdir(exist_ok=True)
    count=0;fields=set();pages=[]
    for source,receipt in zip(sorted((FOLDER/'selection').glob('*.geojson')),record['pages'],strict=True):
        raw=source.read_bytes();assert hashlib.sha256(raw).hexdigest()==receipt['selection_sha256']
        obj=json.loads(raw)
        for feature in obj['features']:
            count+=1
            feature['id']=f'D18_PP2024_{count:09d}'
            feature['properties']={k:v for k,v in feature['properties'].items() if k in KEEP}
            fields.update(feature['properties'])
        exported=output/source.name
        exported.write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
        page=dict(receipt)
        page['source_selection_sha256']=page.pop('selection_sha256')
        page['selection_sha256']=hashlib.sha256(exported.read_bytes()).hexdigest()
        pages.append(page)
    assert count==record['selected']
    assert fields<=KEEP
    record.update(pages=pages,property_fields=sorted(fields),
        transformation='Copie dérivée : seuls les huit champs de cultures/bio/couverture/éligibilité listés sont conservés ; identifiants source remplacés par un numéro séquentiel propre à cette livraison. PACAGE, îlot, parcelle, IUP et autres champs exclus. Géométries inchangées. Original conservé localement et non diffusé.',
        allowed_property_fields=sorted(KEEP),original_currently_published=False)
    record['source_original_archive_sha256']=record.pop('archive_sha256')
    record['source_original_archive_bytes']=record.pop('archive_bytes')
    record.pop('archive')
    archive=META/'local/livraisons/D18_prairies_2024_normandie_sans_identifiants_20261108.zip'
    with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for p in sorted(output.glob('*.geojson')):z.write(p,p.name)
        z.writestr('PROVENANCE.json',json.dumps(record,ensure_ascii=False,indent=2))
    with zipfile.ZipFile(archive) as z:assert z.testzip() is None
    record.update(archive=archive.relative_to(ROOT).as_posix(),archive_bytes=archive.stat().st_size,archive_sha256=hashlib.sha256(archive.read_bytes()).hexdigest())
    (FOLDER/'result.json').write_text(json.dumps(record,ensure_ascii=False,indent=2),encoding='utf-8')
    review=json.loads((META/'D18_REVUE_CHAMPS.json').read_text(encoding='utf-8'))
    review.update(status='copie dérivée sans identifiants préparée',next='Publier uniquement le ZIP sans_identifiants ; original non diffusé.',fields_kept=sorted(fields),selected=count,geometry_changes='aucun')
    (META/'D18_REVUE_CHAMPS.json').write_text(json.dumps(review,ensure_ascii=False,indent=2),encoding='utf-8')
    print('Prairies sans identifiants :',count,'objets,',archive.stat().st_size,'octets, CRC OK')

if __name__=='__main__':main()
