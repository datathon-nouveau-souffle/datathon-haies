/** Bouton, champ de saisie et groupe de cases : contrôles nommés, focus visible, cibles ≥ 32 px. */
import { el, idUnique } from './dom';

export interface OptionsBouton {
  readonly libelle: string;
  readonly variante?: 'principal' | 'secondaire' | 'discret';
  /** Bouton bascule : aria-pressed reflète l’état. */
  readonly presse?: boolean;
  readonly desactive?: boolean;
  readonly surClic?: (e: MouseEvent) => void;
}

export function bouton(o: OptionsBouton): HTMLButtonElement {
  const variante = o.variante ?? 'secondaire';
  const b = el('button', {
    type: 'button',
    class: `bouton${variante === 'secondaire' ? '' : ` bouton--${variante}`}`,
    'aria-pressed': o.presse === undefined ? undefined : String(o.presse),
    disabled: o.desactive === true,
  }, o.libelle);
  if (o.surClic) b.addEventListener('click', o.surClic);
  return b;
}

export interface OptionsChamp {
  readonly libelle: string;
  readonly nom: string;
  readonly type?: 'search' | 'text';
  readonly valeur?: string;
  readonly indication?: string;
  readonly aide?: string;
  readonly surSaisie?: (valeur: string) => void;
}

export function champ(o: OptionsChamp): { racine: HTMLDivElement; input: HTMLInputElement } {
  const id = idUnique('champ');
  const idAide = o.aide ? `${id}-aide` : undefined;
  const input = el('input', {
    id,
    name: o.nom,
    type: o.type ?? 'text',
    placeholder: o.indication,
    autocomplete: 'off',
    spellcheck: 'false',
    'aria-describedby': idAide,
  });
  input.value = o.valeur ?? '';
  if (o.surSaisie) input.addEventListener('input', () => o.surSaisie?.(input.value));
  const racine = el('div', { class: 'champ' }, el('label', { for: id }, o.libelle), input, o.aide ? el('p', { class: 'aide', id: idAide }, o.aide) : null);
  return { racine, input };
}

export interface OptionCase<V extends string> {
  readonly valeur: V;
  readonly libelle: string;
}

export function cases<V extends string>(
  legende: string,
  nom: string,
  options: readonly OptionCase<V>[],
  cochees: readonly V[],
  surChangement: (cochees: V[]) => void,
): HTMLFieldSetElement {
  const fs = el('fieldset', { class: 'cases' }, el('legend', {}, legende));
  const inputs: HTMLInputElement[] = [];
  for (const o of options) {
    const input = el('input', { type: 'checkbox', name: nom, value: o.valeur });
    input.checked = cochees.includes(o.valeur);
    inputs.push(input);
    fs.append(el('label', { class: 'case' }, input, o.libelle));
  }
  fs.addEventListener('change', () => surChangement(inputs.filter(i => i.checked).map(i => i.value as V)));
  return fs;
}
