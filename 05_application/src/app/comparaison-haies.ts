import type { PaquetDonnees } from '../core/contracts/modele';
import { chargerIndice, formaterScore, LIBELLE_INDICE, type ValeurIndice } from '../core/data/indices';
import { celluleInfluence, indexPriorites } from '../features/f09';
import { compte } from '../shared/format/nombres';
import { el } from '../shared/ui';

export const nomHaie = (id: string): string => `Haie ${id.slice(id.lastIndexOf(':') + 1)}`;
const IDS_DEMO = ['6271', '15590'].map(n => `drealnorm_haies_n2000_fr2502014_2016_l_061:${n}`);
const score = (v: number | null | undefined): string => v == null ? 'Non calculé' : formaterScore(v);
const signe = (v: number | null | undefined): string => v != null && v > 0 && formaterScore(v) !== '0,000' ? '+' + score(v) : score(v);
const variante = (v: ValeurIndice | undefined): number | null => {
  if (!v || v.score == null || v.score_propre == null) return null;
  return v.score_voisinage == null ? v.score_propre : 0.9 * v.score_propre + 0.1 * v.score_voisinage;
};

export function comparaisonHaies(
  p: PaquetDonnees,
  ids: string[],
  ajouterSelection: (ids: readonly string[]) => void,
  enSelection: (id: string) => boolean,
  apresRendu: () => void,
  agrandir: () => void,
) {
  const titre = el('h3', { id: 'titre-comparaison', tabindex: '-1' }, 'Comparer deux haies');
  const statut = el('p', { role: 'status', class: 'aide' });
  const contenu = el('div');
  const exemple = el('button', { type: 'button', class: 'bouton' }, 'Comparer les haies 6271 et 15590');
  const vider = el('button', { type: 'button', class: 'bouton' }, 'Vider la comparaison');
  const ajouter = el('button', { type: 'button', class: 'bouton' }, 'Ajouter les deux à ma sélection terrain');
  const section = el('section', { class: 'comparaison-haies', 'aria-labelledby': titre.id },
    titre, el('p', { class: 'aide' }, 'Choisissez deux haies dans la liste, ou ouvrez l’exemple.'),
    el('div', { class: 'comparaison-actions' }, ...(IDS_DEMO.every(id => p.index.troncons.has(id)) ? [exemple] : []), vider),
    statut, contenu, ajouter);
  let revision = 0;
  const actualiser = (): void => {
    const selection = [...ids];
    const ticket = ++revision;
    statut.textContent = `${compte(selection.length, 'haie')} sur 2${selection.length ? ' · ' + selection.map(nomHaie).join(' et ') : ''}.`;
    vider.hidden = !selection.length;
    ajouter.hidden = selection.length !== 2;
    ajouter.disabled = selection.every(enSelection);
    if (ajouter.disabled && selection.length === 2) statut.textContent += ' Déjà dans Ma sélection.';
    contenu.replaceChildren();
    if (selection.length !== 2) return;
    void chargerIndice().then(indice => {
      if (ticket !== revision || !section.isConnected) return;
      const valeurs = selection.map(id => indice.valeurs.find(v => v.id === id));
      const priorites = indexPriorites(p);
      const ligne = (libelle: string, lire: (v: ValeurIndice | undefined, id: string) => string) =>
        el('tr', {}, el('th', { scope: 'row' }, libelle),
          ...selection.map((id, i) => el('td', {}, lire(valeurs[i], id))));
      const table = el('table', { class: 'tableau comparaison-table' },
        el('caption', {}, 'Résultats sur la référence 2016'),
        el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Mesure'), ...selection.map(id =>
          el('th', { scope: 'col' }, el('button', { type: 'button', class: 'lien-objet', 'data-id': id, 'data-comparaison-fiche': '', title: id }, nomHaie(id)))))),
        el('tbody', {},
          ligne(LIBELLE_INDICE, v => score(v?.score)),
          ligne('Paires de boisements séparées au retrait simulé', (_, id) => celluleInfluence(priorites, id) ?? 'Non calculé'),
          ligne('Score individuel', v => score(v?.score_propre)),
          ligne('Prairies et pelouses naturelles (part)', v => score(v?.scores['prairies'])),
          ligne('Diversité des milieux (sur 1)', v => score(v?.scores['diversite'])),
          ligne('Effet des voisines avant normalisation', v => signe(v?.effet_voisinage)),
          ligne('Score combiné à 20 % de voisinage', v => score(v?.score_combine)),
          ligne('Variante à 10 % de voisinage', v => score(variante(v))),
        ));
      const [a, b] = valeurs;
      const x = variante(a), y = variante(b);
      const inversion = a?.score != null && b?.score != null && x != null && y != null
        && (a.score - b.score) * (x - y) < 0;
      contenu.replaceChildren(table, el('p', { class: 'aide' },
        (inversion ? 'L’ordre de ces deux haies s’inverse à 10 %. ' : '') +
        'La variante garde le réseau et les critères fixes. Elle compare les scores avant mise à l’échelle. Vérifiez sur le terrain la présence, la continuité et l’état des haies.'));
      apresRendu();
    }).catch(() => {
      if (ticket === revision && section.isConnected) statut.textContent = 'Résultats de comparaison indisponibles. Réessayez en rouvrant la comparaison.';
    });
  };
  const synchroniser = (): void => {
    for (const b of section.parentElement?.querySelectorAll<HTMLButtonElement>('[data-comparer-id]') ?? []) {
      const choisi = ids.includes(b.dataset['comparerId']!);
      b.setAttribute('aria-pressed', String(choisi));
      b.setAttribute('aria-disabled', String(!choisi && ids.length === 2));
    }
    actualiser();
  };
  exemple.addEventListener('click', () => {
    ids.splice(0, ids.length, ...IDS_DEMO);
    agrandir();
    synchroniser();
  });
  vider.addEventListener('click', () => { ids.length = 0; synchroniser(); titre.focus(); });
  ajouter.addEventListener('click', () => ajouterSelection([...ids]));
  actualiser();
  return {
    section,
    bouton(id: string): HTMLButtonElement {
      const choisi = ids.includes(id);
      const b = el('button', { type: 'button', class: 'bouton', 'data-comparer-id': id, 'aria-label': `Comparer ${nomHaie(id)}`,
        'aria-pressed': String(choisi), 'aria-disabled': String(!choisi && ids.length === 2) }, 'Comparer');
      b.addEventListener('click', () => {
        const i = ids.indexOf(id);
        if (i >= 0) ids.splice(i, 1);
        else if (ids.length < 2) ids.push(id);
        else return;
        synchroniser();
      });
      return b;
    },
  };
}
