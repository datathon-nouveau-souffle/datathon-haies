"""Contrôler les fichiers effectivement livrés, pas seulement leur nom de version."""
import hashlib
import json
import zipfile
from pathlib import PurePosixPath


def verifier_paquet(archive, manifeste, commit, licence):
    with zipfile.ZipFile(archive) as z:
        if not (z.testzip() is None):
            raise ValueError('Archive ZIP corrompue.')
        if not (len(z.namelist()) == len(set(z.namelist()))):
            raise ValueError('Entrées ZIP dupliquées.')
        if not (json.loads(z.read('site/offline-manifest.json')) == manifeste):
            raise ValueError('Manifestes du ZIP et du build différents.')
        build = json.loads(z.read('site/build.json'))
        if not (build.get('code_commit') == commit and build.get('arbre_propre') is True):
            raise ValueError('Build périmé ou produit sur un arbre modifié : reconstruire après commit.')
        if not (z.read('LICENCE_CODE.txt') == licence):
            raise ValueError('Licence du code différente ou absente.')
        vus = set()
        for f in manifeste['fichiers']:
            p = PurePosixPath(f['chemin'])
            if not (not p.is_absolute() and '..' not in p.parts and f['chemin'] not in vus):
                raise ValueError('Chemin de manifeste invalide.')
            vus.add(f['chemin'])
            contenu = z.read('site/' + f['chemin'])
            if not (len(contenu) == f['octets'] and hashlib.sha256(contenu).hexdigest() == f['sha256']):
                raise ValueError('Fichier du ZIP incompatible avec son empreinte : ' + f['chemin'])
        return build
