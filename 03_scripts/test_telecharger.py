"""Contrôle hors réseau du parcours du registre (régression : entrées hors 02_donnees/brut)."""
import json, sys, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import telecharger

class RegistreTest(unittest.TestCase):
    def test_entrees_hors_brut_ignorees(self):
        entries = json.loads((telecharger.ROOT/'02_donnees/registre_telechargements.json').read_text())
        labels = [telecharger.label_brut(e) for e in entries]
        self.assertIn('H11_archive', labels)
        hors = [e['manifest'] for e, l in zip(entries, labels) if l is None]
        self.assertTrue(hors and all(not m.startswith('02_donnees/brut/') for m in hors))
        self.assertEqual(len(set(l for l in labels if l)), len([l for l in labels if l]))

if __name__ == '__main__':
    unittest.main()
