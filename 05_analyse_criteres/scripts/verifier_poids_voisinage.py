"""Compare les rangs de l'indice livré à 20 % et 10 % de voisinage."""

import argparse
import gzip
import hashlib
import json
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("produit", type=Path, help="indices-contexte.json.gz")
    args = parser.parse_args()
    contenu = args.produit.read_bytes()
    indice = json.loads(gzip.decompress(contenu))
    valeurs = [v for v in indice["valeurs"] if v["score"] is not None]
    if indice["reseau"]["poids_voisinage"] != 0.2 or len(valeurs) < 20:
        parser.error("La comparaison requiert la référence à 20 % et au moins 20 scores.")

    def variante(v):
        propre = v["score_propre"]
        voisinage = v["score_voisinage"]
        return propre if voisinage is None else 0.9 * propre + 0.1 * voisinage

    reference = sorted(valeurs, key=lambda v: (-v["score"], v["id"]))
    alternatif = sorted(valeurs, key=lambda v: (-variante(v), v["id"]))
    rangs = {v["id"]: i for i, v in enumerate(alternatif, start=1)}
    tete = {v["id"] for v in alternatif[:20]}
    print(f"SHA-256 du produit : {hashlib.sha256(contenu).hexdigest()}")
    print(f"Scores classés : {len(valeurs)}")
    print(f"Haies communes au top 20 : {sum(v['id'] in tete for v in reference[:20])}")
    print("Haie | Score avant normalisation (20 % → 10 %) | Rang (20 % → 10 %)")
    for rang, v in enumerate(reference, start=1):
        suffixe = v["id"].rsplit(":", 1)[-1]
        if suffixe in {"6271", "15590"}:
            print(f"{suffixe} | {v['score_combine']:.6f} → {variante(v):.6f} | {rang} → {rangs[v['id']]}")


if __name__ == "__main__":
    main()
