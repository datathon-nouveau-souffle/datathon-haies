"""Récupération du MOS de l'Orne sur l'emprise de travail."""
from pathlib import Path
import subprocess, sys
subprocess.run([sys.executable, str(Path(__file__).with_name('telecharger.py')), '--source', 'MOS61'] + sys.argv[1:], check=True)
