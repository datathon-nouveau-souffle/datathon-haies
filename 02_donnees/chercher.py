#!/usr/bin/env python3
"""Cherche des jeux open data sur data.gouv.fr et DataNormandie.

Usage :
  python3 chercher.py haie bocage            # cherche chaque mot-clé
  python3 chercher.py haie --n 30            # 30 résultats max par portail
  python3 chercher.py --wfs haie             # liste les couches WFS DataNormandie contenant "haie"
  python3 chercher.py --wfs                  # liste toutes les couches WFS
  python3 chercher.py --fiche <datasetid>    # fiche détaillée DataNormandie (licence, RGPD, emprise, dates)

Stdlib uniquement (Python 3.8+). Ne télécharge rien : affiche titre, producteur,
licence, formats et liens. DataNormandie : licence via l'API 2.0, URLs de fichiers via l'API 1.0.
"""
import argparse
import json
import os
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

DATAGOUV = os.environ.get("DATAGOUV_API", "https://www.data.gouv.fr/api/1")
DN = os.environ.get("DN_BASE", "https://www.datanormandie.fr")
WFS = os.environ.get("DN_WFS", "https://carto.datanormandie.fr/geoserver/wfs")
UA = {"User-Agent": "datathon-normandie-script"}

# identifiants de licence data.gouv considérés comme ouverts (à confirmer sur la fiche)
LICENCES_OK = {
    "lov2": "Licence Ouverte 2.0",
    "fr-lo": "Licence Ouverte 1.0",
    "odc-odbl": "ODbL",
    "odc-by": "ODC-BY",
    "odc-pddl": "PDDL",
    "cc-by": "CC-BY",
    "cc-by-sa": "CC-BY-SA",
    "cc-zero": "CC0",
}


def get(url, timeout=40):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def cherche_datagouv(q, n):
    url = f"{DATAGOUV}/datasets/?{urllib.parse.urlencode({'q': q, 'page_size': n})}"
    data = json.loads(get(url))
    print(f"\n=== data.gouv.fr : '{q}' ({data.get('total', '?')} résultats, {len(data.get('data', []))} affichés)")
    for d in data.get("data", []):
        lic = d.get("license") or "?"
        marque = "OK " if lic in LICENCES_OK else "VERIFIER"
        org = (d.get("organization") or {}).get("name", "?")
        res = d.get("resources") or []
        formats = sorted({(r.get("format") or "?").lower() for r in res})
        print(f"- {d.get('title')}")
        print(f"    producteur : {org}")
        print(f"    licence    : [{marque}] {lic} {LICENCES_OK.get(lic, '')}")
        print(f"    formats    : {', '.join(formats) or '-'}   modifié : {(d.get('last_modified') or '')[:10]}")
        print(f"    fiche      : {d.get('page')}")
        for r in res[:6]:
            size = r.get("filesize")
            print(f"      · {(r.get('format') or '?'):10} {size if size else '?':>10} o  {r.get('url')}")


def licence_dn(r):
    """Renvoie (ouverte?, texte) à partir d'une fiche DataNormandie API 2.0."""
    lid = (r.get("license_id") or "").lower()
    titre = r.get("license_title") or ""
    ex = {e.get("key"): e.get("value") for e in (r.get("extras") or [])}
    contraintes = ex.get("resource-constraints") or ""
    ok = bool(lid) and (("licence-ouverte" in lid) or ("etalab" in lid) or ("odbl" in lid)
                        or (("cc-by" in lid) and ("nc" not in lid)) or ("cc-zero" in lid) or ("cc0" in lid))
    if ok:
        return True, f"{r.get('license_id')} ({titre})"
    txt = f"license_id='{r.get('license_id') or ''}'"
    if contraintes:
        txt += f" ; texte fiche : {contraintes[:90]}"
    return False, txt


def urls_dn_v1(q, n):
    """URLs de ressources via l'API 1.0 (l'API 2.0 n'en donne pas). Best effort."""
    try:
        params = urllib.parse.urlencode({"q": q, "rows": n, "start": 0})
        data = json.loads(get(f"{DN}/d4c/api/datasets/1.0/search/?{params}"))
        return {d.get("datasetid"): [(r.get("format") or "?", r.get("url")) for r in (d.get("resources") or []) if r.get("url")]
                for d in data.get("datasets", [])}
    except Exception as e:
        print(f"[URLs API 1.0 indisponibles : {e}]", file=sys.stderr)
        return {}


