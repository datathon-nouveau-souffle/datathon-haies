/** Galerie des composants (`?composants`) : chaque composant dans ses états, pour retouche et captures. */
import { longueur, surface } from '../shared/format/nombres';
import { banniereFictive, bouton, cases, champ, el, etatChargement, etatErreur, etatVide, legende, onglets, panneau, tableau } from '../shared/ui';

interface LigneDemo {
  readonly id: string;
  readonly longueur: number | null;
  readonly surface: number | null;
}

export function mountGalerie(root: HTMLElement): void {
  const lignes: LigneDemo[] = [
    { id: 'exemple:0', longueur: 192.5, surface: null },
    { id: 'exemple:1', longueur: 1840, surface: 4402.4 },
    { id: 'exemple-identifiant-tres-long-pour-verifier-le-retour-a-la-ligne:2', longueur: 0, surface: 152_300 },
  ];
  const t = tableau('Tableau : valeur nulle, zéro et texte long', [
    { titre: 'Identifiant', valeur: (l: LigneDemo) => l.id, entete: true },
    { titre: 'Longueur', valeur: l => longueur(l.longueur), numerique: true },
    { titre: 'Surface', valeur: l => surface(l.surface), numerique: true },
  ], lignes);
  const main = el(
    'main',
    { class: 'page galerie', id: 'contenu' },
    el('p', { class: 'project-name' }, 'Haies du bocage'),
    el('h1', {}, 'Composants de base'),
    banniereFictive('Données fictives de démonstration : aucun chiffre affiché ne décrit le territoire réel.'),
    el('div', { class: 'galerie-grille' },
      panneau('Boutons', el('div', { class: 'rangee' },
        bouton({ libelle: 'Exporter la sélection', variante: 'principal' }),
        bouton({ libelle: 'Retirer les filtres' }),
        bouton({ libelle: 'Afficher la carte', presse: true }),
        bouton({ libelle: 'Données et sources', variante: 'discret' }),
        bouton({ libelle: 'Scénario indisponible', desactive: true }))),
      panneau('Champ et filtres',
        champ({ libelle: 'Rechercher une haie', nom: 'demo-recherche', type: 'search', indication: 'Identifiant, par ex. haies_061:12…', aide: 'La recherche porte sur les identifiants du catalogue.' }).racine,
        cases('Nature', 'demo-nature', [{ valeur: 'haie', libelle: 'Haies' }, { valeur: 'CR', libelle: 'Chemins ruraux' }], ['haie'], () => undefined)),
      panneau('Onglets', onglets('Exemple d’onglets', [
        { id: 'a', libelle: 'Haies', contenu: el('p', {}, 'Contenu du premier onglet. Flèches gauche et droite pour changer d’onglet.') },
        { id: 'b', libelle: 'Données', contenu: el('p', {}, 'Contenu du second onglet.') },
        { id: 'c', libelle: 'Scénarios', contenu: el('p', {}, 'Contenu du troisième onglet.') },
      ])),
      panneau('Légende', legende('Légende exemple', [
        { motif: 'haie', libelle: 'Haie existante' },
        { motif: 'candidat', libelle: 'Liaison candidate' },
        { motif: 'chemin', libelle: 'Chemin rural' },
        { motif: 'bois', libelle: 'Boisement' },
        { motif: 'eau', libelle: 'Cours d’eau', disponible: false },
      ])),
      panneau('Tableau', t),
      panneau('États',
        etatChargement(),
        etatVide({ titre: 'Aucun tronçon ne correspond', message: 'Modifiez la recherche ou retirez des filtres.', action: bouton({ libelle: 'Retirer les filtres' }) }),
        etatErreur({ titre: 'Données non chargées', message: 'Le fichier troncons.geojson n’a pas pu être téléchargé. Vérifiez la connexion puis réessayez.', action: bouton({ libelle: 'Réessayer', variante: 'principal' }) })),
    ),
  );
  root.replaceChildren(el('a', { class: 'lien-evitement', href: '#contenu' }, 'Aller au contenu'), main);
}
