#!/usr/bin/env python3
"""Télécharge les jeux listés dans sources.csv et tient le registre des sources.

Usage (depuis le dossier Datathon) :
  python3 02_donnees/telecharger.py 02_donnees/sources.csv
  python3 02_donnees/telecharger.py 02_donnees/sources.csv --only H1 H7
  python3 02_donnees/telecharger.py 02_donnees/sources.csv --refresh   # retélécharge

sources.csv (UTF-8, séparateur virgule), colonnes :
  id, producteur, url, licence, fichier, champs_conserves
- id        : identifiant court (ex. H1) = nom du sous-dossier dans brut/
- licence   : OBLIGATOIRE (lue sur la fiche). Ligne ignorée si vide (règle : pas de jeu sans licence vérifiée).
- fichier   : nom local (optionnel ; sinon dernier segment de l'URL). Pour un WFS : mets p.ex. calvados_2022.geojson
- champs_conserves : à remplir plus tard, après ouverture du fichier

Effets :
  <out>/brut/<id>/<fichier>            fichier d'origine intact
  <out>/registre_telechargements.csv   producteur, url, licence, date, taille, sha256 (une ligne par téléchargement)

Stdlib uniquement (Python 3.8+).
"""
import argparse
import csv
import datetime
import hashlib
import pathlib
import sys
import time
import urllib.parse
import urllib.request

UA = {"User-Agent": "datathon-normandie-script"}
ENTETE = ["id", "producteur", "url", "licence", "date_telechargement", "fichier", "octets", "sha256", "champs_conserves"]


def nom_local(row):
    if row.get("fichier"):
        return row["fichier"].strip()
    base = pathlib.PurePosixPath(urllib.parse.urlparse(row["url"]).path).name
    return base or (row["id"] + ".bin")


def telecharge(url, dest, essais=3):
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    for k in range(1, essais + 1):
        try:
            h = hashlib.sha256()
            n = 0
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=120) as r, open(tmp, "wb") as f:
                while True:
                    buf = r.read(1 << 20)
                    if not buf:
                        break
                    f.write(buf)
                    h.update(buf)
                    n += len(buf)
                    print(f"\r    {n / 1e6:8.2f} Mo", end="", flush=True)
            print()
            tmp.replace(dest)
            return n, h.hexdigest()
        except Exception as e:
            print(f"\n    essai {k}/{essais} échoué : {e}")
            time.sleep(2 * k)
    if tmp.exists():
        tmp.unlink()
    return None, None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sources")
    ap.add_argument("--out", default="02_donnees", help="dossier de sortie (défaut 02_donnees)")
    ap.add_argument("--only", nargs="*", help="ne traiter que ces id")
    ap.add_argument("--refresh", action="store_true", help="retélécharger même si le fichier existe")
    a = ap.parse_args()

    out = pathlib.Path(a.out)
    reg = out / "registre_telechargements.csv"
    nouveau = not reg.exists()
    ok = ko = ignore = 0
    with open(a.sources, newline="", encoding="utf-8") as fs, open(reg, "a", newline="", encoding="utf-8") as fr:
        w = csv.writer(fr)
        if nouveau:
            w.writerow(ENTETE)
        for row in csv.DictReader(fs):
            row = {k: (v or "").strip() for k, v in row.items() if k}
            if not row.get("id") or row["id"].startswith("#"):
                continue
            if a.only and row["id"] not in a.only:
                continue
            if not row.get("licence"):
                print(f"[{row['id']}] IGNORÉ : licence non renseignée (vérifier la fiche d'abord)")
                ignore += 1
                continue
            if not row.get("url"):
                print(f"[{row['id']}] IGNORÉ : pas d'URL")
                ignore += 1
                continue
            dest = out / "brut" / row["id"] / nom_local(row)
            if dest.exists() and not a.refresh:
                print(f"[{row['id']}] déjà présent : {dest} (--refresh pour refaire)")
                ignore += 1
                continue
            print(f"[{row['id']}] {row['url']}")
            n, sha = telecharge(row["url"], dest)
            if n is None:
                print(f"[{row['id']}] ÉCHEC")
                ko += 1
                continue
            w.writerow([row["id"], row.get("producteur", ""), row["url"], row["licence"],
                        datetime.date.today().isoformat(), str(dest), n, sha, row.get("champs_conserves", "")])
            fr.flush()
            print(f"[{row['id']}] OK {n} octets -> {dest}")
            ok += 1
    print(f"\nTerminé : {ok} ok, {ko} échec(s), {ignore} ignoré(s). Registre : {reg}")
    sys.exit(1 if ko else 0)


if __name__ == "__main__":
    main()
