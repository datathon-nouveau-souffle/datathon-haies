"""Archive autonome du build, sans dépendance à npm sur l’ordinateur de présentation."""
from pathlib import Path
import json
import hashlib
import zipfile

racine = Path(__file__).resolve().parent.parent
site = racine / 'dist'
if not (site / 'offline-manifest.json').exists():
    raise SystemExit('Lancer npm run build avant de préparer le paquet local.')
manifest = json.loads((site / 'offline-manifest.json').read_text())
serveur = '''from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse

p = argparse.ArgumentParser(description="Haies du bocage : consultation locale")
p.add_argument('--port', type=int, default=8000)
a = p.parse_args()
dossier = Path(__file__).resolve().parent / 'site'
print(f'Ouvrir http://127.0.0.1:{a.port}/ ; arrêter avec Ctrl+C.', flush=True)
with ThreadingHTTPServer(('127.0.0.1', a.port), partial(SimpleHTTPRequestHandler, directory=str(dossier))) as serveur:
    try:
        serveur.serve_forever()
    except KeyboardInterrupt:
        pass
'''
notice = '''HAIES DU BOCAGE — PAQUET LOCAL

1. Extraire entièrement cette archive dans un dossier.
2. Depuis ce dossier, lancer : python3 demarrer.py
3. Ouvrir http://127.0.0.1:8000/ dans le navigateur.

Python 3.9+ suffit, sans installation de bibliothèque ni connexion internet.
Le serveur écoute uniquement cet ordinateur (127.0.0.1). Arrêt : Ctrl+C.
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
    z.writestr('LIRE_MOI.txt', notice)
    z.write(racine.parent / 'LICENSE', 'LICENCE_CODE.txt')
    z.writestr('LICENCES_DONNEES_ET_BIBLIOTHEQUES.md', (racine.parent / '06_livrables/LICENCES.md').read_text().replace('{COMMIT}', str(json.loads((site / 'build.json').read_text()).get('code_commit') or 'copie source sans Git')))
    licence = racine / 'node_modules/leaflet/LICENSE'
    if licence.exists():
        z.write(licence, 'LICENCE_LEAFLET.txt')
print(f'Paquet local : {archive.name}, {archive.stat().st_size} octets ; fichiers hors ligne {manifest["octets"]} octets.')
