# État courant et reprise autonome

9 novembre2026 — Codex pour Rayan. Étapes1–18 et corrections d’audit intégrées dans main : PR40, a166914. Licence du code MIT validée ; données LO2 et bibliothèques distinctes. Aucun déploiement.

## Lot actif : PR41, contexte à la demande

Rayan autorise explicitement la finalisation et la fusion après contrôles. Branche codex/contexte-f03-separe, initialement depuis main9b696db puis synchronisée avec maina166914. Anciennes PR2/3/5 et travaux locaux préservés. Routes/hydro restent des repères visuels ; aucun score, croisement de faisabilité ou paramètre scientifique ajouté.

La remarque de Marius est traitée : contexte.json (4833675octets servis,595747gzip) n’est plus lu au démarrage. Première activation : lecture/validation de structure et provenance ; activations simultanées partagent une seule promesse, résultat valide réutilisé. Échec : message local et possibilité de réessayer ; sélection/carte préservées, réponse tardive d’une ancienne vue ignorée. La préparation hors connexion, explicitement demandée, télécharge le corpus complet avant de couper le réseau ; ensuite la couche s’active depuis la copie locale. Date de fin d’acquisition UTC lue au registre ; millésime d’observation null.

## Science et limites

D01 : influence_paires_bois_v1,2719paires de référence,15520haies/610bois ; dpc et metadata.indicateur null. D02 : couverture10m/seuilstrict50%,6224candidats/165indéterminés, objets distincts entre années. D03 : proximité haie–haie et haie–bois, classement sensible aux raccords ; pas de robustesse écologique ni dispersion/poids de bois validés. Scénarios réels isolés :13gains positifs,6211nuls, jamais sommés.

Réseau H11 entier ; statistiques/historique découpés au site officiel. Aucun terrain actuel, effet biologique, foncier ou coût validé. Firefox/WebKit/lecteurs d’écran/Windows non testés. Linux et macOS vérifiés pour PR40 ; PR41 requiert ses propres contrôles avant fusion.

## Contrôles et prochaine action

Lire le dernier journal et la PR41, vérifier Git, les checks et le commit. Contrôles de développement : compilation et première recette113réussis+5ignorés existants ; tests Python51réussis (dont2date). Nouvelle recette complète après durcissement des tests de dessin/retry en cours ; ne pas reprendre un résultat ancien comme preuve du nouveau commit. Mettre à jour la PR avec le résultat final et fusionner uniquement après contrôles requis. Puis reconstruire le paquet sur commit propre, vérifier les manifestes/SHA/MIT, les données scientifiques et l’activation du contexte dans le ZIP extrait. Aucun déploiement automatique.

10 novembre2026 — Contrôles de finalisation PR41 : npm ci/build ; npm test218réussis+1ignoré, HAIES_PAQUET_REEL=$PWD/data npm test219réussis ; npm run test:smoke113réussis+5ignorés existants. Les quatre parcours F03 bureau/mobile vérifient0lecture initiale,1lecture après activation, rendu différent avec/sans couches, sélection et sources conservées, fichier corrompu refusé. Hors ligne préparé : activation routes/hydro et scénario réel/export réussis. Python51tests (livraison3,contexte2,historique1,C1 6,L2 22,priorité5,sensibilité6,secteurs3,mailles2,téléchargement1) réussis ; livraison3sous -O. Vérificateur112documents et diff OK. Deux échecs préliminaires provenaient d’un test cherchant SVG alors que le rendu est Canvas ; remplacé par comparaison des images de carte, sans retirer le contrôle de rendu. Vérificateur documentaire : parcours des dépendances réellement exclu avant descente, mêmes112documents contrôlés ; évite une exploration inutile de node_modules. Données scientifiques inchangées ; CI Linux et paquet du commit propre à vérifier avant fusion autorisée.
