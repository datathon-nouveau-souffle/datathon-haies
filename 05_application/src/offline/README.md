# Consultation hors connexion — F24 / étape 17

Deux chemins compatibles : copie web préparée explicitement dans le navigateur, ou archive locale contenant le site et un lanceur Python standard. Les dépendances essentielles, données du pilote, sources et trois clichés historiques sont embarqués ; le fond IGN est facultatif et n’est jamais aspiré. Aucun calcul de graphe ni production C1 dans ce lot.

## Copie web

Le build génère `dist/offline-manifest.json` (version SHA-256 du corpus et du modèle de worker, tailles et empreintes par fichier) et `dist/haies-sw.js`. Le corpus exclut les archives gzip de reconstitution et les fichiers de documentation ; les JSON des historiques réellement lus sont inclus. La préparation se lance depuis « Consulter hors connexion » sur un build de production, en HTTPS ou localhost.

Le worker s’installe sans télécharger le corpus. La demande `PREPARER` crée un cache propre à la portée et à la version, récupère uniquement les fichiers locaux déclarés, refuse redirections/erreurs, vérifie chaque taille et SHA-256, puis écrit le manifeste de disponibilité **en dernier**. L’ancien cache reste en place si un téléchargement, une empreinte ou le stockage échoue. Une version complète est activée, les pages rechargent au changement de contrôleur et les anciens caches de cette seule portée sont supprimés. La lecture d’une ressource connue manquante donne503, sans reprendre une autre version du réseau. Les paquets sont encore validés par leur contrat au chargement.

La disponibilité exige manifeste et présence de tous les fichiers. Le navigateur peut effacer le stockage ; un corpus incomplet est signalé et doit être préparé à nouveau. L’effacement manuel demande confirmation, désenregistre le worker et supprime les copies de cette seule portée, en conservant la sélection personnelle. Les mises à jour conservent seulement les sélections compatibles selon les règles F18 existantes ; filtres et cadrage reviennent à l’état d’ouverture.

Références d’API relues : [skipWaiting](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerGlobalScope/skipWaiting), [clients.claim](https://developer.mozilla.org/en-US/docs/Web/API/Clients/claim). Ces API n’attestent pas le comportement du produit : les tests ci-dessous le vérifient.

## Paquet local

Depuis `05_application/` : `npm run paquet:local`. L’archive `livraison/haies-local-<version>.zip` n’est pas committée ; le script vérifie les fichiers contre le manifeste et embarque les octets vérifiés, un lanceur `demarrer.py`, les instructions et la licence Leaflet. Sur la machine de présentation : extraire, lancer `python3 demarrer.py`, ouvrir `http://127.0.0.1:8000/`. Python3.9+ et sa bibliothèque standard suffisent ; npm n’est pas nécessaire. Pas d’ouverture `file://` ; le serveur écoute seulement127.0.0.1. Une autre archive peut être servie sur un autre port pour isoler les versions et sélections. Aucun déploiement.

## Preuves et portée

Les tests `tests/offline/hors-ligne.spec.ts` servent un site isolé reprenant le moteur et le corpus réel. Ils coupent réellement le réseau du contexte navigateur (`setOffline(true)`), rechargent, ouvrent fiche/source et exportent. Un manifeste de test ajoute une fixture signalée pour tester F13 hors ligne ; **aucune fixture n’entre dans la distribution réelle**. Mise à jour v1→v2, refus d’un candidat v3 corrompu avec conservation de v2, stockage refusé, effacement/annulation et conservation de sélection sont contrôlés sur bureau/mobile.

La recette et les mesures exactes sont dans `05_application/README.md`. Les scénarios/candidats/variantes réels absents restent indisponibles ; être hors ligne ne les calcule pas. Première visite sans fichiers, fonds distants hors connexion, Firefox/WebKit et lecteurs d’écran ne sont pas garantis par cette recette Chromium.
