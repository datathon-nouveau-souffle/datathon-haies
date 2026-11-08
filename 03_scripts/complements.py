"""Récupération des archives identifiées, sans sélection par rang de recherche."""
from pathlib import Path
import subprocess, sys
script = Path(__file__).with_name('telecharger.py')
for name in ['H11_archive', 'natura', 'grain', 'humides', 'habitats', 'tvb2']:
    subprocess.run([sys.executable, str(script), '--source', name] + sys.argv[1:], check=True)
