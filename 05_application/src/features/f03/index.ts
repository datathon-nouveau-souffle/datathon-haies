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
  if(p.manifeste?.fichiers.contexte)for(const [id,libelle] of [['routes','Routes'],['hydrographie','Hydrographie']] as const) {
    const input=el('input',{type:'checkbox','aria-label':`${libelle} — contexte IGN`});
    input.dataset['couche']=id;
    const message=el('span',{'role':'status'});
    const ligne=el('label',{},input,`${libelle} — IGN ; observation non datée`,message);
    input.addEventListener('change',async()=>{
      if(!input.checked){carte()?.activerCouche(id,false);return;}
      message.textContent=' Chargement…';
      const r=await p.chargerContexte?.();
      if(!d.isConnected)return;
      if(r?.etat!=='disponible'){input.checked=false;message.textContent=' Contexte indisponible : fichier refusé ou non chargé.';return;}
      const couche=r.donnees.couches.find(c=>c.id===id);
      if(!couche){input.checked=false;message.textContent=' Couche indisponible.';return;}
      message.textContent=` Extrait ${couche.date_recuperation}.`;
      carte()?.fournirContexte?.(r.donnees);
      carte()?.activerCouche(id,input.checked);
    });
    d.append(ligne);
  }
  d.append(el('p', { class: 'aide' }, 'Bois : DREAL, Licence Ouverte 2.0, cliché du pilote. Communes : IGN, Licence Ouverte 2.0, couverture du pilote uniquement ; contour administratif complet. Trait discontinu : limite communale. Sources détaillées dans Données. Routes et hydrographie, si fournies, sont des repères facultatifs. MOS, rail, bâti et zones humides ne sont pas embarqués. Aucun croisement de faisabilité calculé. Une superposition ne démontre ni coupure ni déplacement animal.'));
  return d;
}
