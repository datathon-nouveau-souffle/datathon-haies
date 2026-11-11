import { el } from '../../shared/ui';
import { encadre, question } from '../../shared/ui/lecture';
interface Valeur { id: string; score: number | null; score_propre: number | null; score_voisinage: number | null; score_combine: number | null; nombre_voisins: number; voisins_ids?: string[]; effet_voisinage?: number | null; scores: Record<string, number | null>; couverture: number; raison_absence: string | null; contexte: {distance_eau_m: number; contacts_routes_xy: number; part_inventaire_humide: number} }
interface Indice { version: string; millesime: number; rayon_m: number; poids: Record<string, number>; limite: string; valeurs: Valeur[] }
let chargement: Promise<Indice> | undefined;
export function panneauIndice(id: string, publicLecture = false): HTMLElement {
  const bloc = el('section', {'aria-label': 'Indice de contexte bocager'}, el('h3', {}, 'Indice de contexte bocager — expérimental'));
  const statut = el('p', {role:'status'}, 'Chargement des critères…'); bloc.append(statut);
  chargement ??= fetch(`${import.meta.env.BASE_URL}data/indices-contexte.json`).then(async r => {
    if (!r.ok) throw new Error('Indice absent'); return await r.json() as Indice;
  }).catch(e => { chargement = undefined; throw e; });
  void chargement.then(p => {
    const v = p.valeurs.find(x => x.id === id);
    if (!v) { statut.textContent = 'Indice non calculé pour cette haie.'; return; }
    statut.textContent = v.score === null ? `Score non calculé : ${v.raison_absence ?? 'données voisines incomplètes ou référence constante'}.` : `Score relatif : ${v.score.toFixed(3)} / 1`;
    const fmt = (x: number | null): string => x == null ? 'non calculé' : x.toFixed(3);
    const effet = v.effet_voisinage;
    if (publicLecture) {
      bloc.replaceChildren(
        encadre('Score global',
          el('p', { class: 'lecture-resultat' }, v.score == null ? 'Score global non calculé.' : `${fmt(v.score)} sur 1 dans le jeu de référence de 2016.`),
          question('Quelles haies influencent cette note ?', v.nombre_voisins === 0
            ? 'Aucune haie ne touche directement celle-ci dans son réseau. Le calcul conserve son score individuel avant la mise à l’échelle.'
            : `${v.nombre_voisins} haie(s) touchent directement celle-ci dans le même réseau. Leur moyenne pondérée compte pour 20 % de la note avant la mise à l’échelle.`),
          question('De combien la note change-t-elle ?', effet == null ? 'L’effet des voisines est indisponible.' : `Avant la mise à l’échelle, leur effet est de ${effet > 0 ? '+' : ''}${fmt(effet)} point sur 1. La note finale situe ensuite cette haie parmi celles du jeu de 2016.`)),
        encadre('Score individuel',
          el('p', { class: 'lecture-resultat' }, `Note propre à cette haie : ${fmt(v.score_propre)}${v.score_propre == null ? '' : ' sur 1'}.`),
          question('Qu’est-ce qui compte dans cette note ?', `Les liens entre boisements comptent pour ${100 * (p.poids['connexion'] ?? 0)} %, les prairies et pelouses naturelles pour ${100 * (p.poids['prairies'] ?? 0)} % et la diversité des milieux pour ${100 * (p.poids['diversite'] ?? 0)} %. Les milieux sont étudiés à ${p.rayon_m} mètres autour de la haie.`),
          question('Comment lire ce résultat ?', 'Cet indice expérimental décrit le contexte cartographié. La valeur écologique sur le terrain dépend aussi de facteurs qui demandent une observation directe.')),
      );
      return;
    }
    bloc.append(el('p',{},`Effet du quartier avant normalisation : ${fmt(v.effet_voisinage ?? null)}. Seules les voisines directes de la même composante interviennent, à partir de leurs scores propres. Sans modification de ces scores ou des contacts, cet effet reste identique.`),el('details',{},el('summary',{},`Haies du quartier utilisées (${v.nombre_voisins})`),el('p',{},v.voisins_ids?.join(' ; ') || 'Aucune voisine directe : le score propre est conservé.')));
    bloc.append(el('p',{},`Score propre : ${fmt(v.score_propre)} · contexte de ${v.nombre_voisins} haies connectées : ${fmt(v.score_voisinage)} · combinaison avant normalisation : ${fmt(v.score_combine)}.`),el('p',{},'Combinaison : 80 % propre et 20 % voisinage, puis normalisation sur tout le jeu 2016. Les voisines sont les haies au contact direct, pondérées par une distance approximative entre leurs milieux. Sans voisine, le score propre est conservé. Les couleurs peuvent rester différentes entre voisines.'));
    const labels: Record<string,string> = {connexion:'Connexions entre boisements',prairies:'Prairies et pelouses naturelles voisines',diversite:'Diversité des milieux voisins'};
    const dl = el('dl');
    for (const [k,s] of Object.entries(v.scores)) dl.append(el('dt',{},`${labels[k] ?? k} · poids ${100*(p.poids[k] ?? 0)} %`),el('dd',{},s === null ? 'Non calculé' : `${s.toFixed(3)} / 1`));
    bloc.append(dl, el('p',{},`Référence ${p.millesime} · voisinage ${p.rayon_m} m · couverture des critères ${(100*v.couverture).toFixed(0)} %.`),
      el('p',{},'Le score combine les connexions du réseau, la part de prairies naturelles et la diversité des milieux. Une note basse ne signifie pas une haie sans intérêt.'),
      el('details',{},el('summary',{},'Contexte et limites du calcul'),el('p',{},`Cours d’eau cartographié le plus proche : ${v.contexte.distance_eau_m.toFixed(0)} m. Contacts avec des routes en plan : ${v.contexte.contacts_routes_xy}. Inventaire humide dans le voisinage : ${(100*v.contexte.part_inventaire_humide).toFixed(1)} %. Ces informations ne contribuent pas à la note.`),el('p',{},p.limite),el('p',{},`Version : ${p.version}. Les pondérations sont des préférences exploratoires, pas des coefficients biologiques validés.`)));
    const elements = Array.from(bloc.children);
    bloc.replaceChildren(
      encadre('Score global', ...elements.slice(1, 5)),
      encadre('Score individuel', el('p', {}, `Score propre : ${fmt(v.score_propre)} sur 1.`), ...elements.slice(5)),
    );
  }).catch(() => {statut.textContent = 'Critères non disponibles : préparer les résultats du pipeline. Le diagnostic du réseau reste consultable.';});
  return bloc;
}
