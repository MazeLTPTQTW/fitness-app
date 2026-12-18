/* Service Worker: macht die App offline nutzbar.
   - Beim Installieren werden alle Dateien (App, Schriften, Icons, alle Übungsfotos) gespeichert.
   - Die App selbst (index.html) wird zuerst frisch aus dem Netz geholt, damit Updates ankommen.
     Ohne Netz (oder nach 4 Sekunden) kommt die gespeicherte Fassung.
   - Bilder, Schriften und Icons kommen direkt aus dem Speicher.
   Die Liste unten erzeugt `node tools/make-sw.js`. Nach neuen oder geänderten Bildern neu ausführen. */

// ASSETS-START
const VERSION = 'd0cfea4a536f';
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./fonts/barlow-400.woff2",
  "./fonts/barlow-500.woff2",
  "./fonts/barlow-600.woff2",
  "./fonts/barlow-condensed-600.woff2",
  "./fonts/barlow-condensed-700.woff2",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./img/barbellcurl-0.jpg",
  "./img/barbellcurl-1.jpg",
  "./img/bbincline-0.jpg",
  "./img/bbincline-1.jpg",
  "./img/bench-0.jpg",
  "./img/bench-1.jpg",
  "./img/bentrow-0.jpg",
  "./img/bentrow-1.jpg",
  "./img/bridge-0.jpg",
  "./img/bridge-1.jpg",
  "./img/butterfly-0.jpg",
  "./img/butterfly-1.jpg",
  "./img/cablecrunch-0.jpg",
  "./img/cablecrunch-1.jpg",
  "./img/cablecurl-0.jpg",
  "./img/cablecurl-1.jpg",
  "./img/cablefly-0.jpg",
  "./img/cablefly-1.jpg",
  "./img/cablehammer-0.jpg",
  "./img/cablehammer-1.jpg",
  "./img/cablelat-0.jpg",
  "./img/cablelat-1.jpg",
  "./img/calf-0.jpg",
  "./img/calf-1.jpg",
  "./img/calfpress-0.jpg",
  "./img/calfpress-1.jpg",
  "./img/chestpress-0.jpg",
  "./img/chestpress-1.jpg",
  "./img/closebench-0.jpg",
  "./img/closebench-1.jpg",
  "./img/crunch-0.jpg",
  "./img/crunch-1.jpg",
  "./img/dbbench-0.jpg",
  "./img/dbbench-1.jpg",
  "./img/dbrow-0.jpg",
  "./img/dbrow-1.jpg",
  "./img/declcrunch-0.jpg",
  "./img/declcrunch-1.jpg",
  "./img/dipmach-0.jpg",
  "./img/dipmach-1.jpg",
  "./img/dips-0.jpg",
  "./img/dips-1.jpg",
  "./img/ezcurl-0.jpg",
  "./img/ezcurl-1.jpg",
  "./img/facepull-0.jpg",
  "./img/facepull-1.jpg",
  "./img/goblet-0.jpg",
  "./img/goblet-1.jpg",
  "./img/hacksq-0.jpg",
  "./img/hacksq-1.jpg",
  "./img/hammer-0.jpg",
  "./img/hammer-1.jpg",
  "./img/hangleg-0.jpg",
  "./img/hangleg-1.jpg",
  "./img/hipthrust-0.jpg",
  "./img/hipthrust-1.jpg",
  "./img/incline-0.jpg",
  "./img/incline-1.jpg",
  "./img/inclinecurl-0.jpg",
  "./img/inclinecurl-1.jpg",
  "./img/lateral-0.jpg",
  "./img/lateral-1.jpg",
  "./img/latpull-0.jpg",
  "./img/latpull-1.jpg",
  "./img/legcurl-0.jpg",
  "./img/legcurl-1.jpg",
  "./img/legext-0.jpg",
  "./img/legext-1.jpg",
  "./img/legpress-0.jpg",
  "./img/legpress-1.jpg",
  "./img/legraise-0.jpg",
  "./img/legraise-1.jpg",
  "./img/machpress-0.jpg",
  "./img/machpress-1.jpg",
  "./img/ohext-0.jpg",
  "./img/ohext-1.jpg",
  "./img/ohp-0.jpg",
  "./img/ohp-1.jpg",
  "./img/ohrope-0.jpg",
  "./img/ohrope-1.jpg",
  "./img/onearmrow-0.jpg",
  "./img/onearmrow-1.jpg",
  "./img/plank-0.jpg",
  "./img/plank-1.jpg",
  "./img/pullup-0.jpg",
  "./img/pullup-1.jpg",
  "./img/pushdown-0.jpg",
  "./img/pushdown-1.jpg",
  "./img/rdl-0.jpg",
  "./img/rdl-1.jpg",
  "./img/revfly-0.jpg",
  "./img/revfly-1.jpg",
  "./img/revflye-0.jpg",
  "./img/revflye-1.jpg",
  "./img/seatcalf-0.jpg",
  "./img/seatcalf-1.jpg",
  "./img/seatlegcurl-0.jpg",
  "./img/seatlegcurl-1.jpg",
  "./img/seatrow-0.jpg",
  "./img/seatrow-1.jpg",
  "./img/sidebridge-0.jpg",
  "./img/sidebridge-1.jpg",
  "./img/sissy-0.jpg",
  "./img/sissy-1.jpg",
  "./img/squat-0.jpg",
  "./img/squat-1.jpg",
  "./img/tbar-0.jpg",
  "./img/tbar-1.jpg",
  "./img/v_band-0.jpg",
  "./img/v_band-1.jpg",
  "./img/v_chin-0.jpg",
  "./img/v_chin-1.jpg",
  "./img/v_mixed-0.jpg",
  "./img/v_mixed-1.jpg",
  "./img/v_wide-0.jpg",
  "./img/v_wide-1.jpg"
];
// ASSETS-END

const CACHE = 'tp-cache-' + VERSION;
const PAGE = new URL('./index.html', self.registration.scope).href;

self.addEventListener('install', (ev) => {
  // cache: 'reload' = am Browser-Zwischenspeicher vorbei, damit wirklich die neue Fassung gespeichert wird
  ev.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('tp-cache-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function fromNetwork(req, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    // no-cache: beim Server nachfragen, ob es eine neuere Fassung gibt (GitHub erlaubt sonst 10 Min. alte Kopien)
    fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => { clearTimeout(t); resolve(res); }, (err) => { clearTimeout(t); reject(err); });
  });
}

self.addEventListener('fetch', (ev) => {
  const req = ev.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    // Ohne Netz gar nicht erst fragen (sonst zeigt das iPhone eine Flugmodus-Meldung)
    if (self.navigator && self.navigator.onLine === false) {
      ev.respondWith(caches.match(PAGE).then((hit) => hit || fetch(req)));
      return;
    }
    ev.respondWith(
      fromNetwork(req, 4000)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(PAGE, copy)); }
          return res;
        })
        .catch(() => caches.match(PAGE))
    );
    return;
  }

  ev.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});
