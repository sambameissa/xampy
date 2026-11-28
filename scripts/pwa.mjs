/**
 * Version installable et hors ligne (PWA) de la version web.
 * Après le build Vite : écrit manifest.webmanifest et sw.js dans le dossier publié,
 * et ajoute le lien du manifeste dans index.html.
 *
 * Le service worker précharge l'application (code, polices, contenu, données) et garde
 * en cache Python (Pyodide, depuis le CDN jsDelivr) dès son premier chargement :
 * après une première séance, XamPy marche sans connexion.
 * Le nom du cache de l'appli dépend du contenu : chaque publication remplace l'ancien.
 * Le cache Pyodide dépend de sa version seulement : il survit aux publications.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

export function writePwa(outDir, base, pyodideVersion) {
  const manifest = {
    name: "XamPy — Python et pandas pour la donnée",
    short_name: "XamPy",
    description: "Leçons et exercices corrigés de Python et pandas, en français, exécutés dans le navigateur.",
    lang: "fr",
    start_url: "./",
    scope: "./",
    display: "standalone",
    background_color: "#13233a",
    theme_color: "#13233a",
    icons: [{ src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
  writeFileSync(join(outDir, "manifest.webmanifest"), JSON.stringify(manifest, null, 2));

  const keep = (rel) => !/\.woff$/.test(rel) && rel !== "sw.js"; // les navigateurs récents prennent le .woff2
  const files = walk(outDir)
    .map((p) => relative(outDir, p).split(sep).join("/"))
    .filter(keep)
    .sort();
  const hash = createHash("sha256");
  for (const f of files) hash.update(f).update(readFileSync(join(outDir, f)));
  const version = hash.digest("hex").slice(0, 12);
  const urls = ["./", ...files.filter((f) => f !== "index.html")];

  const sw = `/* XamPy — service worker généré par scripts/pwa.mjs (version ${version}). */
const CACHE = "xampy-${version}";
const PY_CACHE = "xampy-pyodide-${pyodideVersion}";
const PY_PREFIX = "https://cdn.jsdelivr.net/pyodide/v${pyodideVersion}/";
const PRECACHE = ${JSON.stringify(urls)};

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("xampy-") && k !== CACHE && k !== PY_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Python (Pyodide et ses paquets) : versionné par son adresse, gardé en cache dès le premier usage.
  if (req.url.startsWith(PY_PREFIX)) {
    event.respondWith(
      caches.open(PY_CACHE).then((c) =>
        c.match(req).then(
          (hit) =>
            hit ||
            fetch(req).then((r) => {
              if (r.ok) c.put(req, r.clone());
              return r;
            }),
        ),
      ),
    );
    return;
  }
  if (url.origin !== location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  // Pages : réseau d'abord (nouvelle version dès qu'elle est publiée), sinon l'application en cache.
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).then((r) => (r.ok ? r : caches.match("./"))).catch(() => caches.match("./")));
    return;
  }
  // Fichiers : cache d'abord (ils sont versionnés), réseau sinon.
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
`;
  writeFileSync(join(outDir, "sw.js"), sw);

  const indexPath = join(outDir, "index.html");
  let html = readFileSync(indexPath, "utf8");
  if (!html.includes('rel="manifest"')) {
    html = html.replace(
      "</head>",
      `    <link rel="manifest" href="${base}manifest.webmanifest" />\n    <meta name="theme-color" content="#13233a" />\n  </head>`,
    );
    writeFileSync(indexPath, html);
  }
  return { version, files: urls.length };
}
