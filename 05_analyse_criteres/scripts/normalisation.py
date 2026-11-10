"""Propositions de normalisation et agrégation prudente ; aucun poids adopté."""
import math

def unite(x):
    if x is None:return None
    if not isinstance(x,(int,float)) or isinstance(x,bool) or not math.isfinite(x) or not 0<=x<=1:raise ValueError('Valeur normalisée invalide')
    return float(x)

def part(x,total):
    if x is None or total is None:return None
    if not math.isfinite(x) or not math.isfinite(total) or x<0 or total<0 or x>total:raise ValueError('Numérateur/dénominateur incohérent')
    return None if total==0 else x/total

def connexion(paires,reference,mode='part'):
    p=part(paires,reference)
    if p is None:return None
    if mode=='part':return p
    if mode=='log_reference':return math.log1p(paires)/math.log1p(reference)
    raise ValueError('Normalisation non documentée')

def shannon_fixe(aires,k):
    if k<2 or len(aires)>k or any(not math.isfinite(x) or x<0 for x in aires):raise ValueError('Classes/surfaces invalides')
    total=sum(aires)
    if total==0:return None
    return -sum((x/total)*math.log(x/total) for x in aires if x>0)/math.log(k)

def proximite(distance,echelle):
    """Échelle à justifier ; proximité descriptive, jamais effet biologique implicite."""
    if distance is None:return None
    if not math.isfinite(distance) or distance<0 or not math.isfinite(echelle) or echelle<=0:raise ValueError('Distance/échelle invalide')
    return math.exp(-distance/echelle)

def agregation(valeurs,poids):
    """Pas de renormalisation silencieuse quand une valeur manque."""
    if set(valeurs)!=set(poids) or not poids:raise ValueError('Critères différents ou absents')
    if any(not isinstance(w,(int,float)) or isinstance(w,bool) or not math.isfinite(w) or w<0 for w in poids.values()):raise ValueError('Poids invalides')
    if not math.isclose(sum(poids.values()),1,abs_tol=1e-12):raise ValueError('Somme des poids différente de1')
    v={k:unite(x) for k,x in valeurs.items()}
    couv=sum(poids[k] for k,x in v.items() if x is not None)
    contributions={k:poids[k]*x for k,x in v.items() if x is not None}
    borne_basse=sum(contributions.values());borne_haute=min(1.,borne_basse+1-couv)
    incomplets=[k for k,x in v.items() if x is None and poids[k]>0]
    return {'score':None if incomplets else borne_basse,'couverture_ponderee':couv,'borne_basse':borne_basse,'borne_haute':borne_haute,'manquants':incomplets,'contributions':contributions}

def domination_certaine(a,b):
    return a['borne_basse']>b['borne_haute']
