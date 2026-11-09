"""Provenance d’un cliché historique, sans héritage des résultats du réseau 2016."""
from copy import deepcopy


def sources_historique(sources, annee, empreintes, emprise_sha256):
    h11 = deepcopy(next(s for s in sources['sources'] if s['source_id'] == 'H11'))
    h11.update(millesime=annee, titre=f'H11 DREAL — haies et boisements, état {annee}', couches=['troncons', 'boisements'],
               entrees_sha256=empreintes,
               transformations=[
                   f'Couches haies et bois {annee} de H11 ; identifiants de ce cliché, dates brutes conservées.',
                   'Consultation descriptive : intersection du périmètre officiel FR2502014, mesures EPSG:2154 avant simplification.',
                   'Affichage EPSG:4326, simplification 1 m avec repli sur original si écart de longueur ou surface supérieur à 2 %. Aucun réseau ni priorité calculé pour cette copie.'
               ])
    resultat = [h11]
    pilote = next((s for s in sources['sources'] if s['source_id'] == 'pilote_fr2502014'), None)
    if pilote:
        pilote = deepcopy(pilote)
        pilote.update(couches=['troncons', 'boisements'], empreinte_sha256=emprise_sha256,
                      transformations=['Périmètre officiel FR2502014 utilisé pour découper ce cliché historique, sans tampon.'])
        resultat.append(pilote)
    return {'schema_version': sources['schema_version'], 'sources': resultat}
