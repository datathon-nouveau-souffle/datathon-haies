"""Régressions sur la normalisation et les jointures de l'indice."""

import unittest

from calculer_indice import finaliser_scores, index_unique


def valeur(propre, voisine=None, attendues=0, connues=0, raison=None):
    return dict(score_propre=propre, score_voisinage=voisine,
                nombre_voisins=attendues, nombre_voisins_renseignes=connues,
                raison_absence=raison)


class TestIndice(unittest.TestCase):
    def test_aucun_score_combine_conserve_les_causes(self):
        mos = valeur(None, raison='Voisinage partiellement couvert par le MOS')
        voisine = valeur(.4, attendues=1)
        self.assertEqual(finaliser_scores([mos, voisine]), (None, None, 'Aucun score combiné calculable'))
        self.assertIn('MOS', mos['raison_absence'])
        self.assertIn('voisine', voisine['raison_absence'])
        self.assertIsNone(mos['score'])
        self.assertIsNone(voisine['score'])

    def test_reference_constante(self):
        haie = valeur(.3)
        self.assertEqual(finaliser_scores([haie]), (.3, .3, 'Référence constante'))
        self.assertIsNone(haie['score'])
        self.assertEqual(haie['raison_absence'], 'Référence constante')

    def test_zero_est_un_score_et_les_manquants_ne_changent_pas_les_bornes(self):
        bas, haut = valeur(0), valeur(1)
        manquante = valeur(.5, attendues=1)
        self.assertEqual(finaliser_scores([bas, haut, manquante]), (0, 1, None))
        self.assertEqual((bas['score'], haut['score']), (0, 1))
        self.assertIsNone(manquante['score'])

    def test_doublon_refuse(self):
        with self.assertRaisesRegex(ValueError, 'dupliqué'):
            index_unique(['h:1', 'h:1'], lambda uid: uid, 'H11')
