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

/** Les quatre parties d'une leçon, comme dans XamSQL : « # Pourquoi », « # Comment ça marche », « # Exemple guidé », « # À retenir ». */
const LESSON_PARTS = { "Pourquoi": "pourquoi", "Comment ça marche": "explication", "Exemple guidé": "exemple", "À retenir": "retenir" };
function lessonParts(file, body) {
  const res = {};
  let cur = null;
  let fence = false;
  for (const line of body.split("\n")) {
    if (line.startsWith("```")) fence = !fence;
    const h = !fence && /^# (.+)$/.exec(line);
    if (h) {
      cur = LESSON_PARTS[h[1].trim()];
      if (!cur) throw new Error(`${file} : partie inconnue « ${h[1]} »`);
      res[cur] = [];
      continue;
    }
    if (!cur) {
      if (line.trim()) throw new Error(`${file} : texte avant « # Pourquoi »`);
      continue;
    }
    res[cur].push(line);
  }
  for (const k of Object.values(LESSON_PARTS)) {
    if (!res[k]) throw new Error(`${file} : partie « ${k} » manquante`);
    res[k] = res[k].join("\n").trim();
  }
  return res;
}

const code = (txt, file, what) => {
  const m = /```python\n([\s\S]*?)\n```/.exec(txt ?? "");
  if (!m) throw new Error(`${file} : bloc python manquant dans « ${what} »`);
  return m[1];
};

const GENERATED = ["content.json", "manuel.json"];

function parseExercise(f, raw, lessonIds) {
  const { meta, body } = front(f, raw);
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
}

/* ------------------------------------------------------------------ manuel */
export const CATEGORIES = [
  { id: "python-bases", label: "Python : les bases" },
  { id: "python-fichiers", label: "Python : fichiers" },
  { id: "lire", label: "pandas : lire et écrire" },
  { id: "explorer", label: "Explorer" },
  { id: "selectionner", label: "Sélectionner" },
  { id: "filtrer", label: "Filtrer" },
  { id: "transformer", label: "Trier et transformer" },
  { id: "agreger", label: "Agréger" },
  { id: "joindre", label: "Joindre et empiler" },
  { id: "dates", label: "Dates" },
  { id: "nettoyer", label: "Nettoyer" },
];

export function buildManual(lessonSlugs) {
  const dir = join(root, "content", "manuel");
  const list = (v) => (v ? v.split(",").map((x) => x.trim()).filter(Boolean) : []);
  const entries = readdirSync(dir)
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .map((f) => {
      const { meta, body } = front(f, readFileSync(join(dir, f), "utf8"));
      const e = { id: meta.id, titre: meta.titre, categorie: meta.categorie, ordre: Number(meta.ordre ?? 999), resume: meta.resume, lecon: meta.lecon || undefined, voir: list(meta.voir), motscles: list(meta.motscles), corps: body };
      if (`${e.id}.md` !== f) throw new Error(`${f} : l'id doit être le nom du fichier`);
      for (const k of ["titre", "categorie", "resume"]) if (!e[k]) throw new Error(`${f} : champ ${k} manquant`);
      if (!CATEGORIES.some((c) => c.id === e.categorie)) throw new Error(`${f} : catégorie inconnue « ${e.categorie} »`);
      if (e.lecon && !lessonSlugs.has(e.lecon)) throw new Error(`${f} : leçon inconnue « ${e.lecon} »`);
      for (const b of body.matchAll(/^```([^\n]*)$/gm)) {
        const info = b[1].trim();
        if (info && !["syntaxe", "python", "sql"].includes(info)) throw new Error(`${f} : bloc de code « ${info} » inconnu`);
      }
      return e;
    });
  const ids = new Set(entries.map((e) => e.id));
  for (const e of entries) for (const v of e.voir) if (!ids.has(v)) throw new Error(`${e.id} : « voir » renvoie à une fiche inconnue « ${v} »`);
  const rank = new Map(CATEGORIES.map((c, i) => [c.id, i]));
  entries.sort((a, b) => rank.get(a.categorie) - rank.get(b.categorie) || a.ordre - b.ordre);
  return { categories: CATEGORIES, entries };
}

export function buildContent() {
  const lecons = readdirSync(join(root, "content", "lecons"))
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => {
      const { meta, body } = front(f, readFileSync(join(root, "content", "lecons", f), "utf8"));
      for (const k of ["id", "slug", "titre", "module", "ordre", "minutes", "resume"]) if (!meta[k]) throw new Error(`${f} : champ ${k} manquant`);
      if (!MODULES.some((m) => m.n === Number(meta.module))) throw new Error(`${f} : module inconnu`);
      const parts = lessonParts(f, body);
      const avant = (meta.avant ?? "").split(",").map((x) => x.trim()).filter(Boolean);
      return { id: meta.id, slug: meta.slug, titre: meta.titre, module: Number(meta.module), ordre: Number(meta.ordre), minutes: Number(meta.minutes), resume: meta.resume, avant, ...parts };
    })
    .sort((a, b) => a.module - b.module || a.ordre - b.ordre);
  const lessonIds = new Set(lecons.map((l) => l.id));
  const slugs = new Set(lecons.map((l) => l.slug));
  for (const l of lecons) for (const a of l.avant) if (!slugs.has(a)) throw new Error(`${l.id} : prérequis inconnu ${a}`);
  if (lessonIds.size !== lecons.length) throw new Error("identifiants de leçon en double");

  const readExercises = (dir) =>
    readdirSync(join(root, "content", dir))
      .filter((f) => f.endsWith(".md"))
      .sort()
      .map((f) => parseExercise(f, readFileSync(join(root, "content", dir, f), "utf8"), lessonIds));
  const exercices = readExercises("exercices");
  const test = readExercises("test");
  const order = new Map(lecons.map((l, i) => [l.id, i]));
  exercices.sort((a, b) => order.get(a.lecon) - order.get(b.lecon) || a.id.localeCompare(b.id, "fr", { numeric: true }));
  for (const l of lecons) if (!exercices.some((e) => e.lecon === l.id)) throw new Error(`leçon ${l.id} sans exercice`);
  for (const l of lecons) if (!test.some((q) => q.lecon === l.id)) throw new Error(`leçon ${l.id} sans question dans le test de niveau`);
  test.sort((a, b) => order.get(a.lecon) - order.get(b.lecon) || a.id.localeCompare(b.id, "fr", { numeric: true }));
  const files = readdirSync(join(root, "public", "data")).filter((f) => /\.(csv|json)$/.test(f) && !GENERATED.includes(f));
  return { version: 1, modules: MODULES, lecons, exercices, test, fichiers: files.sort() };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const c = buildContent();
  const m = buildManual(new Set(c.lecons.map((l) => l.slug)));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(c));
  writeFileSync(join(dirname(out), "manuel.json"), JSON.stringify(m));
  console.log(`[xampy] contenu : ${c.lecons.length} leçons, ${c.exercices.length} exercices, ${c.test.length} questions de test, ${m.entries.length} fiches de manuel`);
}
