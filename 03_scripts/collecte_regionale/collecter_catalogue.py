"""Catalogue régional : lecture des fiches officielles, sans exécuter de contenu reçu."""
import concurrent.futures
import hashlib
import json
from pathlib import Path
import re
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parents[2] / '02_donnees/collecte_regionale'
LOCAL = ROOT / 'local'
LOCAL.mkdir(exist_ok=True)

def get(url, timeout=35):
    req = urllib.request.Request(url, headers={'User-Agent': 'Datathon-Normandie-collecte/1.0'})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read(), response.url

def api(slug):
    url = 'https://www.data.gouv.fr/api/1/datasets/' + urllib.parse.quote(slug, safe='') + '/'
    try:
        raw, final = get(url)
        obj = json.loads(raw)
        (LOCAL / (hashlib.sha256(url.encode()).hexdigest() + '.json')).write_bytes(raw)
        # The complete metadata can contain contact names/emails: keep it local.
        record = {'id': obj['id'], 'title': obj['title'], 'page': obj.get('page'),
                  'licence': obj.get('license'), 'producer': (obj.get('organization') or {}).get('name'),
                  'metadata_url': final, 'metadata_sha256': hashlib.sha256(raw).hexdigest(),
                  'consulted_utc': datetime.now(timezone.utc).isoformat(),
                  'resources': [{k: r.get(k) for k in ['id','title','url','format','filesize','last_modified','type']}
                                for r in obj.get('resources', [])]}
        return slug, record
    except Exception as error:
        return slug, {'error': str(error)}

def main():
    text = (ROOT.parent/'DATATHON_2026_LISTE_DONNEES_A_TELECHARGER.md').read_text(encoding='utf-8')
    entries = []
    for line in text.splitlines():
        if not re.match(r'\| D\d{2} \|', line):
            continue
        cells = line.split('|')
        entries.append({'id': cells[1].strip(), 'name': cells[2].strip(),
                        'links': re.findall(r'https?://[^\s·)]+', cells[3]),
                        'initial_licence': cells[4].strip(), 'status': 'à instruire'})
    slugs = set()
    for e in entries:
        for link in e['links']:
            m = re.search(r'data\.gouv\.fr/(?:en/)?datasets/([^/]+)', link)
            if m: slugs.add(m[1])
    slugs.update(['bd-topo-r', 'natura-2000-directive-habitats-zsc-sic-psic-normandie',
                  'carte-de-synthese-des-habitats-dans-les-sites-natura-2000-de-normandie-occidentale-14-50-61-version-20260325',
                  'grain-bocager-5m-4-classes-2020-calvados-normandie',
                  'grain-bocager-5m-4-classes-2022-manche-normandie'])
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        records = dict(pool.map(api, sorted(slugs)))
    (ROOT/'fiches').mkdir(exist_ok=True)
    for slug, data in records.items():
        (ROOT/'fiches'/f'{slug}.json').write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
    (ROOT/'catalogue.json').write_text(json.dumps(entries, ensure_ascii=False, indent=2), encoding='utf-8')
    for slug, data in records.items():
        print(json.dumps({'slug':slug,'title':data.get('title'),'licence':data.get('licence'),
                          'resources':len(data.get('resources',[])),'error':data.get('error')},ensure_ascii=False),flush=True)

if __name__ == '__main__':
    main()
