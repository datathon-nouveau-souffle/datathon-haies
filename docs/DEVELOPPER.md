# Développer et vérifier l’application

Pour utiliser la version publiée, suivre le [README](../README.md). Pour l’état courant, lire [REPRISE](mvp/REPRISE.md). Les détails techniques et les résultats historiques restent dans le [README applicatif](../05_application/README.md) ; ce guide donne le chemin court.

Depuis une copie du dépôt, avec Node 24.16 ou ultérieur de la série 24 et npm 11.13 de la série 11, conformément à `05_application/package.json` :

```sh
cd 05_application
npm ci
npm run build
npm test
HAIES_PAQUET_REEL="$PWD/data" npm test
npm run dev
```

Ouvrir l’adresse indiquée dans le terminal. Les produits compacts versionnés sont extraits automatiquement au build ; ne pas modifier les copies générées. Les dépendances, `dist/`, les résultats de tests et les copies de distribution restent ignorés par Git.

Pour les parcours navigateur, installer Chromium si nécessaire puis lancer :

```sh
npm run browsers:install
npm run test:smoke
```

Depuis la racine : `python3 docs/mvp/verifier_preparation.py` et `git diff --check`. Les dépendances scientifiques et les tests Python sont décrits dans le [guide de reproduction](REPRODUIRE.md) et le [workflow de vérification](../.github/workflows/verification-mvp.yml).

Les [contrats](../05_application/contracts/README.md) et [frontières d’architecture](mvp/CONTRATS_ET_REGLES.md) restent applicables : seul l’adaptateur importe Leaflet ; pas de graphe dans le navigateur ; null = non calculé ; fixtures toujours signalées. Les repères de contexte se chargent à l’activation, sauf préparation complète hors connexion explicitement demandée.

Une contribution = branche dédiée et PR. Avant de toucher un lot, vérifier les travaux et PR en cours. La mission de nettoyage n’autorise ni fusion ni déploiement. Les anciennes recettes décrivent leur propre commit ; elles ne dispensent pas de tester une nouvelle version.
