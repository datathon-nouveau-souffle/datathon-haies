import hashlib,json,tempfile,unittest,zipfile,subprocess,sys
from pathlib import Path
from integrite import verifier_paquet

class IntegriteTest(unittest.TestCase):
    def paquet(self, racine, commit='actuel', propre=True, contenu=b'valeur', duplique=False):
        f={'chemin':'data/x.json','octets':6,'sha256':hashlib.sha256(b'valeur').hexdigest()}
        m={'version':'v1','fichiers':[f]};p=racine/'local.zip'
        with zipfile.ZipFile(p,'w') as z:
            z.writestr('site/offline-manifest.json',json.dumps(m))
            z.writestr('site/build.json',json.dumps({'code_commit':commit,'arbre_propre':propre}))
            z.writestr('LICENCE_CODE.txt',b'MIT');z.writestr('site/data/x.json',contenu)
        return p,m
    def test_paquet_exact(self):
        with tempfile.TemporaryDirectory() as d:
            p,m=self.paquet(Path(d));self.assertTrue(verifier_paquet(p,m,'actuel',b'MIT')['arbre_propre'])
    def test_refus_version_source_arbre_modifie_et_fichier_altere(self):
        for kwargs in [{'commit':'ancien'},{'propre':False},{'contenu':b'autre!'}]:
            with self.subTest(kwargs=kwargs),tempfile.TemporaryDirectory() as d:
                p,m=self.paquet(Path(d),**kwargs)
                with self.assertRaises(ValueError):verifier_paquet(p,m,'actuel',b'MIT')

    def test_refus_sous_python_optimise(self):
        script = """import json,sys
from integrite import verifier_paquet
try:
    verifier_paquet(sys.argv[1],json.loads(sys.argv[2]),'actuel',b'MIT')
except ValueError:
    sys.exit(0)
sys.exit(1)
"""
        for kwargs in [{'commit':'ancien'},{'propre':False},{'contenu':b'autre!'}]:
            with self.subTest(kwargs=kwargs),tempfile.TemporaryDirectory() as d:
                p,m=self.paquet(Path(d),**kwargs)
                r=subprocess.run([sys.executable,'-O','-c',script,str(p),json.dumps(m)],cwd=Path(__file__).parent,capture_output=True,text=True)
                self.assertEqual(r.returncode,0,r.stderr)

if __name__=='__main__':unittest.main()
