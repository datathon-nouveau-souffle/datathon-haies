import { nomCourt } from '../../shared/format/noms';
import { perimetres } from '../../core/data/perimetres';
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { VarianteSensibilite } from '../../core/contracts/sensibilite';
import { etatStabilite, groupeTete } from '../../core/data/sensibilite';
import { entreesFonction } from '../f22';
import { bouton, el, tableau } from '../../shared/ui';
import { nombre } from '../../shared/format/nombres';

const n = (v: number | null, dec = 0): string => nombre(v, dec) ?? 'non calculé';
const evaluation = (v: VarianteSensibilite): string => v.comparaison.jaccard === null || v.comparaison.spearman === null
  ? 'stabilité non évaluée' : v.comparaison.jaccard >= 0.8 && v.comparaison.spearman >= 0.9 ? 'Critères satisfaits' : 'Critères non satisfaits';

/** Lecture du même résultat sous plusieurs tolérances, indépendante des filtres de carte/liste. */
export function panneauSensibilite(p: PaquetDonnees, ouvrir: (id: string) => void): HTMLElement {
  const panneau = el('details', { class: 'sensibilite' }, el('summary', {}, 'Sensibilité aux raccords'));
  const ext = p.extensions.sensibilite;
  if (ext.etat !== 'disponible') {
    panneau.append(el('p', { class: 'aide' }, entreesFonction(p, 'F17').etat === 'en_erreur'
      ? 'Sensibilité indisponible : fichier refusé ou non chargé. La carte reste consultable.'
      : 'Stabilité non évaluée : les variantes réelles attendent la règle de raccord exacte et les calculs de C1.'),
    el('p', { class: 'aide' }, 'Les tolérances et les critères ont été fixés par l’équipe. La distance de dispersion et le poids des bois ne sont pas testés.'));
    return panneau;
  }
  const f = ext.donnees;
  const ref = f.variantes.find(v => v.variante_id === f.reference_id)!;
  const ordre = [...f.variantes].sort((a, b) => a.tolerance_m - b.tolerance_m);
  const etat = etatStabilite(f);
  const statut = p.fictif ? 'Stabilité non évaluée sur le pilote : démonstration fictive.'
    : etat === 'stable' ? 'Classement stable dans la plage testée (1, 2 et 5 m).'
      : etat === 'sensible' ? 'Classement sensible aux raccords dans la plage testée.' : 'Stabilité non évaluée : résultats incomplets ou corrélation indéfinie.';
  panneau.append(el('p',{class:'aide perimetre-calcul'},perimetres(p).reseau));
  panneau.append(el('p', { class: 'etat-sensibilite', role: 'status' }, statut));
  if (p.fictif) panneau.append(el('p', { class: 'aide' }, 'Données fictives de démonstration : les valeurs et la règle de raccord illustrent uniquement le fonctionnement de l’écran.'));
  panneau.append(el('p', {}, 'Les 50 premières haies à effet positif, égalités comprises. La taille du groupe peut dépasser 50. Comparaison sur tout le pilote, indépendante des filtres de la carte.'),
    tableau('Résultats par tolérance de raccord', [
      { titre: 'Raccord', valeur: (v: VarianteSensibilite) => `${v.tolerance_m} m${v.tolerance_m === 10 ? ' (à part)' : v.tolerance_m === 0 ? ' (réf.)' : ''}`, entete: true },
      { titre: 'Réseau', valeur: v => `${n(v.reference_paires)} paires reliées ; ${groupeTete(v.valeurs).size} haies en tête`,
        rendu: v => el('div', { class: 'mesures-variante' }, el('span', {}, `${n(v.reference_paires)} paires reliées`), el('span', {}, `${groupeTete(v.valeurs).size} haies en tête${v.valeurs.some(x => x.valeur === null) ? ' (partiel)' : ''}`)) },
      { titre: 'Comparaison à 0 m', valeur: v => `Jaccard ${n(v.comparaison.jaccard, 4)} ; Spearman ${n(v.comparaison.spearman, 4)}`,
        rendu: v => el('div', { class: 'mesures-variante' }, el('span', {}, `Jaccard ${n(v.comparaison.jaccard, 4)}`), el('span', {}, `Spearman ${n(v.comparaison.spearman, 4)}`)) },
    ], ordre),
    el('p', { class: 'aide' }, 'Critères : Jaccard ≥ 0,80 et Spearman ≥ 0,90 pour chacune des tolérances 1, 2 et 5 m. Le test à 10 m est rapporté séparément. Spearman : rangs moyens sur les haies à effet positif dans au moins une des deux variantes. Une série constante ne permet pas de le calculer. Les décisions utilisent les valeurs non arrondies.'));

  const choix = el('select', { 'aria-label': 'Tolérance à examiner' }, ...ordre.map(v => el('option', { value: v.variante_id }, `${v.tolerance_m} m${v.tolerance_m === 10 ? ' — test séparé' : v === ref ? ' — référence' : ''}`)));
  choix.value = ref.variante_id;
  const filtre = el('select', { 'aria-label': 'Haies à examiner' }, el('option', { value: 'changements' }, 'Haies dont le résultat change'), el('option', { value: 'groupe' }, 'Groupe de tête (référence ou variante)'), el('option', { value: 'tous' }, 'Toutes les haies'));
  filtre.value = 'tous';
  const resultat = el('div', { class: 'detail-sensibilite' });
  let limite = 50;
  const index = new Map(ordre.map(v => [v.variante_id, new Map(v.valeurs.map(x => [x.source_uid, x]))]));
  const base = index.get(ref.variante_id)!;
  const teteRef = groupeTete(ref.valeurs);
  const plages = new Map(ref.valeurs.map(x => {
    const vals = ordre.map(v => index.get(v.variante_id)!.get(x.source_uid)!.paires_perdues);
    const calcules = vals.filter((v): v is number => v !== null);
    return [x.source_uid, `${calcules.length ? `${n(Math.min(...calcules))} à ${n(Math.max(...calcules))}` : 'non calculé'}${calcules.length < ordre.length ? ' (partiel)' : ''}`];
  }));
  const rendre = (): void => {
    const v = ordre.find(x => x.variante_id === choix.value)!;
    const courant = index.get(v.variante_id)!;
    const tete = groupeTete(v.valeurs);
    const entrees = [...tete].filter(id => !teteRef.has(id));
    const sorties = [...teteRef].filter(id => !tete.has(id));
    const complets = !v.valeurs.some(x => x.valeur === null) && !ref.valeurs.some(x => x.valeur === null);
    const transitions = (a: number | null, b: number | null): string => a === null || b === null ? 'non calculé' : a === 0 && b > 0 ? 'nul → positif' : a > 0 && b === 0 ? 'positif → nul' : '—';
    const important = (id: string): boolean => tete.has(id) !== teteRef.has(id) || transitions(base.get(id)!.paires_perdues, courant.get(id)!.paires_perdues) !== '—' && base.get(id)!.paires_perdues !== courant.get(id)!.paires_perdues;
    const ids = [...base.keys()].sort((a, b) => Number(important(b)) - Number(important(a)) || a.localeCompare(b)).filter(id => {
      const a = base.get(id)!, b = courant.get(id)!;
      return filtre.value === 'groupe' ? tete.has(id) || teteRef.has(id) : filtre.value !== 'changements' || a.paires_perdues !== b.paires_perdues || a.rang !== b.rang;
    });
    const listeIds = (titre: string, ids: string[]): HTMLElement => el('details', {}, el('summary', {}, `${titre} : ${ids.length}${complets ? '' : ' (partiel)'}`),
      el('ul', {}, ...ids.map(id => el('li', {}, bouton({ libelle: nomCourt(id), variante: 'discret', surClic: () => ouvrir(id) })))));
    resultat.replaceChildren(
      el('p', { class: 'evaluation-variante', role: 'status' }, `${v.tolerance_m} m${v.tolerance_m === 10 ? ' — test séparé' : ''} : ${evaluation(v)}${p.fictif ? ' sur cet exemple fictif' : ''}.`),
      listeIds('Entrées dans le groupe', entrees), listeIds('Sorties du groupe', sorties),
      el('p', { class: 'aide' }, 'Détail : faites défiler le tableau horizontalement pour lire toutes les colonnes (flèches au clavier).'),
      tableau(`Haies examinées : ${ids.length} (${Math.min(limite, ids.length)} affichées)`, [
        { titre: 'Haie', valeur: (id: string) => nomCourt(id), entete: true, rendu: id => bouton({ libelle: nomCourt(id), variante: 'discret', surClic: () => ouvrir(id) }) },
        { titre: 'Paires perdues (réf. → variante)', valeur: id => `${n(base.get(id)!.paires_perdues)} → ${n(courant.get(id)!.paires_perdues)}` },
        { titre: 'Influence % (réf. → variante)', valeur: id => `${n(base.get(id)!.valeur, 3)} → ${n(courant.get(id)!.valeur, 3)}` },
        { titre: 'Rang dense (réf. → variante)', valeur: id => `${n(base.get(id)!.rang)} → ${n(courant.get(id)!.rang)}` },
        { titre: 'Effet / groupe', valeur: id => `${transitions(base.get(id)!.paires_perdues, courant.get(id)!.paires_perdues)}${entrees.includes(id) ? ' · entrée' : sorties.includes(id) ? ' · sortie' : ''}` },
        { titre: 'Plage de paires perdues (variantes fournies)', valeur: id => plages.get(id)! },
      ], ids.slice(0, limite)),
    );
    resultat.querySelectorAll<HTMLElement>('.tableau-conteneur').forEach(c => { c.tabIndex = 0; c.setAttribute('role', 'region'); c.setAttribute('aria-label', 'Détail des haies par variante'); });
    if (ids.length > limite) resultat.append(bouton({ libelle: 'Afficher 50 haies de plus', surClic: () => { const premiereNouvelle = limite + 1; limite += 50; rendre(); resultat.querySelector<HTMLButtonElement>(`tbody tr:nth-child(${premiereNouvelle}) button`)?.focus(); } }));
  };
  choix.addEventListener('change', () => { limite = 50; rendre(); });
  filtre.addEventListener('change', () => { limite = 50; rendre(); });
  panneau.append(el('label', {}, 'Tolérance à examiner', choix), bouton({ libelle: 'Revenir à 0 m', variante: 'discret', surClic: () => { choix.value = ref.variante_id; limite = 50; rendre(); choix.focus(); } }),
    el('label', {}, 'Haies à examiner', filtre), resultat,
    el('details', { class: 'methode-sensibilite' }, el('summary', {}, 'Méthode et provenance'),
      el('p', {}, `Cliché ${f.millesime}. ${f.provenance.producteur}. Règle de raccord : ${f.provenance.regle_raccord}`),
      el('p', { class: 'aide empreinte-sensibilite' }, `Empreinte des données d’entrée : ${f.provenance.entree_sha256}. Paramètres des données : ${f.paquet_parametres_hash}.`),
      el('p', {}, 'Chaque influence utilise le nombre de paires reliées de sa variante comme dénominateur. Les rangs denses affichés diffèrent des rangs moyens utilisés pour Spearman. Les groupes vides et les calculs incomplets ne permettent aucune qualification de stabilité. Aucun scénario de restauration comparé dans ce rapport.'),
      el('p', {}, 'Distance de dispersion et poids des bois : non testés. La stabilité ne démontre ni utilisation par une espèce ni pertinence actuelle de travaux.')));
  rendre();
  // Les tableaux larges restent parcourables au clavier dans le panneau mobile.
  panneau.querySelectorAll<HTMLElement>('.tableau-conteneur').forEach(c => {
    c.tabIndex = 0; c.setAttribute('role', 'region');
    c.setAttribute('aria-label', c.querySelector('caption')?.textContent ?? 'Tableau de sensibilité');
  });
  return panneau;
}
