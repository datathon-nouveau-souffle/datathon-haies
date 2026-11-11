/* Le manifeste est injecté au build ; aucun téléchargement externe ni calcul métier. */
const MANIFESTE = __MANIFESTE__;
const BASE = self.registration.scope;
const PREFIXE = 'haies-mvp:' + encodeURIComponent(new URL(BASE).pathname) + ':';
const NOM = PREFIXE + MANIFESTE.version;
const META = new URL('offline-manifest.json', BASE).href;
const URLS = new Set(MANIFESTE.fichiers.map(f => new URL(f.chemin, BASE).href));
let preparation = null;
const sha = async octets => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', octets)), n => n.toString(16).padStart(2, '0')).join('');

async function complete(cache) {
  return !!await cache.match(META) && (await Promise.all([...URLS].map(u => cache.match(u)))).every(Boolean);
}
async function preparer() {
  const cache = await caches.open(NOM);
  if (await complete(cache)) return;
  // Un build distinct écrit dans un cache distinct ; l’ancien reste disponible si ceci échoue.
  await caches.delete(NOM);
  const nouveau = await caches.open(NOM);
  try {
    const liste = [...MANIFESTE.fichiers];
    const traiter = async () => {
      while (liste.length) {
        const f = liste.shift();
        const url = new URL(f.chemin, BASE).href;
        const r = await fetch(url, { cache: 'no-store', redirect: 'error' });
        if (!r.ok || r.type === 'opaque') throw new Error('Fichier indisponible : ' + f.chemin);
        const contenu = await r.clone().arrayBuffer();
        if (contenu.byteLength !== f.octets || await sha(contenu) !== f.sha256) throw new Error('Intégrité différente : ' + f.chemin);
        await nouveau.put(url, r);
      }
    };
    // Attendre aussi les requêtes restantes avant d’effacer un candidat raté.
    const resultats = await Promise.allSettled(Array.from({ length: 4 }, traiter));
    if (resultats.some(r => r.status === 'rejected')) throw new Error('Préparation incomplète (réseau, version ou stockage).');
    await nouveau.put(META, new Response(JSON.stringify(MANIFESTE), { headers: { 'Content-Type': 'application/json' } }));
  } catch (e) { await caches.delete(NOM); throw e; }
}
async function adopter() {
  const cache = await caches.open(NOM);
  if (!await complete(cache)) return;
  // Les pages de cette version rechargent au changement de contrôleur, avant toute nouvelle lecture.
  await self.clients.claim();
  for (const nom of await caches.keys()) if (nom.startsWith(PREFIXE) && nom !== NOM) await caches.delete(nom);
}
self.addEventListener('install', () => {}); // Préparation exclusivement sur demande de la page.
self.addEventListener('activate', e => e.waitUntil(adopter()));
self.addEventListener('message', e => {
  if (e.data?.type !== 'PREPARER') return;
  e.waitUntil((async () => {
    try {
      if (!preparation) preparation = preparer().finally(() => { preparation = null; });
      await preparation;
      const enAttente = !!self.registration.waiting;
      if (enAttente) await self.skipWaiting();
      else await adopter();
      e.ports[0]?.postMessage({ ok: true, version: MANIFESTE.version });
    } catch { e.ports[0]?.postMessage({ ok: false }); }
  })());
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== new URL(BASE).origin || !u.href.startsWith(BASE)) return;
  e.respondWith((async () => {
    const cache = await caches.open(NOM);
    if (!await cache.match(META)) return fetch(e.request);
    if (e.request.mode === 'navigate') return await cache.match(new URL('index.html', BASE).href) ?? new Response('Copie locale indisponible. Repréparez-la en ligne.', { status: 503 });
    // Les fichiers du manifeste sont des octets statiques contrôlés par SHA-256.
    // Les requêtes de module portent parfois Origin, absent lors de la préparation.
    const r = URLS.has(u.href) ? await cache.match(u.href, { ignoreVary: true }) : await cache.match(e.request);
    if (r) return r;
    // Une ressource connue manquante ne doit jamais être remplacée par une autre version en ligne.
    if (URLS.has(u.href) || u.href === META) return new Response('Copie locale incomplète. Repréparez-la en ligne.', { status: 503 });
    return fetch(e.request);
  })());
});
