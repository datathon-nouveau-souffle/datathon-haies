import { el, bouton } from '../shared/ui';

interface ManifesteOffline { readonly schema_version: '1.0'; readonly version: string; readonly octets: number; readonly fichiers: readonly { readonly chemin: string }[] }
const base = (): URL => new URL('.', document.baseURI);
const prefixe = (): string => 'haies-mvp:' + encodeURIComponent(base().pathname) + ':';
const mo = (n: number): string => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(n / 1024 / 1024) + ' Mo';
const attendre = (w: ServiceWorker): Promise<void> => new Promise((resolve, reject) => {
  if (w.state === 'installed' || w.state === 'activated') return resolve();
  const fin = (): void => {
    if (w.state === 'redundant') { clearTimeout(t); w.removeEventListener('statechange', fin); reject(new Error('Installation impossible.')); }
    else if (w.state === 'installed' || w.state === 'activated') { clearTimeout(t); w.removeEventListener('statechange', fin); resolve(); }
  };
  const t = setTimeout(() => { w.removeEventListener('statechange', fin); reject(new Error('Installation trop longue.')); }, 30_000);
  w.addEventListener('statechange', fin);
});

/** Toujours monté avant une préparation ; chaque nouvelle version du contrôleur recharge la page. */
export function installerRechargeCoherente(): void {
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('controllerchange', () => location.reload());
}
/** Marque de session : le rechargement voulu après préparation rouvre le panneau et y rend le focus. */
const CLE_REOUVRIR = 'haies-mvp:hors-ligne:reouvrir';
const marquer = (v: boolean): void => { try { if (v) sessionStorage.setItem(CLE_REOUVRIR, String(Date.now())); else sessionStorage.removeItem(CLE_REOUVRIR); } catch { /* stockage refusé : simple confort */ } };
/** Valable 15 s : le rechargement suit l’activation du contrôleur, après la fin de la préparation. */
const marque = (): boolean => { try { const t = Number(sessionStorage.getItem(CLE_REOUVRIR)); return t > 0 && Date.now() - t < 15_000; } catch { return false; } };

export function panneauHorsLigne(): HTMLElement {
  const statut = el('p', { class: 'etat-offline', role: 'status' }, 'Copie hors ligne non préparée. Une première ouverture nécessite les fichiers.');
  const info = el('p', { class: 'aide' });
  const retour = el('div');
  const panneau = el('details', { class: 'hors-ligne' }, el('summary', {}, 'Consulter hors connexion'), statut,
    el('p', { class: 'aide' }, 'Prépare le pilote, ses sources et les clichés historiques embarqués. La copie reste disponible après coupure ; le fond IGN facultatif nécessite une connexion. Une mise à jour recharge l’application et conserve les sélections compatibles.'), info);
  const possible = 'serviceWorker' in navigator && 'caches' in globalThis && isSecureContext;
  const actualiser = async (): Promise<void> => {
    try {
      if (!possible || !navigator.serviceWorker.controller) return;
      const noms = await caches.keys();
      for (const nom of noms.filter(n => n.startsWith(prefixe()))) {
        const c = await caches.open(nom);
        const r = await c.match(new URL('offline-manifest.json', base()).href);
        if (!r) continue;
        const m = await r.json() as ManifesteOffline;
        const complet = (await Promise.all(m.fichiers.map(f => c.match(new URL(f.chemin, base()).href)))).every(Boolean);
        if (complet) { statut.textContent = `Copie prête hors connexion : version ${m.version.slice(0, 12)}, ${mo(m.octets)}. Réseau ${navigator.onLine ? 'disponible' : 'coupé'}.`; return; }
      }
      statut.textContent = 'Copie hors ligne incomplète ou effacée. Préparez-la à nouveau avec une connexion.';
    } catch { statut.textContent = 'Stockage hors ligne indisponible. Utilisez l’archive locale ou autorisez le stockage, puis réessayez.'; }
  };
  const preparer = bouton({ libelle: 'Préparer ou mettre à jour la copie', surClic: async () => {
    preparer.disabled = true;
    marquer(true);
    statut.textContent = 'Préparation et vérification des fichiers… L’application sera rechargée.';
    try {
      // Détecte un stockage refusé avant d’enregistrer un service worker.
      try { await caches.keys(); } catch { marquer(false); statut.textContent = 'Stockage hors ligne indisponible. Autorisez le stockage ou utilisez l’archive locale.'; return; }
      const reg = await navigator.serviceWorker.register(new URL('haies-sw.js', base()), { scope: base().href, updateViaCache: 'none' });
      await reg.update();
      const worker = reg.installing ?? reg.waiting ?? reg.active;
      if (!worker) throw new Error('Worker absent.');
      await attendre(worker);
      await new Promise<void>((resolve, reject) => {
        const canal = new MessageChannel();
        const delai = setTimeout(() => { canal.port1.close(); reject(new Error('Préparation trop longue.')); }, 60_000);
        canal.port1.onmessage = e => { clearTimeout(delai); canal.port1.close(); e.data?.ok ? resolve() : reject(new Error('Préparation refusée.')); };
        worker.postMessage({ type: 'PREPARER' }, [canal.port2]);
      });
      await actualiser();
      marquer(true); // rechargement attendu à l’activation : rouvrir le panneau ensuite
    } catch { marquer(false); statut.textContent = 'Préparation impossible : vérifiez la connexion et l’espace de stockage, puis réessayez. La copie précédente est conservée si elle était complète.'; }
    finally { preparer.disabled = false; }
  } });
  preparer.disabled = !possible;
  const effacer = bouton({ libelle: 'Effacer la copie hors ligne', variante: 'discret', surClic: () => {
    retour.replaceChildren(el('p', {}, 'Supprimer les fichiers hors ligne de cette application ? La sélection personnelle sera conservée.'),
      bouton({ libelle: 'Confirmer l’effacement hors ligne', surClic: async () => {
        try {
          const reg = await navigator.serviceWorker.getRegistration(base().href);
          if (reg?.scope === base().href) await reg.unregister();
          for (const nom of await caches.keys()) if (nom.startsWith(prefixe())) await caches.delete(nom);
          retour.replaceChildren(); statut.textContent = 'Copie hors ligne effacée. La prochaine ouverture nécessite une connexion.'; effacer.focus();
        } catch { statut.textContent = 'Effacement impossible : stockage indisponible.'; }
      } }), bouton({ libelle: 'Annuler l’effacement', surClic: () => { retour.replaceChildren(); effacer.focus(); } }));
  } });
  effacer.disabled = !possible;
  panneau.append(el('div', { class: 'actions-export' }, preparer, effacer), retour);
  if (!possible) info.textContent = 'Préparation web indisponible ici. L’archive locale se lance avec Python sur localhost ; aucune installation de bibliothèque n’est nécessaire.';
  else void fetch(new URL('offline-manifest.json', base())).then(r => r.ok ? r.json() as Promise<ManifesteOffline> : null).then(m => {
    if (m) info.textContent = `${m.fichiers.length} fichiers embarqués, ${mo(m.octets)} à stocker. Archive locale également disponible à la livraison.`;
  }).catch(() => { info.textContent = 'Poids de la copie indisponible ; utilisez un build de production pour préparer le hors ligne.'; });
  void actualiser();
  if (marque()) {
    marquer(false);
    panneau.open = true;
    requestAnimationFrame(() => { panneau.scrollIntoView({ block: 'nearest' }); panneau.querySelector('summary')?.focus(); });
  }
  return panneau;
}
