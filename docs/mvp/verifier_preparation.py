#!/usr/bin/env python3
"""Check the planned feature coverage, step order, folder structure and local links."""
import json
import os
from pathlib import Path
import re


def verify(root):
    docs = root / 'docs/mvp'
    features = json.loads((docs / 'FEATURES.json').read_text())
    expected = {f'F{n:02}' for n in range(1, 25) if n not in {11, 14, 16, 20, 23}}
    assert {f['id'] for f in features} == expected
    state = json.loads((docs / 'ETAT_DES_ETAPES.json').read_text())
    assert [s['number'] for s in state['steps']] == list(range(1, 19))
    assert {fid for s in state['steps'] for fid in s['features']} == expected
    assert state['next_step'] in range(1, 19) or (state['next_step'] is None and all(s['status'] == 'termine' for s in state['steps']))
    allowed = {'a_faire', 'en_cours', 'en_attente', 'a_corriger', 'termine'}
    for step in state['steps']:
        assert step['status'] in allowed
        assert (docs / step['spec']).is_file()
        assert step['title'] in (docs / step['spec']).read_text()
    app = root / '05_application'
    structure = json.loads((app / 'structure.json').read_text())
    for directory in structure['directories']:
        assert (app / directory).is_dir(), directory
    assert set(structure['feature_entrypoints']) == expected
    assert {p.name.upper() for p in (app / 'src/features').iterdir() if p.is_dir()} == expected
    for path in structure['feature_entrypoints'].values():
        assert (app / path).is_file(), path
    ignores = {'node_modules', 'dist', 'test-results', 'playwright-report'}  # dépendances et sorties générées
    files = list(docs.rglob('*.md'))
    for dossier, sous_dossiers, noms in os.walk(app):
        sous_dossiers[:] = [n for n in sous_dossiers if n not in ignores]
        if 'README.md' in noms:
            files.append(Path(dossier) / 'README.md')
    files += [root / 'GUIDE_PROJET.md']
    errors = []
    for file in files:
        for target in re.findall(r'\]\(([^)]+)\)', file.read_text()):
            if '://' in target or target.startswith('#'):
                continue
            path = target.split('#')[0]
            if not (file.parent / path).resolve().exists():
                errors.append(f'{file.relative_to(root)}: {target}')
    assert not errors, '\n'.join(errors)
    print(f'19 fonctions couvertes ; 18 étapes ; {len(structure["directories"])} répertoires ; {len(files)} documents aux liens locaux valides.')


if __name__ == '__main__':
    verify(Path(__file__).resolve().parents[2])
