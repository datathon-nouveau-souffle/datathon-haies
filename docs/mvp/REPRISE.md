# État courant et reprise autonome

Mise à jour : 10 novembre 2026. Ce fichier est le **point courant unique** ; le journal reste l’historique daté. Avant toute intervention, vérifier Git, les PR et les modifications locales : les liens ci-dessous ne dispensent pas de cette vérification.

## Version publiée

- Étapes1–18 fusionnées par PR39 ; corrections PR40 et contexte à la demande PR41 fusionnés.
- Main constatée avant nettoyage : `90f28488793d2bf99ec24bbd373deecd618e214a` ; [PR41 clôturée](https://github.com/datathon-nouveau-souffle/datathon-haies/pull/41).
- [Release finale `mvp-final-2026-11-10`](https://github.com/datathon-nouveau-souffle/datathon-haies/releases/tag/mvp-final-2026-11-10), ZIP `haies-livraison-90f28488793d.zip`, 20142807 octets ; SHA-256 `6fd1c513b2bd0b1fee3a7ce9b195be99be9417676c3e34962ce681570daeac20`.
- [Lancement sans compilation](../../README.md#télécharger-et-ouvrir-lapplication), [développement](../DEVELOPPER.md), [reproduction](../REPRODUIRE.md), [documents historiques](../HISTORIQUE.md).

## Vérifications de la version publiée

Sur d70779a, arbre source identique au commit de fusion90f2848 : npm ci/build,218tests+1ignoré puis219sur paquet réel ;113parcoursChromium+5ignorés existants. [CI Linux réussie](https://github.com/datathon-nouveau-souffle/datathon-haies/actions/runs/42773343855) :49testsPython+3sous -O ;51testsPython locaux, incluant les2tests de date. ZIP du commit de fusion reconstruit et extrait :0lecture de contexte initiale puis1à l’activation après préparation hors ligne ; scénario2719→2739 et exportsJSON/CSV/HTML contrôlés. Ces preuves concernent cette révision, pas un futur changement.

## Science et limites maintenues

D01 : influence_paires_bois_v1,2719paires de référence,15520haies/610bois ; dpc et metadata.indicateur null. D02 : couverture10m/seuilstrict50%,6224candidats/165indéterminés ; pas regroupement de sites entre années. D03 : classement sensible aux raccords, pas de robustesse écologique ni dispersion/poids des bois validés. Treize scénarios isolés positifs et6211gains nuls ; ne pas sommer les gains.

Réseau H11 entier ; statistiques/historique découpés au site officiel. Routes/hydro : contexte visuel seulement, lecture à la demande ; la préparation hors connexion explicitement demandée copie tout le corpus. Référence2016 ne décrit pas le terrain actuel. Ni foncier, coût, faisabilité ni effets biologiques validés. Firefox/WebKit/lecteurs d’écran/Windows non testés pour cette remise. Code MIT ; licences des données et composants distinctes. Aucun déploiement.

## Contribution courante : nettoyage documentaire

Branche `codex/nettoyage-documentation` depuis90f2848. Mandat : clarifier les entrées, indexer les documents historiques et corriger les indications périmées, sans changement de code, données, paramètres, release ou chemins de calcul. [Inventaire et contrôles](../NETTOYAGE_DEPOT.md). La PR doit être relue ; **attendre l’autorisation de Rayan avant fusion**. Aucune nouvelle étape19.

Les anciennes PR2/3/5, branches, tags et copies locales sont préservés. Quatre copies locales préexistantes avaient des modifications lors de l’inventaire : ne pas les nettoyer, réinitialiser ou déplacer. Reprise suivante : lire le rapport de nettoyage, vérifier le diff de sa PR et ses contrôles, puis attendre la décision de fusion. Les questions de conservation de branches et de clôture des anciens lots restent séparées.
