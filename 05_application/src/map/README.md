# src/map

Adaptateur Leaflet 1.9.4 (étape 4) : `adaptateur-leaflet.ts` est **le seul fichier du projet qui importe Leaflet**. Il implémente `CarteInteractive` (extension additive de `MapPort`, `src/core/contracts/ports.ts`).

- Rendu Canvas, tolérance de clic 6 px ; une couche GeoJSON par type d’objet (15 520 tronçons réels dessinés en < 1 s, mesure Chromium headless).
- Styles par forme de trait (haie pleine, candidat en tirets, chemin pointillé, bois en aplat), couleurs lues dans `tokens.css`.
- **Aucun fond distant par défaut** : aucune requête externe, carte utilisable hors ligne. Bouton « Fond IGN » (Plan IGN v2, Géoplateforme) facultatif ; en cas d’échec, message et couches toujours affichées.
- `montrer(id)` ne bouge pas la carte si l’objet est visible à un zoom lisible (≥ 14), sinon cadre sur lui.
- Aucun texte issu des données n’entre dans le HTML de Leaflet (attribution statique).

Leaflet et sa feuille de style sont chargés à la demande (≈ 45 Ko + 6 Ko gzip), seulement quand un paquet est ouvert.
