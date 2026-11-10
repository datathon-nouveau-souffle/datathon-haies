import unittest
from rapporter import comparer, produire, rangs_moyens, spearman, tete


def variante(paires, reference=100):
    return {'reference_paires': reference, 'valeurs': [
        {'source_uid': str(i), 'paires_perdues': n} for i, n in enumerate(paires)]}


class TestsD03(unittest.TestCase):
    def test_rangs_moyens_et_correlation(self):
        self.assertEqual(rangs_moyens([4, 4, 1]), [1.5, 1.5, 3])
        self.assertAlmostEqual(spearman([4, 4, 1], [1, 1, 4]), -1)
        # La formule sans correction des égalités donnerait une autre valeur.
        self.assertAlmostEqual(spearman([3, 2, 2, 1], [3, 3, 2, 1]), 5 / 6)

    def test_constantes_petits_effectifs(self):
        for a, b in [([], []), ([1], [2]), ([1, 1], [1, 2]), ([1, 2], [2, 2])]:
            self.assertIsNone(spearman(a, b))

    def test_top_avec_egalites_et_zeros(self):
        valeurs = variante(list(range(100, 52, -1)) + [33]*8 + [0]*4)['valeurs']
        self.assertEqual(len(tete(valeurs)), 56)
        self.assertEqual(tete(variante([0, 0])['valeurs']), set())
        self.assertEqual(len(tete(variante([1, 2, 0])['valeurs'])), 2)

    def test_alignement_ids_et_union_des_positifs(self):
        a, b = variante([3, 2, 0, 0]), variante([0, 2, 3, 0])
        attendu = comparer(a, b)
        self.assertAlmostEqual(attendu['jaccard'], 1/3)
        self.assertAlmostEqual(attendu['spearman'], -1)
        b['valeurs'].reverse()
        self.assertEqual(attendu, comparer(a, b))

    def test_incomplet_reference_nulle_et_groupes_vides(self):
        a = variante([3, 2, 0])
        for b in [variante([3, None, 0]), variante([0, 0, 0], 0), variante([3, 2])]:
            self.assertEqual(comparer(a, b), {'jaccard': None, 'spearman': None})
        self.assertEqual(comparer(variante([0, 0]), variante([0, 0])), {'jaccard': None, 'spearman': None})

    def test_aucune_mutation_et_denominateurs_distincts(self):
        a, b = variante([3, 2, 0]), variante([6, 4, 0], 200)
        a['variante_id'], b['variante_id'] = 'ref', 'autre'
        entree = {'reference_id': 'ref', 'variantes': [a, b]}
        sortie = produire(entree)
        self.assertNotIn('comparaison', entree['variantes'][0])
        self.assertEqual(sortie['variantes'][1]['comparaison'], {'jaccard': 1, 'spearman': 1})
        self.assertEqual(sortie['variantes'][1]['reference_paires'], 200)


if __name__ == '__main__':
    unittest.main()
