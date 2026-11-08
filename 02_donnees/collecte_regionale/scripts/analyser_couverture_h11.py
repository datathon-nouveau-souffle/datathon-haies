"""Mesures de couverture pour comparer les périmètres, sans score écologique."""
import argparse,collections,hashlib,io,json,re,zipfile
from pathlib import Path
import shapefile
from shapely.geometry import shape,mapping
from shapely import STRtree,union_all

ROOT=Path(__file__).resolve().parents[3];META=ROOT/'02_donnees/collecte_regionale'

def zip_features(record):
    archive=ROOT/record['archive']
    assert hashlib.sha256(archive.read_bytes()).hexdigest()==record['archive_sha256']
    features=[]
    with zipfile.ZipFile(archive) as z:
        assert z.testzip() is None
        for name in z.namelist():
            if name.endswith('.geojson'):features.extend(json.loads(z.read(name))['features'])
    return features

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--socle-brut',type=Path,required=True);args=ap.parse_args()
    brut=args.socle_brut.resolve()
    index=json.loads((META/'ARCHIVES_REGIONALES_DANS_SOCLE.json').read_text(encoding='utf-8'))
    natura=next(x for x in index if x['id']=='D22')
    path=brut/'natura/source.zip';assert hashlib.sha256(path.read_bytes()).hexdigest()==natura['sha256']
    with zipfile.ZipFile(path) as z:
        shp=next(n for n in z.namelist() if n.endswith('.shp'));base=shp[:-4]
        reader=shapefile.Reader(shp=io.BytesIO(z.read(shp)),shx=io.BytesIO(z.read(base+'.shx')),dbf=io.BytesIO(z.read(base+'.dbf')),encoding='utf-8')
        matches=[r for r in reader.iterShapeRecords() if r.record.as_dict()['SITECODE']=='FR2502014']
        assert len(matches)==1
        site=shape(matches[0].shape.__geo_interface__);assert site.is_valid
    results={r['id']:r for r in json.loads((META/'wfs_resultats.json').read_text(encoding='utf-8'))}
    communes=zip_features(results['D46_commune']);departements=zip_features(results['D46_departement'])
    department_areas=[]
    for f in departements:
        geom=shape(f['geometry']);intersection=geom.intersection(site)
        department_areas.append({'code':f['properties']['code_insee'],'name':f['properties']['nom_officiel'],'area_km2':geom.area/1e6,'h11_intersection_km2':intersection.area/1e6})
    local=[];polygons=[]
    for f in communes:
        geom=shape(f['geometry'])
        if not geom.intersects(site):continue
        part=geom.intersection(site)
        if part.area<=1:continue
        props=f['properties']
        local.append({'code':props['code_insee'],'name':props['nom_officiel'],'department':props['code_insee_du_departement'],'area_in_h11_km2':part.area/1e6,'part_of_h11_pct':part.area/site.area*100,'layers':{}})
        polygons.append(part)
    tree=STRtree(polygons)
    manifests=json.loads((ROOT/'04_controles/manifest_H11.json').read_text(encoding='utf-8'))
    hashes={r['path'].split('/H11/',1)[1]:r['sha256'] for r in manifests}
    summaries=[]
    for shp in sorted((brut/'H11').rglob('*.shp')):
        for extension in ['.shp','.shx','.dbf','.prj']:
            source=shp.with_suffix(extension)
            assert hashlib.sha256(source.read_bytes()).hexdigest()==hashes[source.relative_to(brut/'H11').as_posix()]
        year=re.search(r'_(1947|2010|2016)_[ls]_',shp.name).group(1)
        kind='bois' if 'zboisees' in shp.name else 'haies'
        key=kind+'_'+year;reader=shapefile.Reader(str(shp),encoding='utf-8')
        summary={'layer':key,'source_objects':len(reader),'source_natures':dict(),'objects_with_positive_measure_in_site':0}
        natures=collections.Counter();woods=[];length=0.
        for record in reader.iterShapeRecords():
            props=record.record.as_dict()
            if kind=='haies':
                nature=props.get('Nature');natures[nature]+=1
                assert nature in {'haie','CR','ZB','zb'}
                if nature!='haie':continue
            geom=shape(record.shape.__geo_interface__)
            if not geom.intersects(site):continue
            clipped=geom.intersection(site)
            measure=clipped.length if kind=='haies' else clipped.area
            if measure<=1e-8:continue
            summary['objects_with_positive_measure_in_site']+=1
            if kind=='haies':length+=measure
            else:woods.append(clipped)
            for i in tree.query(clipped,predicate='intersects'):
                piece=clipped.intersection(polygons[int(i)])
                value=piece.length if kind=='haies' else piece.area
                if value<=1e-8:continue
                row=local[int(i)]['layers'].setdefault(key,{'objects':0,'measure':0.})
                row['objects']+=1;row['measure']+=value
        summary['source_natures']=dict(natures)
        summary['measure_unit']='m' if kind=='haies' else 'm2'
        summary['measure_in_site']=length if kind=='haies' else float(union_all(woods).area)
        summaries.append(summary)
        print(key,summary['objects_with_positive_measure_in_site'],summary['measure_in_site'],flush=True)
    report={'site':'FR2502014','site_area_km2':site.area/1e6,'site_bbox_2154':list(site.bounds),'site_bbox_width_km':(site.bounds[2]-site.bounds[0])/1000,'site_bbox_height_km':(site.bounds[3]-site.bounds[1])/1000,
            'department_areas':department_areas,'communes_with_more_than_1m2_in_site':len(local),'communes':sorted(local,key=lambda r:r['code']),
            'h11_layers':summaries,'method':'Intersection métrique EPSG:2154. Haies : Nature=haie seulement ; CR/ZB/zb conservés dans les décomptes source mais exclus du linéaire haie. Bois : surface unionnée pour le site. Une présence ne prouve pas une couverture exhaustive. Comptages communaux non additifs si un objet traverse une limite.',
            'limits':'Aucun graphe, score, appariement temporel ou classement écologique ; aucune précision biologique déduite des nombres. Surfaces communales de bois additionnées par objet, non unionnées : ne pas les interpréter comme une couverture nette.',
            'sources':{'natura_sha256':natura['sha256'],'admin_commune_sha256':results['D46_commune']['archive_sha256'],'admin_department_sha256':results['D46_departement']['archive_sha256'],'h11_manifest':'../../04_controles/manifest_H11.json'}}
    (META/'COUVERTURE_CANDIDAT_H11.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    geo={'type':'FeatureCollection','crs':{'type':'name','properties':{'name':'EPSG:2154'}},'features':[{'type':'Feature','properties':{'sitecode':'FR2502014','scope':'Périmètre officiel Natura 2000, candidat MVP ; ne prouve pas l’exhaustivité des inventaires'},'geometry':mapping(site)}]}
    (META/'CANDIDAT_H11_2154.geojson').write_text(json.dumps(geo,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    print('SITE',site.area/1e6,'km2 ; communes',len(local),'departements',[(r['code'],r['h11_intersection_km2']) for r in department_areas],flush=True)

if __name__=='__main__':main()
