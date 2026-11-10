# Reprise de l’étude des critères — 10 novembre 2026

## Mission et frontière
Rayan et cet assistant travaillent uniquement sur données, critères et calculs. Marius et ses camarades gèrent le design. Ne pas modifier l’application pendant cette étude. Ne pas reprendre les exemples de valeurs de la maquette comme des données scientifiques.

Le prompt utilisateur demande : audit des sources, formules normalisées 0–1, agrégation proposée, validation, explications courtes. Présenter les décisions à trancher avant un classement définitif. Historique exclu de la note ; préservation et restauration séparées ; espèces conditionnelles aux données.

## Fichiers de départ
- Socle réel : `../02_donnees/preparees/`,19 GeoPackages,EPSG:2154.
- Documentation : `../GUIDE_SOCLE.md`, `../02_donnees/REGISTRE.md`, `CHAMPS_UTILISATION.md`, `DICTIONNAIRE.md`, manifeste de téléchargements.
- Catalogue fourni : `../20261012_Données Datathon Normandie 2026_VF.docx`.
- Source livrée : `/Users/rayanramdani/Desktop/haies-livraison-90f28488793d/refonte-source/datathon-haies-90f28488793d/`.
- Données d’affichage de référence et produits C1 : sous 05_application/data et site/data dans la livraison.
- Environnement local existant : `../.venv-socle/bin/python`,GeoPandas 1.0.1,Shapely 2.0.7,PyProj 3.6.1. Ne pas mettre à niveau sans nécessité.

## Constat initial — à confirmer par audit exécuté
Le socle contient les 19 couches annoncées, y compris MOS, eau, obstacles, grain et SRCE. Les registres signalent MOS couvrant le pilote, habitats détaillés quasi absents du pilote, mesures physiques des haies IGN vides et aucun export ODIN. Ces déclarations ne remplacent pas les contrôles de fichiers.

## Questions adressées à Rayan
Profil général de contexte bocager ou groupes d’espèces cibles ? Accès/export ODIN déjà disponible ? Audit indépendant de ces réponses en cours.

## Discipline de reprise
Lire les rapports et preuves de ce dossier avant de recommencer. Aucun poids, rayon de voisinage, seuil ou score final n’est validé par leur seule proposition. Ne jamais convertir une donnée manquante en 0. Ne pas additionner les gains des scénarios isolés. Conserver les géométries et produits officiels ; créer les résultats dans ce dossier.

## État à la clôture de cette phase

Tous les livrables demandés avant classement définitif sont dans ce dossier : audit, grille/formules, agrégation proposée, protocole, exemples et bibliographie. Le README donne l’ordre de lecture.

**Décisions explicites de Rayan reçues pendant le travail :** indice général de contexte bocager, profils d’espèces plus tard ; utilisation de son compte ODIN dans Chrome autorisée. Le design est hors de notre mission. Aucun score global ni poids n’a été adopté.

**Exécuté :** 19 couches auditées ; licences de neuf fiches data.gouv + MOS/Etalab relues ; catalogue organisateurs et Google Doc lus ; export ODIN observations et métadonnées réussi ; 121 haies/363 voisinages sondés ; 18 simulations comparées ; 11 tests mathématiques réussis ; paire de scénarios identiques vérifiée sur les géométries originales.

**ODIN :** export de contrôle uniquement sur Gacé, 3 875 observations, 72 jeux cités mais 68 lignes de métadonnées. Noms et géométries absents de la copie dérivée. Les 62 observations sensibles sont exclues de cette copie. Les bruts personnels restent dans Téléchargements et ne doivent pas être diffusés ou ajoutés à Git. Leur localisation exacte est dans scripts/auditer_odin.py, remplaçable par variables d’environnement. Les valeurs floutées/communales ne doivent jamais être attribuées à une haie par leur centroïde.

**Conclusions importantes :** MOS couvrant ; habitats détaillés presque absents du pilote ; structure physique des haies IGN non renseignée ; ODIN utile au contexte mais pas prêt pour noter une haie ; normalisation décisive pour les classements ; 13 scénarios correspondent à 12 tracés distincts. Les gain nuls des candidats restent des zéros calculés, les indéterminés des nulls.

