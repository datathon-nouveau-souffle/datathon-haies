# data

Exports réels des producteurs (C1, L2–L4). Ne jamais y mettre de fixture.

| Fichier | Producteur | Contenu |
|---|---|---|
| `troncons.geojson`, `boisements.geojson`, `scenarios.json`, `metadata.json` | L2 (Rayan / Codex, PR #15) | Cliché H11 2016 : 15 520 haies, 610 bois, aucun indicateur ni scénario |
| `sources.json` | C1/C5, étape 5 | Catalogue de provenance (extension v0.3) construit depuis `02_donnees/registre_telechargements.json` et `06_registre_socle_recu.md` (licence lue) |
| `paquet.json` | C1/C5, étape 5 | Manifeste v0.3 : liste les fichiers et le caractère réel du paquet |

L’application ne lit pas ce dossier directement. `npm run donnees` (lancé par `npm run build`) le valide, puis en écrit une **copie d’affichage** dans `public/data/` (coordonnées arrondies à 6 décimales, JSON sans espaces). Les mesures restent celles calculées en EPSG:2154 par le producteur.
