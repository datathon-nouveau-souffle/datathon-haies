# Résultats des contrôles du 7 novembre 2026

## Prêt pour une exploration spatiale

19 GeoPackages préparés : six historiques, six extractions IGN, le MOS Orne et sa sélection de vergers hautes tiges, la limite du site, les zones humides, le grain bocager, les habitats voisins et les corridors SRCE. Les effectifs exacts sont dans `SYNTHESE.md`. Toutes les copies finales sont lisibles en EPSG:2154, sans géométrie invalide, vide ou nulle, avec identifiants non nuls et uniques dans chaque couche.

Les 43 fichiers historiques reçus ont été copiés à l'identique (SHA-256). Le téléchargement officiel a été testé dans un dossier neuf et les six couches y ont été préparées avec succès. Les données individuelles téléchargées sont identiques aux reçues ; seul le XML général a changé sur le portail. Les manifestes des sept extractions WFS vérifient la pagination et le total annoncé ; les archives régionales sont contrôlées par empreinte. Les cartes ont été rendues et inspectées visuellement.

## Couverture réellement mesurée

- Limite officielle : rectangle englobant de **32,09 ×18,35 km**, calculé en mètres dans EPSG:2154. L'emprise d'environ 88 km évoquée dans une note antérieure n'est pas celle des six H11. Les coordonnées citées dans cette note correspondent à celles de la fiche du MOS départemental ; il s'agit vraisemblablement d'une confusion de ressources, pas d'une différence de projection démontrée.
- MOS Orne : **100 % de la surface du pilote couverte** par l'union des polygones, à l'arrondi numérique près. L'extrait inclut toutes les catégories présentes dans la zone, pas seulement les routes.
- Grain bocager : **100 % de la surface du pilote couverte** à l'arrondi numérique près. Il s'agit d'un indicateur modélisé.
- Habitats Natura 2000 occidentaux : **0,00455 % du pilote**, malgré 3 187 objets dans le rectangle élargi. 35 objets touchent la limite/le site ; l'essentiel de cette cartographie se situe ailleurs. Ne pas la présenter comme cartographie complète des habitats du pilote.
- Zones humides inventoriées : **7,82 % de la surface du pilote représentée**. Ce chiffre n'est ni un taux d'exhaustivité de l'inventaire, ni une estimation de toutes les zones humides existantes.

Les mesures détaillées, effectifs d'intersection et nomenclatures sont dans `couverture_et_dates.json`. Les limites de géométrie et différences de précision peuvent créer de minces intersections à la frontière.

## Géométries et transformations

- Six couches H11 : zéro invalide, vide ou doublon géométrique exact après normalisation. Le contrôle antérieur avec coordonnées arrondies signalait un doublon approximatif ; ce n'était pas une égalité exacte et aucun objet n'a été supprimé.
- IGN : aucune réparation géométrique nécessaire dans ces extractions.
- Habitats : 357 géométries répétées après normalisation dans l'extrait ; conservées car des descriptions d'habitats peuvent partager une géométrie. Ce ne sont pas nécessairement des lignes attributaires en double. L'aire de couverture est calculée par union pour éviter le double comptage. Les autres couches complémentaires ne présentent aucun doublon géométrique exact dans ce contrôle.
- MOS : **245 objets invalides à la lecture**. Réparation dans la copie avec `make_valid`, écart surfacique absolu cumulé ≈1,32 ×10⁻⁷ m². Un résidu linéaire est retiré d'une collection issue de réparation ; il est signalé dans `repair_lowerdim_removed`. La couche dérivée de 567 vergers comprend 2 de ces 245 objets (ne pas les compter comme 2 erreurs supplémentaires).
- Zones humides : **1 objet invalide réparé** ; GDAL signale aussi des orientations d'anneaux corrigées à la lecture. Les ZIP sont inchangés.
- Habitats : un attribut UTF-8 tronqué hors emprise empêche la lecture régionale intégrale. Le filtrage spatial avant lecture des attributs résout l'extraction du secteur utile. Pas de remplacement des caractères ni de correction arbitraire des attributs locaux.

Les copies régionales sont découpées au rectangle de travail. Les objets WFS restent entiers pour conserver leur géométrie et leur identifiant source. Leur enveloppe peut donc dépasser le rectangle de requête.

## Dates, catégories et champs manquants

H11 conserve `Nature` = haie / CR / ZB / zb. La définition CR/ZB est lue dans la métadonnée producteur ; ces objets ne sont pas tous des haies à additionner. Les champs d'apparition et disparition restent intacts. Des valeurs 2000 et 2012 sont présentes ; l'état 2010 inclut un objet marqué disparu en 2000. 0 et les valeurs manquantes ne sont pas assimilés à une année. Pas de reconstruction automatique d'une chronologie valide.

Dans les 65 121 haies IGN, hauteur, largeur, date d'apparition et date de confirmation sont **entièrement manquantes**. Les dates de création en base observées sont 2021 et 2024 ; les modifications renseignées vont de 2023 à mars 2024. L'extraction de novembre 2026 n'est donc pas une preuve d'observation en 2026.

Le MOS local déclare le millésime 2016-01-01 ; il contient notamment 567 polygones d'usage « Vergers hautes tiges » dans l'emprise. Les habitats voisins proviennent de périodes 2006 à 2022 selon les objets, malgré une archive révisée en 2026. Les dates précises de la BD Forêt locale restent à rattacher au millésime départemental.

## Non validé par ces contrôles

Pas de validation de terrain, raccord des extrémités, topologie du graphe, sur/sous-passage, superposition partielle, correspondance des haies entre dates, résistance des milieux, distance de dispersion, score ou scénario. Le tampon technique de 2 km devra faire l'objet d'une sensibilité au modèle choisi. Pas d'export ODIN accessible sans authentification dans la session testée ; ni observateurs, ni coordonnées naturalistes sensibles collectés.

Le socle permet de commencer le travail structurel. Il ne suffit pas à mesurer un impact biologique, l'âge/qualité des arbres ou la faisabilité foncière d'une plantation.
