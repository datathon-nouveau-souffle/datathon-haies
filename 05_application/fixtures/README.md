# fixtures

Paquets **fictifs** (fictif=true partout), générés par `npm run fixtures` (`scripts/generer-fixtures.mjs`, déterministe). Ne pas les éditer à la main : modifier le générateur. L’issue attendue de chaque cas est dans `attendus.json`, vérifiée par `tests/integration/chargement.test.ts`.

| Dossier | Contenu |
|---|---|
| `valid/complet/` | v0.2 + `paquet.json` + 4 extensions ; indicateur fictif, `dpc` 0/valeurs/null, 2 scénarios. Réseau : liaison entre deux bois, itinéraire alternatif, tronçon isolé, chemin rural, deux candidats |
| `valid/sans-indicateur/` | Même forme que l’export réel L2 : v0.2 seul, `dpc` null, `indicateur` null, `scenarios: []` |
| `empty/vide/` | Paquet valide sans aucun objet |
| `invalid/*/` | Un défaut par dossier (id dupliqué, scénario orphelin, unité en km, empreinte, coordonnées Lambert 93…). Deux cas d’**erreur partielle** (`extension-*`) restent chargés, avec la seule extension en erreur |

Les coordonnées sont proches du pilote pour un cadrage réaliste, mais les objets sont inventés. Voir le dossier sous `npm run dev:fixtures`, puis http://127.0.0.1:5173/?paquet=valid/complet/
