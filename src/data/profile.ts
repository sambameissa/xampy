/** Profil issu du test de niveau : un score sur 5 par leçon, un niveau global, les leçons à travailler. */
import type { Catalog } from "./content.js";
import type { LessonStatus, Profile, Score } from "./store.js";

export const STATUS_LABEL: Record<LessonStatus, string> = { maitrise: "Maîtrisée", fragile: "Fragile", lacune: "À travailler" };

export function buildProfile(cat: Catalog, scores: Record<string, Score>): Profile {
  const lessons: Profile["lessons"] = {};
  for (const l of cat.lecons) {
    const qs = cat.test.filter((q) => q.lecon === l.id);
    if (!qs.length) continue;
    const avg = qs.reduce((s, q) => s + (scores[q.id] ?? 0), 0) / qs.length;
    const score = Math.round(avg * 50) / 10;
    lessons[l.id] = { score, status: avg >= 1 ? "maitrise" : avg >= 0.5 ? "fragile" : "lacune" };
  }
  const vals = Object.values(lessons).map((x) => x.score);
  const global = vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10 : 0;
  const level = global < 1.5 ? "débutant" : global < 3.5 ? "intermédiaire" : global < 4.5 ? "confirmé" : "avancé";
  const path = cat.lecons.filter((l) => lessons[l.id] && lessons[l.id]!.status !== "maitrise").map((l) => l.id);
  return { at: new Date().toISOString(), scores, lessons, global, level, path };
}
