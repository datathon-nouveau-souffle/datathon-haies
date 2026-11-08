/**
 * Panneau de contrôle du paquet (étape 2) : chemin vertical fixture → validation → état → F22.
 * Ouvert seulement avec `?paquet=<dossier relatif>`. Ce n’est pas l’écran métier (étapes 3–4).
 * Tout texte issu des données passe par textContent (jamais innerHTML).
 */
import type { PaquetDonnees } from '../core/contracts/modele';
import { creerMagasin, chargerDans } from '../core/state/magasin';
import type { EtatApplication } from '../core/state/etat';
import { FONCTIONS, entreesFonction, resumerChargement } from '../features/f22';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, texte?: string, classe?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (texte !== undefined) e.textContent = texte;
  if (classe) e.className = classe;
  return e;
};

/** Refuse les adresses externes : le panneau ne lit que des dossiers du même site. */
export function sourceAutorisee(valeur: string, base: string): string | null {
  try {
    const u = new URL(valeur.endsWith('/') ? valeur : `${valeur}/`, base);
    return u.origin === new URL(base).origin ? u.href : null;
  } catch {
    return null;
  }
}

function tableEntrees(p: PaquetDonnees): HTMLTableElement {
  const t = el('table');
  t.append(el('caption', 'Entrées disponibles par fonction (≠ fonction développée)'));
  const tete = el('tr');
  tete.append(el('th', 'Fonction'), el('th', 'Entrées'), el('th', 'Raison'));
  t.createTHead().append(tete);
  const corps = t.createTBody();
  for (const f of FONCTIONS) {
    const e = entreesFonction(p, f);
    const tr = el('tr');
    tr.dataset['fonction'] = f;
    tr.append(
      el('th', f),
      el('td', e.etat === 'disponibles' ? 'Disponibles' : e.etat === 'indisponibles' ? 'Indisponibles' : 'En erreur'),
      el('td', e.etat === 'disponibles' ? '—' : e.raison),
    );
    tr.querySelector('th')?.setAttribute('scope', 'row');
    corps.append(tr);
  }
  return t;
}

function rendre(section: HTMLElement, etat: EtatApplication): void {
  const c = etat.chargement;
  section.setAttribute('aria-busy', String(c.etat === 'en_cours'));
  if (c.etat === 'inactif' || c.etat === 'en_cours') {
    section.replaceChildren(el('h2', 'Chargement du paquet…'));
    return;
  }
  const r = resumerChargement(c);
  const enfants: Node[] = [];
  if (r.banniereFictive) enfants.push(el('p', r.banniereFictive, 'banniere-fictive'));
  enfants.push(el('h2', r.titre), el('p', r.detail));
  if (c.etat === 'invalide') {
    const ul = el('ul');
    for (const p of c.problemes) ul.append(el('li', `${p.gravite === 'erreur' ? 'Erreur' : 'Avertissement'} — ${p.fichier}${p.chemin ? ` (${p.chemin})` : ''} : ${p.message}`));
    enfants.push(ul);
  }
  if (c.etat === 'pret') {
    enfants.push(tableEntrees(c.paquet));
    if (c.paquet.avertissements.length > 0) {
      const ul = el('ul');
      for (const p of c.paquet.avertissements) ul.append(el('li', `Avertissement — ${p.fichier} : ${p.message}`));
      enfants.push(ul);
    }
  }
  section.replaceChildren(...enfants);
}

export function mountControlePaquet(root: HTMLElement, valeur: string, base = location.href): void {
  const main = el('main');
  main.append(el('p', 'Haies / Bocage normand', 'project-name'), el('h1', 'Contrôle du paquet de données'));
  const section = el('section');
  section.setAttribute('aria-live', 'polite');
  main.append(section);
  root.replaceChildren(main);
  const source = sourceAutorisee(valeur, base);
  if (!source) {
    section.replaceChildren(el('h2', 'Adresse refusée'), el('p', 'Seuls les dossiers de ce site peuvent être contrôlés (adresse relative attendue).'));
    return;
  }
  const magasin = creerMagasin();
  magasin.abonner(e => rendre(section, e));
  void chargerDans(magasin, source);
}