## Commandes reproductibles

Depuis `/Users/rayanramdani/Documents/ChatGPT/datathon` :

```sh
.venv-socle/bin/python analyse-criteres-2026-11-10/scripts/auditer_socle.py
.venv-socle/bin/python analyse-criteres-2026-11-10/scripts/sonder_criteres.py
.venv-socle/bin/python analyse-criteres-2026-11-10/scripts/comparer_prototypes.py
.venv-socle/bin/python analyse-criteres-2026-11-10/scripts/auditer_restaurations.py
.venv-socle/bin/python analyse-criteres-2026-11-10/scripts/generer_exemples.py
.venv-socle/bin/python -m unittest discover -s analyse-criteres-2026-11-10/scripts -p 'test_*.py'
```

Scripts réseau et ODIN à relancer seulement si nécessaire ; ils peuvent actualiser les preuves et dépendre du compte/cliché :

```sh
.venv-socle/bin/python analyse-criteres-2026-11-10/scripts/verifier_sources.py
.venv-socle/bin/python analyse-criteres-2026-11-10/scripts/auditer_odin.py
.venv-socle/bin/python analyse-criteres-2026-11-10/scripts/rediger_audit.py
.venv-socle/bin/python analyse-criteres-2026-11-10/scripts/formater_markdown.py
```

Sur un autre poste, placer le socle sous `02_donnees/preparees` dans le parent de ce dossier. Recréer un environnement selon `../requirements.txt` et utiliser son Python. Configurer `HAIES_DONNEES_APPLICATION` vers le répertoire contenant priorites.json/troncons.geojson/candidats.json/restaurations.json. Pour ODIN, `HAIES_ODIN_OBSERVATIONS` et `HAIES_ODIN_METADATA` indiquent les exports à auditer. Ne jamais copier un mot de passe ou un cookie dans les scripts.

`auditer_socle.py` attend les 19 couches de ce cliché ; il refuse un inventaire incomplet. Les scripts consomment les sources en lecture seule et écrivent dans resultats/ et preuves/. Pour comparer à cette phase, archiver ces résultats avant de les régénérer avec d’autres données. Les sources géographiques volumineuses et les bruts ODIN ne sont pas inclus dans l’archive de relais.

## Prochaine action utile

Faire trancher la définition de H (contexte ou perte pondérée), la normalisation de C, les classes P, le sens de D, le voisinage et les familles/poids. Tester ces choix sur l’ensemble des haies avant un classement définitif. L’eau et les obstacles restent des contextes/alertes tant que leur sens dans l’objectif n’est pas justifié. Développer H après le choix ; la formule est proposée, aucun résultat H n’est prétendu calculé.

Pour la restauration, gérer les deux provenances du tracé 11982/10564 avant de parler de projets distincts. Fixer la population de comparaison et l’échelle de normalisation de l’efficience avant le classement. Préserver les calculs officiels existants.

Le Google Doc consulté est celui intitulé « Datathon » : https://docs.google.com/document/d/11X1oUxIcj0hchImyplwIHbhJeTEgz0sUct7iqcBBtsI/edit . Une ancienne mention « aucun export ODIN » dans ce document est historique, désormais dépassée par l’export exécuté dans cette phase.

## Limites de validation

Aucune validation écologique de terrain, aucun nouveau modèle de dispersion, aucun score espèces, aucun H calculé et aucun classement régional. Le sondage est stratifié et n’est pas une estimation représentative. Les simulations n’ont pas de poids adoptés. Les tests vérifient les fonctions mathématiques, pas les hypothèses écologiques. La requête Python de sources signale une ancienne bibliothèque TLS (LibreSSL) mais les requêtes contrôlées ont répondu 200 ; l’environnement scientifique n’a pas été mis à niveau.

## Archive de relais

`../relais-criteres-haies-2026-11-10.zip` contient rapports, scripts, résultats, preuves techniques et charte ODIN. Les GeoPackages et les exports ODIN bruts ne sont pas embarqués. Le livre OCDE et la copie intégrale du Google Doc restent dans les preuves locales et sont volontairement exclus de l’archive ; leurs références restent dans les rapports. Le manifeste décrit l’étude locale et indique ces exclusions de l’archive.
