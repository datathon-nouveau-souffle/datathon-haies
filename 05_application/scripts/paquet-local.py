"""Archive autonome du build, sans dépendance à npm sur l’ordinateur de présentation."""
from pathlib import Path
import json
import hashlib
import zipfile
from stat import S_IFREG

racine = Path(__file__).resolve().parent.parent
site = racine / 'dist'
if not (site / 'offline-manifest.json').exists():
    raise SystemExit('Lancer npm run build avant de préparer le paquet local.')
manifest = json.loads((site / 'offline-manifest.json').read_text())
serveur = '''from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import errno
import webbrowser

p = argparse.ArgumentParser(description="Haies du bocage : consultation locale")
p.add_argument('--port', type=int, default=8000)
p.add_argument('--ouvrir', action='store_true', help="Ouvrir le navigateur")
a = p.parse_args()
dossier = Path(__file__).resolve().parent / 'site'
gestionnaire = partial(SimpleHTTPRequestHandler, directory=str(dossier))
try:
    serveur = ThreadingHTTPServer(('127.0.0.1', a.port), gestionnaire)
except OSError as erreur:
    if not a.ouvrir or erreur.errno not in (errno.EADDRINUSE, 10048):
        raise
    serveur = ThreadingHTTPServer(('127.0.0.1', 0), gestionnaire)

with serveur:
    url = f'http://127.0.0.1:{serveur.server_port}/'
    print(f'Application disponible à {url}', flush=True)
    if a.ouvrir:
        webbrowser.open(url)
    try:
        serveur.serve_forever()
    except KeyboardInterrupt:
        pass
'''
lanceur_unix = '''#!/bin/sh
cd "$(dirname "$0")" || exit 1
if ! command -v python3 >/dev/null 2>&1; then
    printf '%s\n' 'Installez Python 3.9 ou plus, puis relancez ce fichier.'
    printf '%s' 'Appuyez sur Entrée pour fermer.'
    read -r reponse
    exit 1
fi
exec python3 demarrer.py --ouvrir
'''
lanceur_windows = r'''@echo off
setlocal
cd /d "%~dp0"
where py.exe >nul 2>&1
if not errorlevel 1 (
    py -3 demarrer.py --ouvrir
) else (
    where python.exe >nul 2>&1
    if errorlevel 1 (
        echo Installez Python 3.9 ou plus, puis relancez ce fichier.
        pause
        exit /b 1
    )
    python demarrer.py --ouvrir
)
if errorlevel 1 pause
'''
notice = '''HAIES DU BOCAGE — PAQUET LOCAL

Extraire entièrement cette archive, puis ouvrir le lanceur de votre système.

Windows : double-cliquer sur Ouvrir-Windows.bat.
Mac : double-cliquer sur Ouvrir-Mac.command.
Linux : ouvrir Ouvrir-Linux.sh et choisir « Exécuter » dans le gestionnaire
de fichiers si cette option est proposée.

Python 3.9+ suffit, sans installation de bibliothèque. Le navigateur s’ouvre
automatiquement. Garder la fenêtre du lanceur ouverte pendant la consultation.
En cas de besoin, lancer manuellement python3 demarrer.py puis ouvrir
http://127.0.0.1:8000/. Le serveur écoute uniquement sur cet ordinateur.
Ne pas ouvrir directement site/index.html en file://.

Le pilote et ses sources sont embarqués. Code : MIT (LICENCE_CODE.txt).
Données et bibliothèques : LICENCES_DONNEES_ET_BIBLIOTHEQUES.md. Le fond IGN facultatif requiert Internet.
Résultats réels C1 embarqués : 6 224 tracés anciens à examiner (D02), 13 scénarios
isolés de restauration (gains à ne jamais additionner), variantes de raccord D03
(classement sensible aux raccords : ne pas le présenter comme robuste).
Un fichier manquant reste signalé indisponible, jamais remplacé par un chiffre.
Données : DREAL Normandie (H11) et IGN (ADMIN EXPRESS), Licence Ouverte 2.0 ;
détail dans l’onglet « Données et sources ». Leaflet : LICENCE_LEAFLET.txt.
2016 ne décrit pas le terrain actuel ; aucun effet biologique, foncier ou coût validé.
Le fichier offline-manifest.json décrit les empreintes des fichiers distribués.
Pour une nouvelle version, extraire la nouvelle archive dans un autre dossier ;
utiliser un port distinct (python3 demarrer.py --port 8001) pour isoler aussi les sélections et copies web.
Aucun déploiement n’est réalisé par cette archive.
'''
sortie = racine / 'livraison'
sortie.mkdir(exist_ok=True)
archive = sortie / ('haies-local-' + manifest['version'][:12] + '.zip')
with zipfile.ZipFile(archive, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for entree in manifest['fichiers']:
        fichier = (site / entree['chemin']).resolve()
        fichier.relative_to(site.resolve())  # Refuse un manifeste sortant du paquet.
        contenu = fichier.read_bytes()
        if len(contenu) != entree['octets'] or hashlib.sha256(contenu).hexdigest() != entree['sha256']:
            raise SystemExit('Build modifié pendant la préparation : relancer npm run build.')
        z.writestr('site/' + entree['chemin'], contenu)
    for nom in ['offline-manifest.json', 'haies-sw.js']:
        z.write(site / nom, 'site/' + nom)
    z.writestr('demarrer.py', serveur)
    for nom in ('Ouvrir-Mac.command', 'Ouvrir-Linux.sh'):
        entree = zipfile.ZipInfo(nom)
        entree.create_system = 3
        entree.external_attr = (S_IFREG | 0o755) << 16
        z.writestr(entree, lanceur_unix, compress_type=zipfile.ZIP_DEFLATED)
    z.writestr('Ouvrir-Windows.bat', lanceur_windows.replace('\n', '\r\n'))
    z.writestr('LIRE_MOI.txt', notice)
    z.write(racine.parent / 'LICENSE', 'LICENCE_CODE.txt')
    z.writestr('LICENCES_DONNEES_ET_BIBLIOTHEQUES.md', (racine.parent / '06_livrables/LICENCES.md').read_text().replace('{COMMIT}', str(json.loads((site / 'build.json').read_text()).get('code_commit') or 'copie source sans Git')))
    licence = racine / 'node_modules/leaflet/LICENSE'
    if licence.exists():
        z.write(licence, 'LICENCE_LEAFLET.txt')
print(f'Paquet local : {archive.name}, {archive.stat().st_size} octets ; fichiers hors ligne {manifest["octets"]} octets.')
