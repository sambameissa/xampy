/** Contenu pédagogique (content/*.md, compilé en public/data/content.json). */
import { asset } from "../app/router.js";

export interface Module {
  n: number;
  titre: string;
  resume: string;
}

export interface Lesson {
  id: string;
  slug: string;
  titre: string;
  module: number;
  ordre: number;
  minutes: number;
  resume: string;
  /** Slugs des leçons à lire avant. */
  avant: string[];
  pourquoi: string;
  explication: string;
  exemple: string;
  retenir: string;
}

export interface Exercise {
  id: string;
  lecon: string;
  titre: string;
  difficulte: number;
  ordonne: boolean;
  enonce: string;
  depart: string;
  solution: string;
  indices: string[];
  explication: string;
}

export interface Catalog {
  modules: Module[];
  lecons: Lesson[];
  exercices: Exercise[];
  /** Questions du test de niveau (même format qu'un exercice). */
  test: Exercise[];
  fichiers: string[];
  /** Exercices dans l'ordre du parcours. */
  ordered: Exercise[];
  lessonById: Map<string, Lesson>;
  lessonBySlug: Map<string, Lesson>;
  exerciseById: Map<string, Exercise>;
  byLesson: Map<string, Exercise[]>;
}

export async function loadCatalog(): Promise<Catalog> {
  const r = await fetch(asset("/data/content.json"));
  if (!r.ok) throw new Error(`Contenu introuvable (HTTP ${r.status})`);
  const c = (await r.json()) as Omit<Catalog, "ordered" | "lessonById" | "lessonBySlug" | "exerciseById" | "byLesson">;
  const byLesson = new Map<string, Exercise[]>();
  for (const e of c.exercices) byLesson.set(e.lecon, [...(byLesson.get(e.lecon) ?? []), e]);
  return {
    ...c,
    ordered: c.exercices,
    lessonById: new Map(c.lecons.map((l) => [l.id, l])),
    lessonBySlug: new Map(c.lecons.map((l) => [l.slug, l])),
    exerciseById: new Map(c.exercices.map((e) => [e.id.toUpperCase(), e])),
    byLesson,
  };
}
