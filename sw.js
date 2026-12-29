// VitaLink Clínica — service worker SÓ do shell (tela do aplicativo).
// Nunca guarda dado de paciente: API, login e respostas do servidor passam
// direto pela rede, sem cache. Cache próprio, separado do portal pessoal.
const CACHE = "vitalink-clinica-shell-v12-20261228-foto-paciente";
const SHELL = [
  "./",
  "index.html",
  "config.js",
  "api.js",
  "manifest.webmanifest",
  "logo-vitalink.png",
  "icone-clinica-180.png",
  "icone-clinica-192.png",
  "icone-clinica-512.png",
  "icone-clinica-maskable-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("vitalink-clinica-shell-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return; // login e ações: rede direto, sem cache
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // API da clínica: rede direto, sem cache
  const base = new URL("./", self.location.href).pathname;
  const rel = url.pathname.startsWith(base) ? url.pathname.slice(base.length) : null;
  const isShell = rel !== null && (rel === "" || SHELL.includes(rel));
  if (!isShell) return; // qualquer outra coisa: rede direto, sem cache
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("index.html")))
  );
});
