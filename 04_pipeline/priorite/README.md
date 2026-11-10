# Priorité structurelle — D01 / étape 11

[Décision et interprétation](../../docs/mvp/DECISION_D01.md). Le moteur consomme les segments L2 sans les réécrire. Ne pas confondre valeur structurelle et dPC, parent et segment, ou zéro calculé et résultat manquant.

## Reproduire

Commandes exécutées depuis la racine avec l’environnement `.venv-socle` existant (Python 3.9.6, GeoPandas1.0.1, Shapely2.0.7, NetworkX3.2.1), sans installation ni mise à jour :

```sh
python -m unittest discover -s 04_pipeline/priorite -p 'test_*.py'
python 04_pipeline/priorite/preparer.py --racine . --sortie 04_pipeline/priorite/reference
python 04_pipeline/priorite/comparer_pc.py
```

Les commandes écrivent uniquement dans ce dossier. Les GeoPackages/CSV d’entrée restent dans L2 ; empreintes exactes dans `reference/controle.json`. Le temps est mesuré, pas une garantie de performance. Pour rejouer sans écraser la preuve : changer --sortie, puis comparer les valeurs (la durée varie). `comparer_pc.py` lit le produit `reference/priorites.json`.

## Produit séparé v1.0

`reference/priorites.json` : schema_version1.0, fictif=false, millesime2016, metric_id `influence_paires_bois_v1`, unite `pourcent_paires_reference`, reference_paires2719, paramètres canoniques et SHA256, valeurs par source_uid parent {paires_perdues entier, valeur en % ou null, rang dense ou null}. Tous les parents du catalogue sont présents ; ID/valeur/paramètres ne doivent pas être modifiés par l’interface. Parametres_hash exclut son propre champ, UTF8 JSON trié sans espaces, même convention que le cœur.

Une restauration éventuelle doit être calculée isolément sur une copie et le même dénominateur de référence ; aucun produit de restauration ici. Les termes paires perdues mesurent un retrait interne hypothétique du modèle, pas une disparition observée.

Le cœur v0.2 de l’application reste intact, `metadata.indicateur` et `dpc` restent null : la fonction d’affichage et le contrat exécutable du nouveau produit seront ajoutés à l’étape12. Aucun transfert vers `data/` ou `public/data/` dans cette étape.

**Étape 12 :** le produit est copié sans modification dans `05_application/data/priorites.json` (test d’empreinte identique) et déclaré dans `paquet.json` ; contrat exécutable `priorites` 1.0 décrit dans `05_application/contracts/README.md`. Après un recalcul, recopier le fichier puis rejouer les tests : une copie divergente est refusée par le test d’empreinte. Le cœur v0.2 reste intact (`dpc`/`indicateur` null).

## Contrôles

Le calcul optimisé ne visite que les composantes touchées par les enfants du parent. La référence de paires reste globale et constante. Recalcul complet sur 32 parents réels et sur groupes multi-arêtes synthétiques ; cinq tests réussis (les boucles synthétiques testent 80 retraits supplémentaires). Les contacts bois–bois sont indispensables : un contrôle de partition complète par IDs empêche leur omission.

`comparaison_pc.json` expose les numérateurs total/inter-bois séparés, les paramètres expérimentaux et les 24 écarts optimisé/complet. Copie PC L2 existante réutilisée, aucune dépendance Axel importée depuis une branche non fusionnée. Les 100/500/1000m des essais ne sont pas adoptés dans D01 et ne règlent pas D03. Les résultats PC sont un échantillon ciblé, pas un classement complet validé.
