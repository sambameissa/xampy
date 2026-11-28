import type { Catalog, Exercise } from "./content.js";
import type { AppData } from "./store.js";

export function lessonStats(cat: Catalog, data: AppData, lessonId: string) {
  const exos = cat.byLesson.get(lessonId) ?? [];
  const done = exos.filter((e) => data.progress.exos[e.id]?.status === "ok").length;
  return { exos, done, total: exos.length };
}

export function nextExercise(cat: Catalog, data: AppData): Exercise | undefined {
  return cat.ordered.find((e) => data.progress.exos[e.id]?.status !== "ok");
}
