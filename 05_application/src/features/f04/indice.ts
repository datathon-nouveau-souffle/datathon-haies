import type { PaquetDonnees } from '../../core/contracts/modele';
import { chargerIndice, classeScore, CLASSES_SCORE, formaterScore, LIBELLE_INDICE } from '../../core/data/indices';
import { el } from '../../shared/ui';
import { encadre, question } from '../../shared/ui/lecture';
export function panneauIndice(paquet: PaquetDonnees, id: string, publicLecture = false, ouvrirVoisine?: (id: string) => void): HTMLElement {
  const bloc = el('section', {'aria-label': LIBELLE_INDICE}, el('h3', {}, LIBELLE_INDICE));
  const statut = el('p', {role:'status'}, 'Chargement des critères…'); bloc.append(statut);
  void chargerIndice().then(p => {
    const v = p.valeurs.find(x => x.id === id);
    if (!v) { statut.textContent = 'Indice non calculé pour cette haie.'; return; }
    const fmt = (x: number | null): string => x == null ? 'non calculé' : formaterScore(x);
    const resultat = v.score === null
      ? `Score non calculé : ${v.raison_absence ?? p.normalisation.diagnostic ?? 'données voisines incomplètes ou référence constante'}.`
      : `${fmt(v.score)} sur 1 · ${CLASSES_SCORE[classeScore(v.score)]!.nom}`;
    statut.textContent = resultat;
    const effet = v.effet_voisinage;
    if (publicLecture) {
      bloc.replaceChildren(
        encadre(LIBELLE_INDICE,
          el('p', { class: 'lecture-resultat' }, resultat),
          question('Quelles haies influencent cette note ?', v.nombre_voisins === 0
            ? 'Aucune haie ne touche directement celle-ci dans son réseau. Le calcul conserve son score individuel avant la mise à l’échelle.'
            : `${v.nombre_voisins} haie(s) touchent directement celle-ci dans le même réseau. Leur moyenne pondérée compte pour ${100 * p.reseau.poids_voisinage} % de la note avant la mise à l’échelle.`),
          question('De combien la note change-t-elle ?', effet == null ? 'L’effet des voisines est indisponible.' : `Avant la mise à l’échelle, leur effet est de ${effet > 0 ? '+' : ''}${fmt(effet)} point sur 1. La note finale situe ensuite cette haie parmi celles du jeu de 2016.`)),
        encadre('Score individuel',
          el('p', { class: 'lecture-resultat' }, `Note propre à cette haie : ${fmt(v.score_propre)}${v.score_propre == null ? '' : ' sur 1'}.`),
          question('Qu’est-ce qui compte dans cette note ?', `Les liens entre boisements comptent pour ${100 * (p.poids['connexion'] ?? 0)} %, les prairies et pelouses naturelles pour ${100 * (p.poids['prairies'] ?? 0)} % et la diversité des milieux pour ${100 * (p.poids['diversite'] ?? 0)} %. Les milieux sont étudiés à ${p.rayon_m} mètres autour de la haie.`),
          question('Comment lire ce résultat ?', 'Cet indice expérimental décrit le contexte cartographié. La valeur écologique sur le terrain dépend aussi de facteurs qui demandent une observation directe.')),
      );
      return;
    }
    const precision = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 9 });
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
    if (!voisines.length) voisinage.append(el('p', {}, 'Aucune voisine directe. Le score individuel est conservé avant normalisation.'));
    else voisinage.append(el('p', {}, 'Poids reconstruits à partir des longueurs livrées. La moyenne utilise les scores individuels des voisines renseignées.'),
      el('ul', {}, ...voisines.map(x => {
        const lien = el('button', { type: 'button', class: 'bouton', title: x.id }, `Haie ${x.id.split(':').at(-1)}`);
        lien.addEventListener('click', () => ouvrirVoisine?.(x.id));
        return el('li', {}, ouvrirVoisine ? lien : x.id, ` · score individuel ${detail(x.propre)} · poids ${x.poids != null && somme ? detail(x.poids / somme) : 'non calculé'}`);
      })));
    bloc.append(el('p', {}, `Effet des voisines avant normalisation : ${detail(v.effet_voisinage)}.`), voisinage,
      el('p', {}, `Score propre : ${detail(v.score_propre)}. Moyenne des voisines : ${detail(v.score_voisinage)}. Score combiné : ${detail(v.score_combine)}.`),
      el('p', {}, `Combinaison : ${100 * p.reseau.poids_propre} % du score propre et ${100 * p.reseau.poids_voisinage} % de la moyenne des voisines. Normalisation : (score combiné − minimum) / (maximum − minimum). Minimum : ${detail(p.normalisation.minimum)}. Maximum : ${detail(p.normalisation.maximum)}.`));
    const labels: Record<string,string> = {connexion:'Connexions entre boisements',prairies:'Prairies et pelouses naturelles voisines',diversite:'Diversité des milieux voisins'};
    const dl = el('dl');
    for (const [k,s] of Object.entries(v.scores)) dl.append(el('dt',{},`${labels[k] ?? k} · poids ${100*(p.poids[k] ?? 0)} %`),
      el('dd',{},`Valeur : ${detail(s)}. Contribution pondérée : ${detail(v.contributions[k])}.`));
    bloc.append(dl, el('p',{},`Référence ${p.millesime} · voisinage ${p.rayon_m} m · couverture des critères ${(100*v.couverture).toFixed(0)} %.`),
      el('p',{},'Le score combine les connexions du réseau, la part de prairies naturelles et la diversité des milieux. Une note basse ne signifie pas une haie sans intérêt.'),
      el('details',{},el('summary',{},'Contexte et limites du calcul'),el('p',{},`Cours d’eau cartographié le plus proche : ${v.contexte.distance_eau_m.toFixed(0)} m. Contacts avec des routes en plan : ${v.contexte.contacts_routes_xy}. Inventaire humide dans le voisinage : ${(100*v.contexte.part_inventaire_humide).toFixed(1)} %. Ces informations ne contribuent pas à la note.`),el('p',{},p.limite),el('p',{},`Version : ${p.version}. Les pondérations sont des préférences exploratoires, pas des coefficients biologiques validés.`)));
    const elements = Array.from(bloc.children);
    bloc.replaceChildren(
      encadre(LIBELLE_INDICE, ...elements.slice(1, 6)),
      encadre('Score individuel', el('p', {}, `Score propre : ${fmt(v.score_propre)} sur 1.`), ...elements.slice(6)),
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
