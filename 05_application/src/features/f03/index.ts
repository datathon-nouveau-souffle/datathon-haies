// Contexte uniquement : aucun croisement affiché ne constitue une relation écologique.
import type { PaquetDonnees } from '../../core/contracts/modele';
import type { MapPort } from '../../core/contracts/ports';
import { el } from '../../shared/ui';
export function controlesContexte(p: PaquetDonnees, carte: () => MapPort | null): HTMLElement {
  const d = el('details', {}, el('summary', {}, 'Couches de contexte'));
  for (const [id, texte, disponible, active] of [
    ['boisements', `Boisements — état ${p.version.millesime}`, p.boisements.length > 0, true],
    ['communes', p.fictif ? 'Limites communales — fixture fictive' : 'Limites communales — ADMIN EXPRESS 2026', p.extensions.communes.etat === 'disponible', false],
  ] as const) {
    const input = el('input', { type: 'checkbox', 'aria-label': texte });
    input.checked = active; input.disabled = !disponible;
    input.addEventListener('change', () => carte()?.activerCouche(id, input.checked));
    d.append(el('label', {}, input, texte + (disponible ? '' : ' (indisponible)')));
  }
  d.append(el('p', { class: 'aide' }, 'Bois : DREAL, Licence Ouverte 2.0, cliché du pilote. Communes : IGN, Licence Ouverte 2.0, couverture du pilote uniquement ; contour administratif complet. Trait discontinu : limite communale. Sources détaillées dans Données. Eau, routes et MOS non embarqués dans cette version. Une superposition ne démontre ni coupure ni déplacement animal.'));
  return d;
}
