import hashlib,json,tempfile,unittest,zipfile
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
                with self.assertRaises(AssertionError):verifier_paquet(p,m,'actuel',b'MIT')

if __name__=='__main__':unittest.main()
