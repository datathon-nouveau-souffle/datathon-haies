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

/** Couches activables par l’interface. `fond` est distant et peut être désactivé. */
export type CoucheCarte = 'troncons' | 'boisements' | 'communes' | 'fond' | 'routes' | 'hydrographie';

/** Indicateur qui colore les haies : note de la haie (score bocager) ou liaisons entre bois coupées au retrait simulé. */
export type ModeCouleur = 'note' | 'liaisons';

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
  selectionnerMaille?(id: string | null): void;
  /** F09 : met en évidence les haies données (effet structurel positif) ; `null` retire la mise en évidence et sa légende. */
  mettreEnEvidence?(ids: ReadonlySet<string> | null, legende?: string): void;
  /** F12 : dessine les liaisons candidates (tracés historiques) ; `null` les retire. */
  afficherCandidats?(candidats: readonly { readonly id: string; readonly statut: string; readonly geometry: import('./v0_2').LigneGeo }[] | null, legende?: string): void;
  /** F12 : cadre la carte sur une liaison candidate entière (jamais tronquée). */
  montrerCandidat?(id: string): void;
  /** F13 : tronçons ajoutés par un scénario ; « avant » les masque (référence), « après » les trace en plein. `null` rétablit le style du catalogue. */
  afficherRestauration?(geometry: import('./v0_2').LigneGeo | null, vue: 'avant' | 'apres', cadrer?: boolean): void;
  afficherScenario?(ids: readonly string[] | null, vue: 'avant' | 'apres'): void;
  /** Choisit l’indicateur de couleur des haies (affichage seulement). Sans effet hors de la carte réelle de 2016. */
  definirModeCouleur?(mode: ModeCouleur): void;
  cadrerInitial(): void;
  /** Recalcule la taille après un changement de disposition (bascule mobile). */
  redimensionner(): void;
}
