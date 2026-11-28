#!/usr/bin/env node
/**
 * Compile le contenu pédagogique (content/lecons/*.md, content/exercices/*.md)
 * en public/data/content.json, et vérifie sa cohérence (identifiants, liens, sections).
 * L'exécution réelle des exemples et des solutions est vérifiée par tests/test_content.py.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const out = join(root, "public", "data", "content.json");

export const MODULES = [
  { n: 1, titre: "Python pour la donnée", resume: "Les bases du langage utiles au quotidien : types, listes, dictionnaires, boucles, fonctions, fichiers CSV et JSON." },
  { n: 2, titre: "pandas", resume: "Lire, explorer, filtrer, agréger, joindre et nettoyer des tableaux de données." },
];

function front(file, raw) {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw.replace(/\r\n/g, "\n"));
  if (!m) throw new Error(`${file} : en-tête --- manquant`);
  const meta = {};
  for (const line of m[1].split("\n")) {
    if (!line.trim()) continue;
    const kv = /^(\w+):\s*(.*)$/.exec(line);
    if (!kv) throw new Error(`${file} : ligne d'en-tête illisible « ${line} »`);
    meta[kv[1]] = kv[2].trim();
  }
  return { meta, body: m[2].trim() };
}

function sections(body) {
  // Découpe « ## Titre » → texte ; ce qui précède le premier titre est l'énoncé.
  const parts = body.split(/^## /m);
  const res = { "": parts[0].trim() };
  for (const p of parts.slice(1)) {
    const nl = p.indexOf("\n");
    res[p.slice(0, nl).trim().toLowerCase()] = p.slice(nl + 1).trim();
  }
  return res;
}

const code = (txt, file, what) => {
  const m = /```python\n([\s\S]*?)\n```/.exec(txt ?? "");
  if (!m) throw new Error(`${file} : bloc python manquant dans « ${what} »`);
  return m[1];
};

export function buildContent() {
  const lecons = readdirSync(join(root, "content", "lecons"))
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => {
      const { meta, body } = front(f, readFileSync(join(root, "content", "lecons", f), "utf8"));
      for (const k of ["id", "slug", "titre", "module", "ordre", "minutes", "resume"]) if (!meta[k]) throw new Error(`${f} : champ ${k} manquant`);
      if (!MODULES.some((m) => m.n === Number(meta.module))) throw new Error(`${f} : module inconnu`);
      return { id: meta.id, slug: meta.slug, titre: meta.titre, module: Number(meta.module), ordre: Number(meta.ordre), minutes: Number(meta.minutes), resume: meta.resume, corps: body };
    })
    .sort((a, b) => a.module - b.module || a.ordre - b.ordre);
  const lessonIds = new Set(lecons.map((l) => l.id));
  if (lessonIds.size !== lecons.length) throw new Error("identifiants de leçon en double");

  const exercices = readdirSync(join(root, "content", "exercices"))
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => {
      const { meta, body } = front(f, readFileSync(join(root, "content", "exercices", f), "utf8"));
      for (const k of ["id", "lecon", "titre", "difficulte"]) if (!meta[k]) throw new Error(`${f} : champ ${k} manquant`);
      if (`${meta.id}.md` !== f) throw new Error(`${f} : l'id doit être le nom du fichier`);
      if (!lessonIds.has(meta.lecon)) throw new Error(`${f} : leçon inconnue ${meta.lecon}`);
      const s = sections(body);
      if (!s[""]) throw new Error(`${f} : énoncé vide`);
      return {
        id: meta.id,
        lecon: meta.lecon,
        titre: meta.titre,
        difficulte: Number(meta.difficulte),
        ordonne: meta.ordonne === "oui",
        enonce: s[""],
        depart: s["départ"] ? code(s["départ"], f, "Départ") : "",
        solution: code(s["solution"], f, "Solution"),
        indices: (s["indices"] ?? "").split("\n").map((l) => l.replace(/^[-*]\s+/, "").trim()).filter(Boolean),
        explication: s["explication"] ?? "",
      };
    });
  const order = new Map(lecons.map((l, i) => [l.id, i]));
  exercices.sort((a, b) => order.get(a.lecon) - order.get(b.lecon) || a.id.localeCompare(b.id, "fr", { numeric: true }));
  for (const l of lecons) if (!exercices.some((e) => e.lecon === l.id)) throw new Error(`leçon ${l.id} sans exercice`);
  const files = readdirSync(join(root, "public", "data")).filter((f) => /\.(csv|json)$/.test(f) && f !== "content.json");
  return { version: 1, modules: MODULES, lecons, exercices, fichiers: files.sort() };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const c = buildContent();
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(c));
  console.log(`[xampy] contenu : ${c.lecons.length} leçons, ${c.exercices.length} exercices -> public/data/content.json`);
}
