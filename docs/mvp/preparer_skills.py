#!/usr/bin/env python3
"""Install pinned skills with the official Codex installer; never overwrite existing files."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--role', required=True, choices=['all', 'coordination', 'interface', 'donnees', 'reseau', 'integration'])
    parser.add_argument('--check', action='store_true', help='Verify without installing')
    parser.add_argument('--skills-dir', type=Path, help='Override destination for an isolated check')
    args = parser.parse_args()
    manifest = json.loads(Path(__file__).with_name('skills-lock.json').read_text(encoding='utf-8'))
    home = Path(os.environ.get('CODEX_HOME', str(Path.home() / '.codex')))
    target = args.skills_dir or home / 'skills'
    installer = home / 'skills/.system/skill-installer/scripts/install-skill-from-github.py'
    names = {s['name'] for s in manifest['skills']} if args.role == 'all' else set(manifest['roles'][args.role])
    failures = []
    for skill in manifest['skills']:
        name = skill['name']
        if name not in names:
            continue
        folder = target / name
        entry = folder / 'SKILL.md'
        if not folder.exists() and not args.check:
            if not installer.is_file():
                failures.append(name + ': installer Codex absent ; voir SKILLS_PAR_IA.md')
                continue
            result = subprocess.run([sys.executable, str(installer), '--repo', skill['repo'], '--ref', skill['commit'], '--path', skill['path'], '--dest', str(target)], check=False)
            if result.returncode:
                failures.append(name + ': téléchargement échoué')
                continue
        if not entry.is_file():
            failures.append(name + ': SKILL.md absent ; dossier existant préservé')
            continue
        actual = hashlib.sha256(entry.read_bytes()).hexdigest()
        if actual != skill['sha256']:
            failures.append(name + ': version différente ; aucune modification automatique')
            continue
        print(name + ': version conforme')
    for failure in failures:
        print(failure, file=sys.stderr)
    return 1 if failures else 0


if __name__ == '__main__':
    raise SystemExit(main())
