"""Contrôler les fichiers effectivement livrés, pas seulement leur nom de version."""
import hashlib
import json
import zipfile
from pathlib import PurePosixPath


def verifier_paquet(archive, manifeste, commit, licence):
    with zipfile.ZipFile(archive) as z:
        assert z.testzip() is None, 'Archive ZIP corrompue.'
        assert len(z.namelist()) == len(set(z.namelist())), 'Entrées ZIP dupliquées.'
        assert json.loads(z.read('site/offline-manifest.json')) == manifeste, 'Manifestes du ZIP et du build différents.'
        build = json.loads(z.read('site/build.json'))
        assert build.get('code_commit') == commit and build.get('arbre_propre') is True, 'Build périmé ou produit sur un arbre modifié : reconstruire après commit.'
        assert z.read('LICENCE_CODE.txt') == licence, 'Licence du code différente ou absente.'
        vus = set()
        for f in manifeste['fichiers']:
            p = PurePosixPath(f['chemin'])
            assert not p.is_absolute() and '..' not in p.parts and f['chemin'] not in vus, 'Chemin de manifeste invalide.'
            vus.add(f['chemin'])
            contenu = z.read('site/' + f['chemin'])
            assert len(contenu) == f['octets'] and hashlib.sha256(contenu).hexdigest() == f['sha256'], 'Fichier du ZIP incompatible avec son empreinte : ' + f['chemin']
        return build
