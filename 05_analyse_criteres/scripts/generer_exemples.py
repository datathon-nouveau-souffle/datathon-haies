# -*- coding: utf-8 -*-
from pathlib import Path
import csv,json
D=Path(__file__).resolve().parents[1]
with (D/'resultats/sondage_descripteurs.csv').open() as f:rows=[r for r in csv.DictReader(f) if r['rayon_test_m']=='100']
select=[next(r for r in rows if r['source_uid'].endswith(':6271')),next(r for r in rows if r['strate']=='D01_nul')]
out=[]
for r in select:
 p=int(r['paires_perdues']);prairie=float(r['part_prairies_pelouses_naturelles']);d=float(r['diversite_couverture_descriptive'])
 texte=f"Le retrait de cette haie sépare {p} paires de bois dans le réseau de 2016." if p else "Son retrait ne sépare aucune paire de bois dans le calcul de référence. Cela ne signifie pas absence d’intérêt écologique."
 contexte=f"Dans le voisinage exploratoire de 100 m, les prairies et pelouses naturelles cartographiées occupent {prairie:.1%} de la surface."
 out.append({'source_uid':r['source_uid'],'nature_exemple':'réel, descripteurs exploratoires, aucune note globale adoptée','reseau_millesime':2016,'rayon_test_m':100,'score_global':None,'raison_score_global_null':'formules, interprétation et pondérations à valider','criteres':{'C_part':p/2719,'P_prairies_seulement':prairie,'D_descriptif_K6':d},'explication_courte':texte,'contexte_separe':contexte,'reserve':'Contexte cartographié ; ni qualité écologique globale ni état actuel de terrain démontrés.'})
(D/'resultats/exemples_explications.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
text=['# Exemples d’explications pour l’IHM','','Propositions de contenu uniquement : le design reste à Marius. Exemples réels issus du sondage ; aucune note globale n’est adoptée.','']
for x in out:text += ['## '+x['source_uid'],'',x['explication_courte'],'',x['contexte_separe'],'',x['reserve'],'']
text+=['## Quand une future note sera disponible','','Afficher le libellé de l’indice et sa version, la valeur, les deux contributions calculées les plus importantes et la couverture des critères. Employer « explique la note de cet indice », jamais « prouve que cette haie protège telle espèce ».','','Si une donnée manque : « La note globale n’est pas calculée : [critère] n’est pas renseigné. Les autres résultats restent consultables. » Ne pas afficher zéro ni comparer ce cas avec une note complète.','','Pour l’eau : « Ce tracé est proche d’un cours d’eau cartographié. Son effet sur l’eau n’a pas été évalué. »','','Pour une restauration : « Dans ce scénario isolé, cette liaison ajoute 20 paires de bois reliées pour environ 240 m de haie. Faisabilité à vérifier sur le terrain. » Cet exemple correspond au scénario11982 ; il n’est pas additionnable aux autres gains.','']
(D/'EXEMPLES_IHM.md').write_text('\n'.join(text))
