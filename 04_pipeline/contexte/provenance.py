"""Dates de fin d'acquisition tirées du registre, jamais du jour de transformation."""
from datetime import datetime
import json


def date_recuperation(registre, couche):
    chemin = f'02_donnees/brut/IGN/{couche}/manifest.json'
    entrees = [e for e in json.loads(registre.read_text()) if e.get('manifest') == chemin]
    if len(entrees) != 1 or not isinstance(entrees[0].get('details'), list) or not entrees[0]['details']:
        raise ValueError(f'Acquisition absente ou ambiguë dans le registre : {chemin}')
    dates = []
    for page in entrees[0]['details']:
        valeur = page.get('date_utc')
        if not isinstance(valeur, str):
            raise ValueError(f'Date de page absente : {chemin}')
        date = datetime.fromisoformat(valeur.replace('Z', '+00:00'))
        if date.utcoffset() is None or date.utcoffset().total_seconds() != 0:
            raise ValueError(f'Date UTC attendue : {chemin}')
        dates.append(date)
    return max(dates).date().isoformat()
