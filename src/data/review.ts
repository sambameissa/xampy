/**
 * Révision espacée : un exercice réussi revient après 1, 3, 7, 16, 35 puis 75 jours.
 * Réussi à l'échéance : l'intervalle suivant. Raté à l'échéance : retour demain.
 * Tout est calculé dans le navigateur, à partir de la progression.
 */
import type { Score } from "./store.js";

import type { Catalog, Exercise } from "./content.js";
import type { AppData, ExoProgress } from "./store.js";

export const INTERVALS = [1, 3, 7, 16, 35, 75];

export interface Review {
  /** Rang dans INTERVALS. */
  step: number;
  /** Prochaine révision, AAAA-MM-JJ. */
  due: string;
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Calendrier d'un exercice ; les exercices réussis avant cette fonctionnalité démarrent au lendemain de leur réussite. */
export function reviewOf(p: ExoProgress | undefined): Review | null {
  if (!p) return null;
  if (p.review) return p.review;
  if (p.status === "ok" && p.solvedAt) return { step: 0, due: addDays(p.solvedAt.slice(0, 10), INTERVALS[0]!) };
  return null;
}

export function nextReview(prev: ExoProgress | undefined, score: Score, day: string): Review | undefined {
  const r = reviewOf(prev);
  if (score === 1) {
    if (!r) return { step: 0, due: addDays(day, INTERVALS[0]!) };
    if (r.due <= day) {
      const step = Math.min(r.step + 1, INTERVALS.length - 1);
      return { step, due: addDays(day, INTERVALS[step]!) };
    }
    return r;
  }
  if (r && r.due <= day) return { step: 0, due: addDays(day, 1) };
  return r ?? undefined;
}

/** Exercices à réviser aujourd'hui (ou en retard), les plus anciens d'abord. */
export function dueReviews(cat: Catalog, data: AppData, day: string): Exercise[] {
  const order = new Map(cat.ordered.map((e, i) => [e.id, i]));
  return cat.ordered
    .map((e) => ({ e, r: reviewOf(data.progress.exos[e.id]) }))
    .filter((x) => x.r && x.r.due <= day)
    .sort((a, b) => a.r!.due.localeCompare(b.r!.due) || order.get(a.e.id)! - order.get(b.e.id)!)
    .map((x) => x.e);
}

/** Nombre de révisions prévues demain et dans les 7 prochains jours. */
export function upcomingReviews(cat: Catalog, data: AppData, day: string): { tomorrow: number; week: number } {
  const t = addDays(day, 1);
  const w = addDays(day, 7);
  let tomorrow = 0;
  let week = 0;
  for (const e of cat.ordered) {
    const r = reviewOf(data.progress.exos[e.id]);
    if (!r || r.due <= day) continue;
    if (r.due === t) tomorrow++;
    if (r.due <= w) week++;
  }
  return { tomorrow, week };
}
