"""Compatibilité : récupération des six couches IGN référencées."""
from pathlib import Path
import subprocess, sys
script = Path(__file__).with_name('telecharger.py')
for name in ['haie', 'formation_vegetale', 'troncon_de_route', 'troncon_de_voie_ferree', 'batiment', 'troncon_hydrographique']:
    subprocess.run([sys.executable, str(script), '--source', 'IGN/' + name] + sys.argv[1:], check=True)
