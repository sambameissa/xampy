#!/usr/bin/env node
/**
 * Construit XamPy pour GitHub Pages, dans le sous-dossier /xampy/ du site
 * sambameissa.github.io (le portfolio, dépôt séparé).
 *
 *   node scripts/build-pages.mjs --site ../sambameissa.github.io
 *
 * Seuls les fichiers compilés sont publiés. Le 404.html et la page d'accueil du
 * portfolio sont gérés dans le dépôt du site : « /xampy » doit figurer dans la
 * liste des applis du 404.html pour que les liens directs fonctionnent.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { writePwa } from "./pwa.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const app = join(here, "..");
const arg = (n, d) => {
  const i = process.argv.indexOf(n);
  return i > -1 ? process.argv[i + 1] : d;
};
const site = resolve(arg("--site", join(app, "..", "sambameissa.github.io")));
const base = `/${arg("--base", "/xampy/").replace(/^\/|\/$/g, "")}/`;
const out = join(site, base.replace(/^\/|\/$/g, ""));
const bin = (n) => join(app, "node_modules", n);
const node = (args) => execFileSync(process.execPath, args, { cwd: app, stdio: ["ignore", "ignore", "inherit"] });

const pyodide = /PYODIDE_VERSION = "([^"]+)"/.exec(readFileSync(join(app, "src", "py", "protocol.ts"), "utf8"))[1];

console.log("• contenu");
node([join(here, "build-content.mjs")]);
console.log("• vérification des types");
node([join(bin("typescript"), "bin", "tsc"), "--noEmit", "-p", "tsconfig.json"]);
console.log(`• build (base ${base})`);
rmSync(out, { recursive: true, force: true });
node([join(bin("vite"), "bin", "vite.js"), "build", "--base", base, "--outDir", out, "--emptyOutDir", "--logLevel", "warn"]);
console.log("• version hors ligne (PWA)");
const pwa = writePwa(out, base, pyodide);
console.log(`  ${pwa.files} fichiers préchargés, cache ${pwa.version}, Pyodide ${pyodide}`);
const html = (() => { try { return readFileSync(join(site, "404.html"), "utf8"); } catch { return ""; } })();
if (!html.includes(`"${base.replace(/\/$/, "")}"`)) console.warn(`! ${base} manque dans la liste des applis de ${join(site, "404.html")}`);
console.log(`\nXamPy prêt : ${out}`);
