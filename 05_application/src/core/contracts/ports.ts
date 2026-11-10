/**
 * Frontière carte (implémentée à l’étape 4 dans `src/map/`, avec Leaflet 1.9.4).
 * Les fonctions appellent ce port ; aucune n’importe Leaflet directement.
 */

/** [ouest, sud, est, nord] en degrés, EPSG:4326. */
export type Emprise = readonly [number, number, number, number];

export interface MapPort {
  cadrer(emprise: Emprise): void;
  /** `null` efface la sélection. Identifiants inconnus ignorés par l’adaptateur. */
  selectionner(id: string | null): void;
  surligner(ids: readonly string[]): void;
  fournirContexte?(contexte: import('./contexte').FichierContexte): void;
  activerCouche(coucheId: string, active: boolean): void;
  liberer(): void;
}

/** Couches activables par l’interface. `fond` est facultatif et distant (désactivé par défaut). */
export type CoucheCarte = 'troncons' | 'boisements' | 'communes' | 'fond' | 'routes' | 'hydrographie';

export type EtatFond = 'inactif' | 'chargement' | 'affiche' | 'indisponible';

/**
 * Extension additive de MapPort (étape 4) : chargement du paquet, filtre visuel et cadrage initial.
 * Les fonctions dépendent de cette interface, jamais de Leaflet.
 */
export interface CarteInteractive extends MapPort {
  /** Dessine le paquet et cadre sur son emprise (cadrage initial mémorisé). */
  afficher(paquet: import('./modele').PaquetDonnees, conserverVue?: boolean): void;
  /** `null` : tout est visible ; sinon les autres objets sont atténués (même ensemble que la liste). */
  filtrer(idsVisibles: ReadonlySet<string> | null): void;
  /** Rend l’objet visible : aucun mouvement s’il est déjà dans la vue à un zoom lisible ; sinon cadrage sur lui. */
  montrer(id: string): void;
  afficherMailles?(mailles: import('./v0_3').Mailles | null, avant: '1947'|'2010'): void;
  /** F09 : met en évidence les haies données (effet structurel positif) ; `null` retire la mise en évidence et sa légende. */
  mettreEnEvidence?(ids: ReadonlySet<string> | null, legende?: string): void;
  /**
   * A1 « Colorer selon » : valeur par tronçon (absent ou `null` = non calculé, 0 = calculé nul).
   * Rampe séquentielle sur échelle logarithmique de 1 à `max` ; épaisseur 1,5 + 4,5 × valeur normalisée si demandé.
   * `null` retire la coloration.
   */
  colorerSelon?(valeurs: ReadonlyMap<string, number | null> | null, max: number, epaisseur: boolean): void;
  /**
   * Écran C : carte partagée. `gauche` (ancien millésime) est dessiné à gauche du partage, le paquet courant à droite.
   * `null` arrête la comparaison. `positionComparaison` : 0 (tout à droite visible) à 1 (tout à gauche visible).
   */
  comparer?(gauche: import('./modele').PaquetDonnees | null): void;
  positionComparaison?(position: number): void;
  /** Écran G : image de la zone visible (fond blanc, couches vectorielles seulement, fond IGN exclu). */
  capturer?(): HTMLCanvasElement | null;
  /** F12 : dessine les liaisons candidates (tracés historiques) ; `null` les retire. */
  afficherCandidats?(candidats: readonly { readonly id: string; readonly statut: string; readonly geometry: import('./v0_2').LigneGeo }[] | null, legende?: string): void;
  /** F12 : cadre la carte sur une liaison candidate entière (jamais tronquée). */
  montrerCandidat?(id: string): void;
  /** F13 : tronçons ajoutés par un scénario ; « avant » les masque (référence), « après » les trace en plein. `null` rétablit le style du catalogue. */
  afficherRestauration?(geometry: import('./v0_2').LigneGeo | null, vue: 'avant' | 'apres', cadrer?: boolean): void;
  afficherScenario?(ids: readonly string[] | null, vue: 'avant' | 'apres'): void;
  cadrerInitial(): void;
  /** Recalcule la taille après un changement de disposition (bascule mobile). */
  redimensionner(): void;
}
