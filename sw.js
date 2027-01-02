// Guarda a página e as letras para abrir sem internet
const CAIXA = 'meu-magic-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (x) => x.waitUntil(clients.claim()));
const guarda = async (nome, q, r) => { if (r.ok) { const c = await caches.open(nome); await c.put(q, r.clone()); } return r; };
self.addEventListener('fetch', (x) => {
  const q = x.request, u = new URL(q.url); if (q.method !== 'GET') return;
  if (q.mode === 'navigate') {
    // Sempre tenta a versão nova primeiro; sem rede, usa a guardada
    x.respondWith((async () => {
      const rede = fetch(q).then((r) => guarda(CAIXA, u.origin + u.pathname, r)); rede.catch(() => {});
      const velha = await caches.match(u.origin + u.pathname); if (!velha) return rede;
      return Promise.race([rede.catch(() => velha), new Promise((s) => setTimeout(s, 6000, velha))]).then((r) => r);
    })());
  } else if (/^fonts\.g/.test(u.host)) {
    x.respondWith((async () => (await caches.match(q.url)) || fetch(q.url, { mode: 'cors', credentials: 'omit' }).then((r) => guarda(CAIXA, q.url, r)).catch(() => fetch(q)))());
  }
});
