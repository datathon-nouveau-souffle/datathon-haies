"""Récupération des sources enregistrées, sans écrasement des fichiers reçus.

Par défaut, exige les empreintes du cliché de référence. --actualiser accepte
une nouvelle réponse distante et enregistre ses propres empreintes et dates.
Les services vivants peuvent changer même quand leurs géométries sont identiques.
"""
from pathlib import Path
import argparse, datetime, hashlib, json, tempfile, zipfile
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
import requests

ROOT = Path(__file__).resolve().parents[1]

def sha(data):
    return hashlib.sha256(data).hexdigest()

def label_brut(entry):
    """Dossier sous 02_donnees/brut, ou None pour une entrée tracée ailleurs (release, produit dérivé)."""
    parent = Path(entry['manifest']).parent
    try:
        return str(parent.relative_to('02_donnees/brut'))
    except ValueError:
        return None

def verify(folder, records):
    items = records if isinstance(records, list) else [records]
    for i, record in enumerate(items):
        name = f'page_{i*5000:07d}.geojson' if isinstance(records, list) else 'source.zip'
        p = folder/name
        assert p.is_file() and sha(p.read_bytes()) == record['sha256'], str(p) + ': absent ou modifié'
    if isinstance(records, list):
        assert records[-1]['features'] < 5000
        total = sum(r['features'] for r in records)
        matched = records[0].get('numberMatched')
        if str(matched).isdigit():
            assert total == int(matched), 'Pagination incomplète'

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--actualiser', action='store_true')
    ap.add_argument('--verification', action='store_true', help='Vérifier les fichiers locaux sans réseau')
    ap.add_argument('--source', help='Un seul dossier : H11_archive, MOS61, IGN/haie, natura…')
    args = ap.parse_args()
    entries = json.loads((ROOT/'02_donnees/registre_telechargements.json').read_text())
    if args.source:
        assert any(label_brut(e) == args.source for e in entries), 'Source inconnue'
    for entry in entries:
        label = label_brut(entry)
        if label is None:
            # Release GitHub ou produit dérivé : tracés dans le registre, hors de cette procédure.
            if not args.source:
                print(entry['manifest'], ': hors 02_donnees/brut, non téléchargé ici')
            continue
        target = ROOT/entry['manifest']
        folder = target.parent
        if args.source and args.source != label:
            continue
        if target.exists():
            verify(folder, json.loads(target.read_text()))
            print(label, 'déjà reçu, empreintes vérifiées')
            continue
        if args.verification:
            raise FileNotFoundError(target)
        assert not folder.exists(), str(folder) + ': dossier partiel à examiner avant reprise'
        folder.parent.mkdir(parents=True, exist_ok=True)
        reference = entry['details']
        # Publication du dossier seulement après réception et vérification complètes.
        with tempfile.TemporaryDirectory(dir=folder.parent, prefix='.reception-') as tmp:
            stage = Path(tmp)
            if isinstance(reference, list):
                u = urlsplit(reference[0]['url'])
                params = dict(parse_qsl(u.query))
                params.pop('startIndex', None)
                params.pop('startindex', None)
                received, start = [], 0
                while True:
                    params['startIndex'] = start
                    url = urlunsplit((u.scheme, u.netloc, u.path, urlencode(params), ''))
                    response = requests.get(url, timeout=180)
                    response.raise_for_status()
                    data = response.json()
                    features = data['features']
                    digest = sha(response.content)
                    expected = reference[len(received)]['sha256'] if len(received) < len(reference) else None
                    if not args.actualiser and digest != expected:
                        raise ValueError(label + ': réponse différente ; utiliser --actualiser pour un nouveau cliché')
                    (stage/f'page_{start:07d}.geojson').write_bytes(response.content)
                    received.append({'url': response.url, 'date_utc': datetime.datetime.now(datetime.timezone.utc).isoformat(),
                                     'sha256': digest, 'features': len(features), 'numberMatched': data.get('numberMatched'),
                                     'reference_identical': digest == expected})
                    print(label, start, len(features), flush=True)
                    if len(features) < 5000:
                        break
                    start += len(features)
            else:
                response = requests.get(reference['url'], timeout=180)
                response.raise_for_status()
                digest = sha(response.content)
                if not args.actualiser and digest != reference['sha256']:
                    raise ValueError(label + ': archive distante différente')
                (stage/'source.zip').write_bytes(response.content)
                with zipfile.ZipFile(stage/'source.zip') as z:
                    assert z.testzip() is None
                received = dict(reference, sha256=digest, bytes=len(response.content), final_url=response.url,
                                download_utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),
                                reference_identical=digest == reference['sha256'])
            verify(stage, received)
            (stage/'manifest.json').write_text(json.dumps(received, ensure_ascii=False, indent=2))
            stage.rename(folder)
        print(label, 'reçu et contrôlé')
    archive = ROOT/'02_donnees/brut/H11_archive/source.zip'
    dest = ROOT/'02_donnees/brut/H11'
    if archive.exists() and not dest.exists() and not args.verification:
        with zipfile.ZipFile(archive) as z:
            for name in z.namelist():
                assert (dest/name).resolve().is_relative_to(dest.resolve()), 'Chemin ZIP non sûr'
            z.extractall(dest)
        print('H11 : six couches et fichiers associés extraits sans modification')

if __name__ == '__main__':
    main()
