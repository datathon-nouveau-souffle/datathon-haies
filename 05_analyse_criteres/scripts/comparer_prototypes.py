# -*- coding: utf-8 -*-
"""Comparaisons sur121haies, aucune note officielle. Plan explicite avant exécution."""
from pathlib import Path
import json,math
import pandas as pd
from normalisation import connexion,agregation
D=Path(__file__).resolve().parents[1]
x=pd.read_csv(D/'resultats/sondage_descripteurs.csv')
res=[]
def groupe(s,k=20):
 seuil=sorted(s.values,reverse=True)[min(k,len(s))-1]
 return set(s.index[s>=seuil])
for rayon in [50,100,250]:
 t=x[x.rayon_test_m==rayon].set_index('source_uid');base=t.paires_perdues;g0=groupe(base)
 for mode in ['part','log_reference']:
  C=t.paires_perdues.map(lambda v:connexion(int(v),2719,mode))
  # P correspond ici aux seules prairies/pelouses, pas au futur P incluant les vergers.
  B=(t.part_prairies_pelouses_naturelles+t.diversite_couverture_descriptive)/2
  for poidsT in [.3,.5,.7]:
   composite=poidsT*C+(1-poidsT)*B;g=groupe(composite)
   rho=base.rank(method='average').corr(composite.rank(method='average'))
   res.append({'rayon_test_m':rayon,'normalisation_connexion':mode,'poids_reseau':poidsT,'poids_paysage':1-poidsT,'spearman_vs_d01_sur121':rho,'jaccard_groupes20_avec_egalites':len(g&g0)/len(g|g0),'taille_groupe_d01':len(g0),'taille_groupe_prototype':len(g),'haies_d01_nulles_dans_groupe_prototype':int((base.loc[list(g)]==0).sum())})
(D/'resultats/comparaison_exploratoire.json').write_text(json.dumps({'statut':'SIMULATION DE SENSIBILITE, ni poids adoptés ni indice final','univers':121,'avertissement':'échantillon stratifié ; P=prairies/pelouses seulement ; H non calculé ; D descriptif dont le sens est à valider ; rayons expérimentaux ; aucun effet biologique démontré','plan':'18variantes=3rayons×2normalisations×3poids familiaux ; groupe20avec égalités ; aucune qualification de robustesse','resultats':res},ensure_ascii=False,indent=2))
print('18 variantes exploratoires comparées.')
