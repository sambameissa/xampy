/** Manuel de référence Python et pandas (content/manuel, compilé en public/data/manuel.json). */
import { useEffect, useState } from "preact/hooks";

import { asset } from "../app/router.js";

export interface ManualEntry {
  id: string;
  titre: string;
  categorie: string;
  resume: string;
  ordre: number;
  lecon?: string;
  voir: string[];
  motscles: string[];
  corps: string;
}

export interface Manual {
  categories: { id: string; label: string }[];
  entries: ManualEntry[];
  byId: Map<string, ManualEntry>;
}

let pending: Promise<Manual> | null = null;
let loaded: Manual | null = null;

export function loadManual(): Promise<Manual> {
  pending ??= fetch(asset("/data/manuel.json"))
    .then((r) => {
      if (!r.ok) throw new Error(`Manuel introuvable (HTTP ${r.status})`);
      return r.json() as Promise<Omit<Manual, "byId">>;
    })
    .then((m) => (loaded = { ...m, byId: new Map(m.entries.map((e) => [e.id, e])) }))
    .catch((e: unknown) => {
      pending = null;
      throw e;
    });
  return pending;
}

/** Le manuel, chargé à la première utilisation (null tant qu'il charge). */
export function useManual(): { manual: Manual | null; error: string | null } {
  const [manual, setManual] = useState<Manual | null>(loaded);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (loaded) return;
    loadManual().then(setManual, (e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);
  return { manual, error };
}

export const foldText = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Recherche simple : tous les mots doivent apparaître (titre, résumé, mots-clés, puis corps). */
export function searchManual(m: Manual, q: string): ManualEntry[] {
  const words = foldText(q).split(/\s+/).filter(Boolean);
  if (!words.length) return m.entries;
  const scored = m.entries
    .map((e) => {
      const head = foldText(`${e.titre} ${e.motscles.join(" ")} ${e.id}`);
      const mid = foldText(e.resume);
      const body = foldText(e.corps);
      let score = 0;
      for (const w of words) {
        if (head.includes(w)) score += 10;
        else if (mid.includes(w)) score += 4;
        else if (body.includes(w)) score += 1;
        else return null;
      }
      return { e, score };
    })
    .filter((x): x is { e: ManualEntry; score: number } => !!x);
  return scored.sort((a, b) => b.score - a.score).map((x) => x.e);
}
