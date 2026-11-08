/**
 * Empreinte des paramètres, compatible avec le producteur L2 (Python) :
 * `json.dumps(params, sort_keys=True, ensure_ascii=False, separators=(',', ':'))` puis SHA-256.
 * Vérifié sur le paquet réel L2 (hash cb423ff2…). Limite connue : Python écrit `1.0`,
 * JavaScript `1`. Un flottant entier dans les paramètres donnerait une empreinte différente.
 */

export function jsonCanonique(valeur: unknown): string {
  if (Array.isArray(valeur)) return `[${valeur.map(jsonCanonique).join(',')}]`;
  if (valeur !== null && typeof valeur === 'object') {
    const obj = valeur as Record<string, unknown>;
    return `{${Object.keys(obj)
      .sort()
      .map(k => `${JSON.stringify(k)}:${jsonCanonique(obj[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(valeur);
}

/** `null` si Web Crypto est indisponible (contexte non sécurisé) : la vérification est alors signalée, pas inventée. */
export async function sha256Hex(texte: string): Promise<string | null> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) return null;
  const octets = await subtle.digest('SHA-256', new TextEncoder().encode(texte));
  return Array.from(new Uint8Array(octets), o => o.toString(16).padStart(2, '0')).join('');
}

/** Empreinte des paramètres en excluant le champ `parametres_hash`. */
export async function empreinteParametres(parametres: Readonly<Record<string, unknown>>): Promise<string | null> {
  const copie: Record<string, unknown> = { ...parametres };
  delete copie['parametres_hash'];
  return sha256Hex(jsonCanonique(copie));
}
