/**
 * Progression de l'apprenant, gardée dans le navigateur (écriture immédiate).
 * Export / import JSON comme sauvegarde.
 */
import { trackEvent } from "../app/analytics.js";
import { useEffect, useState } from "preact/hooks";

import { nextReview, type Review } from "./review.js";

export type ExoStatus = "todo" | "partial" | "ok";
export type Score = 0 | 0.5 | 1;
export type Theme = "system" | "light" | "dark";

export interface ExoProgress {
  status: ExoStatus;
  best: Score;
  attempts: number;
  lastSql: string;
  updatedAt: string;
  solvedAt?: string;
  revealed?: boolean;
  review?: Review;
}

/** Test de niveau en cours : question affichée et code de chaque réponse. */
export interface AssessmentAnswers {
  index: number;
  code: Record<string, string>;
  startedAt: string;
}

export type LessonStatus = "maitrise" | "fragile" | "lacune";

/** Résultat du dernier test de niveau. */
export interface Profile {
  at: string;
  scores: Record<string, Score>;
  /** Score sur 5 par leçon (id de leçon). */
  lessons: Record<string, { score: number; status: LessonStatus }>;
  global: number;
  level: string;
  /** Leçons à travailler, dans l'ordre du parcours. */
  path: string[];
}

export interface AppData {
  progress: { version: 1; exos: Record<string, ExoProgress>; days: string[] };
  answers: AssessmentAnswers | null;
  profile: Profile | null;
  settings: { theme: Theme; editorFontSize: number };
  activity: Record<string, number>;
  sandbox: string;
}

interface Session {
  learner: { name: string } | null;
  data: AppData;
}

const KEY = "xampy.profile.v1";
const THEME_KEY = "xampy.theme";

export const SANDBOX_START = `# Bac à sable : écris du Python, puis Ctrl+Entrée.
# pandas (pd) et numpy (np) sont déjà importés ; les fichiers sont dans data/.
ventes = pd.read_csv("data/paiements.csv")
ventes.groupby("moyen")["montant"].sum().sort_values(ascending=False)
`;

export function emptyData(): AppData {
  let theme: Theme = "system";
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === "light" || t === "dark") theme = t;
  } catch {
    /* ignore */
  }
  return { progress: { version: 1, exos: {}, days: [] }, answers: null, profile: null, settings: { theme, editorFontSize: 14 }, activity: {}, sandbox: SANDBOX_START };
}

export function normalizeData(raw: unknown): AppData {
  const b = emptyData();
  if (!raw || typeof raw !== "object") return b;
  const r = raw as Partial<AppData>;
  return {
    progress: { version: 1, exos: r.progress?.exos ?? {}, days: r.progress?.days ?? [] },
    answers: r.answers ?? null,
    profile: r.profile ?? null,
    settings: { ...b.settings, ...(r.settings ?? {}) },
    activity: r.activity ?? {},
    sandbox: typeof r.sandbox === "string" ? r.sandbox : b.sandbox,
  };
}

let session: Session = load();
const listeners = new Set<() => void>();

function load(): Session {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as { name?: string; data?: unknown } | null;
    if (raw?.name) return { learner: { name: raw.name }, data: normalizeData(raw.data) };
  } catch {
    /* illisible */
  }
  return { learner: null, data: emptyData() };
}

function persist(): void {
  if (!session.learner) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ name: session.learner.name, data: session.data }));
  } catch {
    /* quota / navigation privée */
  }
}

const emit = () => listeners.forEach((fn) => fn());

export function getSession(): Session {
  return session;
}

export function useSession(): Session {
  const [, force] = useState(0);
  useEffect(() => {
    const fn = () => force((n) => n + 1);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);
  return session;
}

export function update(fn: (d: AppData) => AppData): void {
  session = { ...session, data: fn(session.data) };
  persist();
  emit();
}

export function start(name: string): void {
  session = { learner: { name }, data: session.data };
  persist();
  emit();
}

export function rename(name: string): void {
  if (!session.learner) return;
  session = { ...session, learner: { name } };
  persist();
  emit();
}

export function replaceData(d: AppData): void {
  session = { ...session, data: d };
  persist();
  emit();
}

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function recordAttempt(exoId: string, score: Score, code: string): ExoProgress {
  let result!: ExoProgress;
  update((d) => {
    const prev = d.progress.exos[exoId] ?? { status: "todo", best: 0, attempts: 0, lastSql: "", updatedAt: "" };
    const best = Math.max(prev.best, score) as Score;
    const now = new Date().toISOString();
    const review = nextReview(d.progress.exos[exoId], score, today());
    if (score === 1 && !prev.solvedAt) trackEvent("xampy/exercice-reussi", "XamPy : exercice réussi");
    result = {
      ...prev,
      status: best === 1 ? "ok" : best === 0.5 ? "partial" : "todo",
      best,
      attempts: prev.attempts + 1,
      lastSql: code,
      updatedAt: now,
      solvedAt: prev.solvedAt ?? (score === 1 ? now : undefined),
      ...(review ? { review } : {}),
    };
    const day = today();
    return {
      ...d,
      progress: { ...d.progress, exos: { ...d.progress.exos, [exoId]: result }, days: d.progress.days.includes(day) ? d.progress.days : [...d.progress.days, day].slice(-730) },
      activity: { ...d.activity, [day]: (d.activity[day] ?? 0) + 1 },
    };
  });
  return result;
}

export function saveDraft(exoId: string, code: string): void {
  const prev = session.data.progress.exos[exoId];
  if (prev?.lastSql === code) return;
  update((d) => ({
    ...d,
    progress: {
      ...d.progress,
      exos: { ...d.progress.exos, [exoId]: prev ? { ...prev, lastSql: code } : { status: "todo", best: 0, attempts: 0, lastSql: code, updatedAt: new Date().toISOString() } },
    },
  }));
}

export function markRevealed(exoId: string): void {
  update((d) => {
    const prev = d.progress.exos[exoId] ?? { status: "todo" as const, best: 0 as Score, attempts: 0, lastSql: "", updatedAt: new Date().toISOString() };
    return { ...d, progress: { ...d.progress, exos: { ...d.progress.exos, [exoId]: { ...prev, revealed: true } } } };
  });
}

export function applyTheme(t: Theme): void {
  const resolved = t === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : t;
  document.documentElement.dataset.theme = resolved;
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {
    /* ignore */
  }
}

export function setSettings(patch: Partial<AppData["settings"]>): void {
  update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  if (patch.theme) applyTheme(patch.theme);
}

export function streak(days: string[]): number {
  const set = new Set(days);
  const d = new Date();
  const key = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  if (!set.has(key(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(key(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