def cherche_dn(q, n):
    params = urllib.parse.urlencode({"q": q, "rows": n, "start": 0})
    res = json.loads(get(f"{DN}/d4c/api/datasets/2.0/search/?{params}")).get("result", {})
    liste = res.get("results", [])
    urls = urls_dn_v1(q, n)
    print(f"\n=== DataNormandie : '{q}' ({res.get('count', '?')} résultats, {len(liste)} affichés)")
    for r in liste:
        ok, txt = licence_dn(r)
        ex = {e.get("key"): e.get("value") for e in (r.get("extras") or [])}
        org = (r.get("organization") or {}).get("title", "?")
        print(f"- {r.get('title')}")
        print(f"    producteur : {org}")
        print(f"    licence    : [{'OK ' if ok else 'VERIFIER'}] {txt}")
        print(f"    RGPD       : déclaré '{ex.get('data_rgpd', '?')}' par le producteur (à contrôler sur les colonnes)")
        print(f"    fiche      : {DN}/visualisation/information/?id={r.get('id')}   (id = {r.get('id')})")
        lst = urls.get(r.get("id"))
        if lst:
            for fmt, u in lst[:6]:
                print(f"      · {fmt:8} {u}")
        else:
            print("      · URLs : non retrouvées (voir la fiche, ou augmenter --n)")


def fiche_dn(did):
    r = json.loads(get(f"{DN}/d4c/api/datasets/2.0/DATASETID/id={urllib.parse.quote(did)}")).get("result", {})
    ok, txt = licence_dn(r)
    ex = {e.get("key"): e.get("value") for e in (r.get("extras") or [])}
    print(f"{r.get('title')}\n  id          : {r.get('id')}")
    print(f"  producteur  : {(r.get('organization') or {}).get('title', '?')}")
    print(f"  licence     : [{'OK ' if ok else 'VERIFIER'}] {txt}")
    print(f"  constraintes: {ex.get('resource-constraints', '')}")
    print(f"  RGPD déclaré: {ex.get('data_rgpd', '?')}   encodage : {ex.get('encoding', '?')}   fréquence : {ex.get('frequency-of-update', '?')}")
    print(f"  dates       : {ex.get('dataset-reference-date', '?')}")
    print(f"  emprise     : O {ex.get('bbox-west-long')} E {ex.get('bbox-east-long')} S {ex.get('bbox-south-lat')} N {ex.get('bbox-north-lat')}")
    print(f"  filiation   : {(ex.get('lineage') or '')[:300]}")
    print(f"  ressources  : {[(x.get('name'), x.get('format')) for x in r.get('resources', [])]}")


def liste_wfs(filtre):
    url = f"{WFS}?service=WFS&version=2.0.0&request=GetCapabilities"
    root = ET.fromstring(get(url, timeout=90))
    n = 0
    for ft in root.iter():
        if ft.tag.endswith("FeatureType"):
            name = title = ""
            for c in ft:
                if c.tag.endswith("}Name") or c.tag == "Name":
                    name = (c.text or "").strip()
                elif c.tag.endswith("}Title") or c.tag == "Title":
                    title = (c.text or "").strip()
            if not filtre or any(f.lower() in (name + " " + title).lower() for f in filtre):
                print(f"{name}\t{title}")
                n += 1
    print(f"\n{n} couche(s). Téléchargement : "
          f"{WFS}?service=WFS&version=2.0.0&request=GetFeature&typeNames=<NOM>"
          f"&outputFormat=application/json&srsName=EPSG:4326", file=sys.stderr)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mots", nargs="*", help="mots-clés")
    ap.add_argument("--n", type=int, default=15, help="résultats max par portail (défaut 15)")
    ap.add_argument("--wfs", action="store_true", help="lister les couches WFS DataNormandie (filtrées par les mots-clés)")
    ap.add_argument("--fiche", metavar="DATASETID", help="afficher la fiche détaillée DataNormandie d'un jeu (API 2.0)")
    a = ap.parse_args()
    try:
        if a.fiche:
            fiche_dn(a.fiche)
            return
        if a.wfs:
            liste_wfs(a.mots)
            return
        if not a.mots:
            ap.error("donne au moins un mot-clé (ou --wfs)")
        for m in a.mots:
            for fn in (cherche_datagouv, cherche_dn):
                try:
                    fn(m, a.n)
                except Exception as e:  # un portail en panne ne bloque pas l'autre
                    print(f"[erreur {fn.__name__}] {e}", file=sys.stderr)
    except Exception as e:
        sys.exit(f"Erreur : {e}")


if __name__ == "__main__":
    main()
