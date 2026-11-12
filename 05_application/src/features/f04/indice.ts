import type { PaquetDonnees } from '../../core/contracts/modele';
import { chargerIndice, classeScore, CLASSES_SCORE, formaterScore, LIBELLE_INDICE } from '../../core/data/indices';
import { el } from '../../shared/ui';
import { encadre } from '../../shared/ui/lecture';
export function panneauIndice(paquet: PaquetDonnees, id: string, publicLecture = false, ouvrirVoisine?: (id: string) => void): HTMLElement {
  const bloc = el('section', {'aria-label': LIBELLE_INDICE}, el('h3', {}, LIBELLE_INDICE));
  const statut = el('p', {role:'status'}, 'Chargement des critères…'); bloc.append(statut);
  void chargerIndice().then(p => {
    const v = p.valeurs.find(x => x.id === id);
    if (!v) { statut.textContent = 'Note non calculée pour cette haie.'; return; }
    const fmt = (x: number | null): string => x == null ? 'non calculé' : formaterScore(x);
    const resultat = v.score === null
      ? `Score non calculé : ${v.raison_absence ?? p.normalisation.diagnostic ?? 'données voisines incomplètes ou référence constante'}.`
      : `${fmt(v.score)} sur 1 · ${CLASSES_SCORE[classeScore(v.score)]!.nom}`;
    statut.textContent = resultat;
    if (publicLecture) {
      bloc.replaceChildren(
        encadre(LIBELLE_INDICE,
          el('p', { class: 'lecture-resultat' }, v.score === null ? 'Note non calculée.' : CLASSES_SCORE[classeScore(v.score)]!.nom),
          el('p', {}, 'Cette note combine trois critères :'),
          el('ul', {}, el('li', {}, 'les liaisons entre bois'), el('li', {}, 'les prairies voisines'), el('li', {}, 'la diversité des milieux'))),
      );
      return;
    }
    const precision = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3 });
    const detail = (x: number | null | undefined): string => x == null ? 'Non calculé' : precision.format(x);
    const longueur = paquet.index.troncons.get(id)?.properties.longueur_m;
    const voisines = (v.voisins_ids ?? []).map(idVoisine => {
      const l = paquet.index.troncons.get(idVoisine)?.properties.longueur_m;
      const propre = p.valeurs.find(x => x.id === idVoisine)?.score_propre;
      return { id: idVoisine, propre, poids: l != null && longueur != null && propre != null
        ? 1 / Math.max((l + longueur) / 2, 1e-9) : null };
    });
    const somme = voisines.reduce((total, x) => total + (x.poids ?? 0), 0);
    const voisinage = el('details', {}, el('summary', {}, `Haies du quartier utilisées (${v.nombre_voisins})`));
    if (!voisines.length) voisinage.append(el('p', {}, 'Aucune haie voisine en contact direct.'));
    else voisinage.append(el('p', {}, 'Chaque voisine pèse selon sa longueur.'),
      el('ul', {}, ...voisines.map(x => {
        const lien = el('button', { type: 'button', class: 'bouton', title: x.id }, `Haie ${x.id.split(':').at(-1)}`);
        lien.addEventListener('click', () => ouvrirVoisine?.(x.id));
        return el('li', {}, ouvrirVoisine ? lien : x.id, ` · score ${detail(x.propre)} · poids ${x.poids != null && somme ? detail(x.poids / somme) : 'non calculé'}`);
      })));
    bloc.append(voisinage,
      el('p', {}, `Score de la haie : ${detail(v.score_propre)}. Moyenne des voisines : ${detail(v.score_voisinage)}.`),
      el('p', {}, `La note prend ${100 * p.reseau.poids_propre} % du score de la haie et ${100 * p.reseau.poids_voisinage} % de celui des voisines, puis est ramenée entre 0 et 1.`));
    const labels: Record<string,string> = {connexion:'Connexions entre boisements',prairies:'Prairies et pelouses naturelles voisines',diversite:'Diversité des milieux voisins'};
    const dl = el('dl');
    for (const [k,s] of Object.entries(v.scores)) dl.append(el('dt',{},`${labels[k] ?? k} · poids ${100*(p.poids[k] ?? 0)} %`),
      el('dd',{},`Valeur : ${detail(s)} (apport à la note : ${detail(v.contributions[k])}).`));
    bloc.append(dl, el('p',{},`Carte de ${p.millesime} · voisinage de ${p.rayon_m} m.`),
      el('p',{},'Une note basse ne signifie pas une haie sans intérêt.'),
      el('details',{},el('summary',{},'Autres informations (non comptées dans la note)'),el('p',{},`Cours d’eau cartographié le plus proche : ${v.contexte.distance_eau_m.toFixed(0)} m. Contacts avec des routes en plan : ${v.contexte.contacts_routes_xy}. Inventaire humide dans le voisinage : ${(100*v.contexte.part_inventaire_humide).toFixed(0)} %.`),el('p',{},'Les poids des critères sont des choix exploratoires, non validés biologiquement.')));
    const elements = Array.from(bloc.children);
    bloc.replaceChildren(
      encadre(LIBELLE_INDICE, ...elements.slice(1, 5)),
      encadre('Détail des trois critères', ...elements.slice(5)),
    );
  }).catch(() => {
    statut.textContent = 'Critères indisponibles. Le diagnostic du réseau reste consultable.';
    const retry = el('button', { type: 'button', class: 'bouton' }, 'Réessayer le chargement des critères');
    retry.addEventListener('click', () => {
      const nouveau = panneauIndice(paquet, id, publicLecture, ouvrirVoisine);
      bloc.replaceWith(nouveau);
      nouveau.setAttribute('tabindex', '-1');
      nouveau.focus();
    });
    bloc.append(retry);
  });
  return bloc;
}
