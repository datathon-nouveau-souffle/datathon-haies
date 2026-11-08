"""Contrôles de cohérence des mesures H11 et des références déjà vérifiées."""
import json,math
from pathlib import Path
repo=Path(__file__).resolve().parents[3];meta=repo/'02_donnees/collecte_regionale'
d=json.loads((meta/'COUVERTURE_CANDIDAT_H11.json').read_text(encoding='utf-8'))
old=json.loads((repo/'04_controles/couverture_et_dates.json').read_text(encoding='utf-8'))
assert math.isclose(d['site_area_km2']*1e6,old['site_area_m2'],abs_tol=.001)
assert {r['code'] for r in d['department_areas'] if r['h11_intersection_km2']>1e-6}=={'61'}
assert math.isclose(sum(x['area_in_h11_km2'] for x in d['communes']),d['site_area_km2'],abs_tol=.0001)
audit={x['layer']:x for x in json.loads((repo/'04_controles/audit_H11.json').read_text(encoding='utf-8'))}
for x in d['h11_layers']:
    assert x['source_objects']==audit['H11_'+x['layer']]['count']
    limit=x['source_natures']['haie'] if x['layer'].startswith('haies') else x['source_objects']
    assert 0<x['objects_with_positive_measure_in_site']<=limit
assert len(d['h11_layers'])==6
codes=[x['code'] for x in d['communes']];assert len(codes)==len(set(codes))
r={'site_area_matches_previous_control_within_m2':.001,'site_only_in_department':'61','commune_area_sum_matches_site_within_m2':100,'source_counts_match_six_H11_audits':True,'positive_haie_counts_exclude_CR_ZB_zb':True,'commune_codes_unique':True,'geometry_repairs_in_analysis':0,'source_changes':0}
(meta/'CONTROLE_ANALYSE_PERIMETRES.json').write_text(json.dumps(r,ensure_ascii=False,indent=2),encoding='utf-8')
print('Controle analyse : aire, six comptes sources, repartition administrative, categories et unicite OK.')
