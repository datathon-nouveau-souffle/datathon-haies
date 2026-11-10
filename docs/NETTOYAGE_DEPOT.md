# Nettoyage documentaire du dépôt — 10 novembre 2026

## Périmètre et conservation

Branche `codex/nettoyage-documentation` depuis main `90f28488793d2bf99ec24bbd373deecd618e214a`. Mandat : documentation et navigation uniquement ; PR à relire, aucune fusion autorisée. Aucun code applicatif, paramètre scientifique, donnée, contrat, branche, tag ou release supprimé ou déplacé. Après autorisation complémentaire de Rayan,37Markdown sont regroupés dans GUIDE_PROJET.md et retirés de la version courante ; la table en fin de rapport fournit chaque original et sa section de synthèse. Le seul utilitaire adapté est le vérificateur de documentation, pour suivre ce nouveau point d’entrée.

## Inventaire constaté avant modification

- Main et tag `mvp-final-2026-11-10` pointent vers90f2848 ; PR40/41 fusionnées. 35branches distantes avant publication du nettoyage ; elles restent conservées.
- Trois PR ouvertes : [#2](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/2), [#3](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/3), [#5](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/5). Aucune fermeture ni fusion effectuée.
- Trois releases publiées : finale, socle brut, données régionales ; liens dans [HISTORIQUE](../GUIDE_PROJET.md#historique). Le socle brut contient une archive de242274808octets ; les données régionales sont distribuées en plusieurs archives distinctes, sans prétendre qu’elles sont toutes utilisées par le MVP.
- ZIP final publié :20142807octets ; SHA-256 fourni par GitHub `6fd1c513b2bd0b1fee3a7ce9b195be99be9417676c3e34962ce681570daeac20`, identique à la remise locale. Asset et release non modifiés par le nettoyage.
- 20copies Git locales inventoriées en lecture seule, incluant la nouvelle copie de nettoyage alors propre. Quatre copies préexistantes ont un état non vide (1,32,177et1entrées dans git status). Aucun de leurs fichiers n’a été modifié, déplacé, ajouté au commit ou réinitialisé.
- À la base publiée :606fichiers suivis,38017390octets dans la copie. Répartition :391fichiers applicatifs,73pipeline,67docs,19registres/outils de données,13contrôles, autres fichiers de cadrage/scripts/configuration.

## Constats et corrections

| Constat vérifié | Intervention | Conservation et justification |
|---|---|---|
| README arrêté au8novembre : pas de graphe, pilote non confirmé, pas de lien vers le paquet | README orienté téléchargement, double décompression et lancement ; parcours utilisation/développement/reproduction | [README original intégral](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/90f28488793d2bf99ec24bbd373deecd618e214a/README.md) dans Git ; aucun second exemplaire lourd |
| DEMARRER et reprise attendent encore les fusions40/41 | DEMARRER devient une orientation courte ; REPRISE unique décrit la version publiée et la mission de nettoyage | [Reprise d’origine](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/90f28488793d2bf99ec24bbd373deecd618e214a/docs/mvp/REPRISE.md), journal daté inchangé hors nouvelle entrée |
| Fiche de référence, PLAN_MVP et vérifications de conception contiennent des attentes devenues historiques | Avertissement de lecture daté et index historique ; paragraphes d’origine conservés | Aucun arbitrage scientifique ou réglementaire ajouté ; D01–D03 et règlement intacts |
| Comptes rendus applicatifs et contexte mélangent étapes passées et version courante | Bandeau courant, liens vers REPRISE ; anciennes commandes/preuves conservées avec leur date | Pas de réécriture des anciennes recettes en attestations de la nouvelle version |
| Notice de livraison parle du retrait du contexte de PR40 alors qu’il est livré depuis PR41 | Introduction précisant release, ZIP intérieur, MIT et intégration41 | Corps historique et champ `{COMMIT}` de l’assembleur conservés ; aucune modification du paquet publié |
| Catalogue régional et socle reçus risquent d’être confondus avec entrées du calcul | Guide de reproduction et liens vers la traçabilité | Les exclusions et usages partiels restent explicités ; aucune nouvelle base intégrée |
| Noms proches de scripts d’acquisition | Rôles documentés sans déplacement | `02_donnees/telecharger.py` lit sources.csv ; `03_scripts/telecharger.py` reconstruit le socle contrôlé, pas interchangeables |
| Statut structuré F03 encore « vérification PR41 » | Mise à jour de ETAT_DES_ETAPES : fusion41 et release constatées ; mission de nettoyage séparée | Étapes1–18 et leurs preuves historiques conservées ; aucune étape19 |

## Gros fichiers, copies et sorties générées

Les GeoPackages de référence L2 (`segmentation_reference/reseau_segments.gpkg`,6897664octets ; `export_minimal/reseau.gpkg`,5582848octets) et les GeoJSON applicatifs (tronçons6304615octets, boisements1094636octets) restent en place. Ils alimentent des contrôles ou consommateurs existants ; ce nettoyage ne prétend pas qu’ils sont inutiles. Les archives historiques et produits C1 sont des entrées de build, pas des ZIP temporaires de remise.

`04_pipeline/priorite/reference/priorites.json` et `05_application/data/priorites.json` font chacun1673440octets et sont identiques à l’octet (comparaison exécutée). C’est une duplication producteur/consommateur, documentée dans leurs contrats, non supprimée par cette mission. Une éventuelle compression modifierait le build et ferait l’objet d’une intervention technique distincte.

Aucun doublon strict trouvé parmi les fichiers `.md` et `.py` suivis de plus de150octets (groupement par SHA-256). Cela ne prouve pas l’absence de recouvrements sémantiques ou de copies dans d’autres formats. Les historiques, fixtures et sorties de référence sont gardés.

Les règles `.gitignore` existantes excluent dépendances, sorties de compilation/tests, bruts locaux et JSON extraits. Elles ne sont pas modifiées. Aucun nettoyage des fichiers ignorés ou du dossier partagé n’est effectué. Les ZIP prêts à utiliser sont dans les releases ; aucun ZIP supplémentaire n’est ajouté à Git.

## Organisation retenue

Les dossiers techniques restent identiques. Le README racine mène à trois parcours : utiliser la release, [développer](../GUIDE_PROJET.md#developper), [reproduire](../GUIDE_PROJET.md#reproduire). [REPRISE](../GUIDE_PROJET.md#etat) est le seul état courant ; [HISTORIQUE](../GUIDE_PROJET.md#historique) est un index de navigation, pas un deuxième journal. Les documents anciens restent à leurs adresses pour préserver liens et scripts.

## Vérifications de la première phase

Contrôles propres à ce nettoyage exécutés le10novembre2026 :

- `python3 docs/mvp/verifier_preparation.py` :19fonctions,18étapes,70répertoires,112documents du périmètre MVP valides.
- Contrôle étendu de tous les Markdown suivis ou ajoutés :155fichiers, aucune cible locale manquante. Les URL des trois releases et PR2/3/5 ont été confirmées par API ; les ancres externes ne font pas l’objet d’une validation exhaustive.
- Dans05_application : `npm ci` et `npm run build` réussis ; données de distribution1936Ko gzip,44fichiers hors ligne. Aucun paquet neuf n’a été publié ou substitué à la release.
- `npm test` :218réussis+1ignoré,27fichiers de tests réussis ; aucun nouveau test artificiel de prose ajouté.
- `git diff --check` et contrôle des chemins du diff : uniquement Markdown et ETAT_DES_ETAPES.json ; aucun fichier supprimé. Tous les produits non documentaires de data/ et pipeline comparés à la base : octets identiques.
- SHA du ZIP de remise comparé au digest de la release ; présence du ZIP intérieur, du lanceur demarrer.py et du port8000 confirmée. L’application publiée n’est pas reconstruite ou remplacée par ce nettoyage.

Les parcours navigateur et recettes de90f2848 restent des preuves historiques : pas de nouvelle validation écologique, et pas de prétention d’avoir relancé des calculs scientifiques. Le workflow GitHub de la PR complète les contrôles locaux ; lire son résultat avant toute décision de fusion.

## Décisions laissées ouvertes

- Fusion de cette PR : attendre l’autorisation de Rayan.
- Fermeture de PR2/3/5 ou suppression de branches : hors mandat et non effectuées ; examiner leurs commits avec leurs auteurs avant une décision.
- Compression ou retrait des copies de données et références L2 : aucun bénéfice démontré suffisant pour changer ici les consommateurs ; éventuelle PR technique séparée.
- La première phase ne supprimait aucun fichier. Rayan a ensuite explicitement autorisé la consolidation ; les37retraits sont listés ci-dessous avec leur preuve de conservation. Aucun déploiement ni remplacement de release.

## Consolidation autorisée par Rayan

Rayan demande une synthèse unique puis accepte explicitement le retrait des doublons. Guide courant : [GUIDE_PROJET](../GUIDE_PROJET.md). Les fichiers ci-dessous sont retirés de la version courante après synthèse de leurs informations utiles ; les anciennes annonces non implémentées et attentes de fusion ne sont pas reprises comme état actuel. Aucun code ni donnée supprimé. Les README scientifiques des pipelines, contrats, spécifications référencées par le suivi, décisions, audits/recettes et licences conservent un rôle distinct et restent en place.

| Fichier retiré | Synthèse | Original intégral conservé |
|---|---|---|
| `05_application/README.md` | [Guide#developper](../GUIDE_PROJET.md#developper) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/README.md) |
| `05_application/src/app/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/app/README.md) |
| `05_application/src/core/contracts/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/core/contracts/README.md) |
| `05_application/src/core/data/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/core/data/README.md) |
| `05_application/src/core/errors/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/core/errors/README.md) |
| `05_application/src/core/state/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/core/state/README.md) |
| `05_application/src/core/storage/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/core/storage/README.md) |
| `05_application/src/features/f01/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f01/README.md) |
| `05_application/src/features/f02/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f02/README.md) |
| `05_application/src/features/f03/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f03/README.md) |
| `05_application/src/features/f04/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f04/README.md) |
| `05_application/src/features/f05/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f05/README.md) |
| `05_application/src/features/f06/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f06/README.md) |
| `05_application/src/features/f07/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f07/README.md) |
| `05_application/src/features/f08/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f08/README.md) |
| `05_application/src/features/f09/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f09/README.md) |
| `05_application/src/features/f10/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f10/README.md) |
| `05_application/src/features/f12/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f12/README.md) |
| `05_application/src/features/f13/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f13/README.md) |
| `05_application/src/features/f15/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f15/README.md) |
| `05_application/src/features/f17/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f17/README.md) |
| `05_application/src/features/f18/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f18/README.md) |
| `05_application/src/features/f19/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f19/README.md) |
| `05_application/src/features/f21/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f21/README.md) |
| `05_application/src/features/f22/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f22/README.md) |
| `05_application/src/features/f24/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/features/f24/README.md) |
| `05_application/src/map/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/map/README.md) |
| `05_application/src/map/layers/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/map/layers/README.md) |
| `05_application/src/offline/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/offline/README.md) |
| `05_application/src/shared/format/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/shared/format/README.md) |
| `05_application/src/shared/ui/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/shared/ui/README.md) |
| `05_application/src/styles/README.md` | [Guide#architecture](../GUIDE_PROJET.md#architecture) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/05_application/src/styles/README.md) |
| `DEMARRER_ICI.md` | [Guide#orientation](../GUIDE_PROJET.md#orientation) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/DEMARRER_ICI.md) |
| `docs/DEVELOPPER.md` | [Guide#developper](../GUIDE_PROJET.md#developper) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/docs/DEVELOPPER.md) |
| `docs/HISTORIQUE.md` | [Guide#historique](../GUIDE_PROJET.md#historique) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/docs/HISTORIQUE.md) |
| `docs/REPRODUIRE.md` | [Guide#reproduire](../GUIDE_PROJET.md#reproduire) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/docs/REPRODUIRE.md) |
| `docs/mvp/REPRISE.md` | [Guide#etat](../GUIDE_PROJET.md#etat) | [Commit4256975](https://github.com/datathon-nouveau-souffle/datathon-haies/blob/4256975eea39c86ca10e25bdc7f8d544a649fd3b/docs/mvp/REPRISE.md) |

Les dossiers dont le README était le seul fichier suivi reçoivent un .gitkeep pour préserver l’arborescence requise. Le vérificateur documentaire lit désormais GUIDE_PROJET.md au lieu de DEMARRER_ICI.md. Les originaux restent dans Git ; la release finale est inchangée.

## Vérifications de la consolidation

119Markdown restants (155avant,37retirés,1guide ajouté), zéro cible locale manquante. Vérificateur :19fonctions,18étapes,70répertoires,79documents MVP/guide valides. Le journal antérieur est conservé exactement, seule une entrée est ajoutée. Les mentions historiques de README dans les preuves JSON renvoient à la version archivée, pas à une nouvelle preuve. Reconstruction et tests de la consolidation sont consignés dans la PR. Aucun remplacement de la release.

Contrôles après consolidation : `npm run build` réussi ; `npm test`218réussis+1ignoré (27fichiers). `python3 docs/mvp/verifier_preparation.py` et `git diff --check` réussis ; les70répertoires requis sont conservés. La réduction de155à119Markdown est mesurée par rapport à la première proposition de PR42 ; les trois nouveaux guides de cette première proposition sont également absorbés, donc pas ajoutés puis laissés à côté du guide unique.
