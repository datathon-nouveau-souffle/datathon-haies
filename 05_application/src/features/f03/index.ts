// Contexte uniquement : aucun croisement affiché ne constitue une relation écologique.
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { MapPort } from '../../core/contracts/ports';
import { el } from '../../shared/ui';
export function controlesContexte(p: PaquetDonnees, carte: () => MapPort | null): HTMLElement {
  const d = el('details', {class:'contexte-couches'}, el('summary', {}, 'Couches de contexte'));
  for (const [id, texte, disponible, active] of [
    ['boisements', `Boisements — état ${p.version.millesime}`, p.boisements.length > 0, true],
    ['communes', p.fictif ? 'Limites communales — fixture fictive' : 'Limites communales — ADMIN EXPRESS 2026', p.extensions.communes.etat === 'disponible', false],
  ] as const) {
    const input = el('input', { type: 'checkbox', 'aria-label': texte });
    input.dataset['couche']=id;
    input.checked = active; input.disabled = !disponible;
    input.addEventListener('change', () => carte()?.activerCouche(id, input.checked));
    d.append(el('label', {}, input, texte + (disponible ? '' : ' (indisponible)')));
  }
  const contexte=p.extensions.contexte;
  if(contexte.etat==='disponible')for(const couche of contexte.donnees.couches) {
    const input=el('input',{type:'checkbox','aria-label':`${couche.libelle} — contexte IGN`});
    input.dataset['couche']=couche.id;
    input.addEventListener('change',()=>carte()?.activerCouche(couche.id,input.checked));
    d.append(el('label',{},input,`${couche.libelle} — IGN, extrait ${couche.date_recuperation} ; observation non datée`));
  }
  if(contexte.etat==='invalide'||contexte.etat==='erreur')d.append(el('p',{class:'aide'},'Routes et hydrographie indisponibles : fichier de contexte refusé ou non chargé.'));
  d.append(el('p', { class: 'aide' }, 'Bois : DREAL, Licence Ouverte 2.0, cliché du pilote. Communes : IGN, Licence Ouverte 2.0, couverture du pilote uniquement ; contour administratif complet. Trait discontinu : limite communale. Sources détaillées dans Données. Routes et hydrographie, si fournies, sont des repères facultatifs. MOS, rail, bâti et zones humides ne sont pas embarqués. Aucun croisement de faisabilité calculé. Une superposition ne démontre ni coupure ni déplacement animal.'));
  return d;
}
