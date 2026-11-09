#!/usr/bin/env python3
"""Assembler le paquet de livraison : application locale, code source, données utilisées, licences, recette.

Prérequis : `npm --prefix 05_application run paquet:local` sur le commit à livrer (arbre Git propre).
Usage : python3 06_livrables/preparer_livraison.py --sortie /chemin/neuf
Aucune donnée brute lourde n'est copiée : la reconstruction suit GUIDE_SOCLE et 04_pipeline/c1/README.md.
"""
import argparse, hashlib, json, subprocess, zipfile
from integrite import verifier_paquet
from pathlib import Path

RACINE = Path(__file__).resolve().parents[1]
APP = RACINE / '05_application'
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()


def git(*a):
    return subprocess.run(['git', '-C', str(RACINE), *a], check=True, capture_output=True, text=True).stdout.strip()


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--sortie', type=Path, required=True)
    a = ap.parse_args()
    if not (not git('status', '--porcelain')):
        raise ValueError('Arbre Git modifié : livrer un commit propre.')
    commit = git('rev-parse', 'HEAD')
    locaux = sorted((APP / 'livraison').glob('haies-local-*.zip'), key=lambda p: p.stat().st_mtime)
    if not (locaux):
        raise ValueError('Lancer npm --prefix 05_application run paquet:local avant.')
    manifeste = json.loads((APP / 'dist/offline-manifest.json').read_text())
    local = APP / 'livraison' / f"haies-local-{manifeste['version'][:12]}.zip"
    if not (local.exists()):
        raise ValueError('Paquet local absent ou d’une autre version que dist/ : relancer paquet:local.')
    verifier_paquet(local, manifeste, commit, (RACINE / 'LICENSE').read_bytes())
    dossier = a.sortie / f'haies-livraison-{commit[:12]}'
    if not (not dossier.exists()):
        raise ValueError(f'{dossier} existe déjà : choisir une sortie neuve.')
    dossier.mkdir(parents=True)

    (dossier / local.name).write_bytes(local.read_bytes())
    source = dossier / f'code-source-{commit[:12]}.zip'
    subprocess.run(['git', '-C', str(RACINE), 'archive', '--format=zip', f'--prefix=datathon-haies-{commit[:12]}/', '-o', str(source), commit], check=True)

    sources = {s['source_id']: s for s in json.loads((APP / 'data/sources.json').read_text())['sources']}
    lignes = ['# Données utilisées par la démonstration', '',
              f'Commit {commit}. Les fichiers sources suivants sont versionnés dans le code source ; les copies servies par le site sont décrites séparément ci-dessous.',
              'Licence de toutes les données : Licence Ouverte 2.0 (Etalab). Producteurs et attribution ci-dessous.', '',
              '| Fichier | Octets | SHA-256 |', '|---|---:|---|']
    entrees_source = []
    for chemin in git('ls-files', '05_application/data').splitlines():
        f = RACINE / chemin
        if f.name != 'README.md':
            entrees_source.append({'chemin':chemin,'octets':f.stat().st_size,'sha256':sha(f)})
            lignes.append(f'| `{f.name}` | {f.stat().st_size} | `{sha(f)}` |')
    servis = [f for f in manifeste['fichiers'] if f['chemin'].startswith('data/')]
    lignes += ['', '## Fichiers effectivement servis (dans le ZIP local)', '',
               '| Chemin dans site/ | Octets | SHA-256 |', '|---|---:|---|']
    for f in servis:
        lignes.append(f"| `{f['chemin']}` | {f['octets']} | `{f['sha256']}` |")
    lignes += ['', 'Les archives C1 sont extraites puis re-sérialisées en JSON compact ; mêmes valeurs JSON, sans identité binaire promise. '
               'Les archives historiques sont extraites puis re-sérialisées. Les GeoJSON principaux sont arrondis à six décimales pour le dessin ; '
               'les mesures du producteur sont conservées. La provenance de sources.json est complétée dans la copie. '
               'Les empreintes ci-dessus portent sur les octets effectivement lus dans le ZIP et vérifiés avant assemblage.']
    (dossier / 'MANIFESTES_DONNEES.json').write_text(json.dumps({'schema_version':'1.0','code_commit':commit,
        'version_site':manifeste['version'],'sources_versionnees':entrees_source,'fichiers_servis':servis},ensure_ascii=False,indent=2)+'\n')
    lignes += ['', '## Sources', '', '| Source | Producteur | Licence | Statut | Référence |', '|---|---|---|---|---|']
    for s in sources.values():
        lignes.append(f"| {s['source_id']} | {s.get('producteur', '')} | {s.get('licence', '')} | {s.get('statut', '')} | {s.get('url', '')} |")
    lignes += ['', 'Archive H11 publique de reconstruction (data.gouv.fr, DREAL Normandie) : voir `02_donnees/registre_telechargements.json`. '
               'Les bruts et GeoPackages préparés ne sont pas copiés : `python3 03_scripts/telecharger.py --source H11_archive --actualiser` '
               'puis `03_scripts/preparer_socle.py` et `04_pipeline/c1/produire.py` (voir LIRE_MOI).', '']
    (dossier / 'DONNEES_UTILISEES.md').write_text('\n'.join(lignes))
    (dossier / 'LICENSE').write_bytes((RACINE / 'LICENSE').read_bytes())
    for nom in ['LIRE_MOI.md', 'LICENCES.md']:
        (dossier / nom).write_text((RACINE / '06_livrables' / nom).read_text().replace('{COMMIT}', commit))
    for nom in ['RECETTE_ETAPE18.md', 'COUVERTURE_ETAPE18.md']:
        (dossier / nom).write_text((RACINE / 'docs/mvp' / nom).read_text())

    for entree, nom in [('CORRECTIONS_2026-11-09.md','CORRECTIONS_AUDIT.md'),('UTILISATION_DONNEES.md','UTILISATION_DONNEES.md'),('TRACEABILITE_DONNEES.csv','TRACEABILITE_DONNEES.csv')]:
        (dossier / nom).write_bytes((RACINE / 'docs/mvp/audit' / entree).read_bytes())

    sommes = [f'{sha(p)}  {p.name}' for p in sorted(dossier.iterdir())]
    (dossier / 'SHA256SUMS.txt').write_text('\n'.join(sommes) + '\n')
    archive = a.sortie / f'{dossier.name}.zip'
    with zipfile.ZipFile(archive, 'w', zipfile.ZIP_STORED) as z:  # contenus déjà compressés
        for p in sorted(dossier.iterdir()):
            z.write(p, f'{dossier.name}/{p.name}')
    print(f'{dossier}\n{archive} : {archive.stat().st_size} octets')
    for p in sorted(dossier.iterdir()):
        print(f'  {p.name} : {p.stat().st_size} octets')


if __name__ == '__main__':
    main()
