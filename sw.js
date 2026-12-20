// Service worker de Mely : garde toute l'appli DANS le téléphone pour qu'elle marche
// sans internet, sans le PC de Nahil, sans aucun serveur.
//
// En ligne (GitHub Pages) : « cache d'abord ». L'appli s'ouvre tout de suite, même en mode avion.
// GitHub Pages ne sert qu'à installer et à recevoir les mises à jour.
// En local (localhost) : « réseau d'abord », pour voir tout de suite les modifications.
//
// RÈGLES : à CHAQUE livraison, monter VERSION (sinon l'iPhone garde l'ancienne version).
//          Après ajout ou renommage d'un fichier, l'ajouter à FICHIERS.
// Les données de Melyna (localStorage) ne sont jamais touchées par une mise à jour.

const VERSION = "2026-12-20b";
const CACHE = "mely-" + VERSION;
const FICHIERS = [
  "./", "index.html", "manifest.webmanifest",
  "css/style.css",
  "js/textes.js", "js/donnees.js", "js/ics.js", "js/fete.js", "js/aide.js", "js/app.js", "js/rappels.js",
  "js/jeux/moteur.js", "js/jeux/precision.js", "js/jeux/ecriture.js", "js/jeux/rythme.js", "js/jeux/chiffres.js",
  "fonts/fredoka.woff2",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"
];
const LOCAL = ["localhost", "127.0.0.1"].includes(self.location.hostname);

// Installation : on télécharge tout d'un coup. Si un seul fichier manque, l'ancienne
// version reste en place (rien ne casse).
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

// Activation : on supprime les anciennes versions du cache.
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k.startsWith("mely-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;

  // Une page demandée (ouverture de l'appli) : on sert toujours index.html.
  const estPage = req.mode === "navigate";

  if (LOCAL) {
    e.respondWith(
      fetch(req).catch(() => caches.match(estPage ? "index.html" : req, { ignoreSearch: true }))
    );
    return;
  }
  e.respondWith(
    caches.match(estPage ? "index.html" : req, { ignoreSearch: true })
      .then((r) => r || fetch(req))
  );
});
