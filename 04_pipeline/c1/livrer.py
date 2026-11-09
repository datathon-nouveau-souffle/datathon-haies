"""Emballer les produits C1 en archives locales déterministes ; aucune source brute copiée."""
import argparse
import gzip
import io
import json
from pathlib import Path


def archive(octets):
    flux = io.BytesIO()
    with gzip.GzipFile(fileobj=flux, filename='', mode='wb', mtime=0, compresslevel=9) as f:
        f.write(octets)
    return flux.getvalue()


def livrer(source, cible):
    cible.mkdir(parents=True, exist_ok=True)
    for nom in ['sensibilite', 'candidats', 'restaurations']:
        # Les métadonnées du produit restent intégrales ; les archives se décompressent à l’octet.
        brut = (source / (nom + '.json')).read_bytes()
        compresse = archive(brut)
        (cible / ('c1-' + nom + '.json.gz')).write_bytes(compresse)
        print(nom, len(brut), 'octets →', len(compresse), 'octets gzip')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--source', type=Path, required=True); p.add_argument('--cible', type=Path, required=True)
    a = p.parse_args(); livrer(a.source, a.cible)
