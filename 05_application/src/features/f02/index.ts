import type { Troncon } from '../../core/contracts/v0_2';
import { nomCourt, numeroCourt } from '../../shared/format/noms';
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { Emprise } from '../../core/contracts/ports';
import { empriseDe } from '../../core/data/geometrie';
import { champ, el } from '../../shared/ui';
export interface ResultatRecherche { readonly genre: 'commune' | 'haie'; readonly id: string; readonly nom: string; readonly couverture: string; readonly emprise: Emprise | null }
export const normaliser = (s: string): string => s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr');
export function creerIndex(p: PaquetDonnees): (texte: string) => readonly ResultatRecherche[] {
  const communes = p.extensions.communes.etat === 'disponible' ? p.extensions.communes.donnees.features.map(c => ({
    genre: 'commune' as const, id: c.properties.code, nom: c.properties.nom,
    couverture: c.properties.couverture, emprise: empriseDe([c.geometry.coordinates]),
  })) : [];
  let numeros: Map<string, Troncon> | null = null;
  /** Index paresseux numéro final → tronçon ; un numéro présent dans plusieurs couches n’est pas résolu (ambigu). */
  const parNumero = (): Map<string, Troncon> => {
    if (numeros) return numeros;
    const m = new Map<string, Troncon>(); const doublons = new Set<string>();
    for (const t of p.troncons) { const k = numeroCourt(t.properties.id); if (k === null) continue; if (m.has(k)) doublons.add(k); m.set(k, t); }
    for (const k of doublons) m.delete(k);
    return (numeros = m);
  };
  return texte => {
    const q = normaliser(texte); if (!q) return [];
    // Identifiant complet, ou nom court « Haie 6271 » / « 6271 » (numéro final unique sur le pilote).
    const n = /^(?:haie\s*)?(\d+)$/i.exec(texte.trim())?.[1];
    const exact = p.index.troncons.get(texte.trim()) ?? (n !== undefined ? parNumero().get(n) : undefined);
    const resultats = communes.filter(c => normaliser(c.nom).startsWith(q) || c.id.startsWith(q));
    resultats.sort((a,b) => Number(normaliser(b.nom) === q || b.id === q) - Number(normaliser(a.nom) === q || a.id === q) || a.nom.localeCompare(b.nom, 'fr') || a.id.localeCompare(b.id));
    const haie = exact ? [{ genre: 'haie' as const, id: exact.properties.id, nom: nomCourt(exact.properties.id), couverture: '', emprise: empriseDe([exact.geometry.coordinates]) }] : [];
    // Identifiant complet ou « Haie N » : la haie d’abord ; simple nombre : les communes (code INSEE) d’abord.
    return /^haie/i.test(texte.trim()) || p.index.troncons.has(texte.trim()) ? [...haie, ...resultats] : [...resultats, ...haie];
  };
}
export function rechercheSecteur(p: PaquetDonnees, choisir: (r: ResultatRecherche) => void): HTMLElement {
  const chercher = creerIndex(p);
  const champRecherche = champ({ libelle: 'Rechercher une commune ou un identifiant exact', nom: 'lieu', type: 'search',
    indication: 'Ex. Almenêches, 61002 ou Haie 6271', aide: 'Communes du pilote uniquement. Un lieu absent n’est pas un territoire sans haie.' });
  const liste = el('div', { id: `${champRecherche.input.id}-resultats`, role: 'listbox', 'aria-label': 'Résultats de recherche' });
  const message = el('p', { class: 'aide', role: 'status' });
  const input = champRecherche.input;
  input.setAttribute('role', 'combobox'); input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', liste.id); input.setAttribute('aria-expanded', 'false');
  let resultats: readonly ResultatRecherche[] = []; let actif = -1;
  const fermer = () => { liste.replaceChildren(); input.setAttribute('aria-expanded','false'); input.removeAttribute('aria-activedescendant'); actif = -1; };
  const activer = () => {
    Array.from(liste.children).forEach((e,i) => e.setAttribute('aria-selected',String(i === actif)));
    if (actif >= 0) input.setAttribute('aria-activedescendant', `${liste.id}-${actif}`);
  };
  const valider = (r: ResultatRecherche) => { choisir(r); fermer(); message.textContent = r.genre === 'commune' ? `${r.nom} (${r.id}), couverture ${r.couverture}.` : 'Haie sélectionnée.'; };
  input.addEventListener('input', () => {
    resultats = chercher(input.value).slice(0,8); actif = -1;
    liste.replaceChildren(...resultats.map((r,i) => {
      const b = el('button',{ type:'button', role:'option', id:`${liste.id}-${i}`, 'aria-selected':'false', class:'suggestion' }, r.genre === 'commune' ? `${r.nom} (${r.id}) — ${r.couverture}` : r.nom);
      b.addEventListener('click', () => valider(r)); return b;
    }));
    input.setAttribute('aria-expanded',String(resultats.length > 0)); input.removeAttribute('aria-activedescendant');
    message.textContent = !input.value.trim() ? '' : resultats.length ? 'Choisissez un résultat (flèches puis Entrée).' : 'Aucune correspondance dans les données. Le lieu peut être hors couverture ; la carte est conservée.';
  });
  input.addEventListener('keydown', e => {
    // Échap ferme d’abord les suggestions ; il ne remonte pas jusqu’à la fermeture du panneau.
    if (e.key === 'Escape') { if (input.getAttribute('aria-expanded') === 'true' || input.value) e.preventDefault(); fermer(); message.textContent = ''; }
    if (['ArrowDown','ArrowUp'].includes(e.key) && resultats.length && liste.children.length) {
      e.preventDefault(); actif = (actif + (e.key === 'ArrowDown' ? 1 : -1) + resultats.length) % resultats.length; activer();
    }
    if (e.key === 'Enter' && liste.children.length) {
      const r = resultats[actif < 0 ? 0 : actif]; if (r) { e.preventDefault(); valider(r); }
    }
  });
  champRecherche.racine.append(liste, message);
  if (p.extensions.communes.etat !== 'disponible') message.textContent = 'Recherche communale indisponible ; utilisez un identifiant exact de haie.';
  return champRecherche.racine;
}
