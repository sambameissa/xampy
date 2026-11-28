/** Routage par l'historique du navigateur (URL propres, liens partageables, retour arrière). */
import { useEffect, useState } from "preact/hooks";

/** Préfixe de déploiement sans « / » final : "" en local, "/xampy" sur GitHub Pages. */
export const BASE = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");

/** URL complète d'un chemin de l'appli (« /exercices » -> « /xampy/exercices »). */
export function url(p: string): string {
  return BASE + (p.startsWith("/") ? p : `/${p}`);
}

/** URL d'un fichier statique (bases, contenu, visuels). */
export function asset(p: string): string {
  return url(p);
}

export interface Location {
  path: string;
  query: URLSearchParams;
}

const listeners = new Set<() => void>();

function current(): Location {
  let p = location.pathname;
  if (BASE && p.startsWith(BASE)) p = p.slice(BASE.length);
  return { path: p.replace(/\/+$/, "") || "/", query: new URLSearchParams(location.search) };
}

export function navigate(to: string, opts: { replace?: boolean } = {}): void {
  if (to === location.pathname + location.search) return;
  if (opts.replace) history.replaceState(null, "", to);
  else history.pushState(null, "", to);
  for (const fn of listeners) fn();
}

window.addEventListener("popstate", () => {
  for (const fn of listeners) fn();
});

export function useLocation(): Location {
  const [loc, setLoc] = useState(current);
  useEffect(() => {
    const fn = () => setLoc(current());
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);
  return loc;
}

/** Intercepte les clics sur les liens internes (y compris ceux du contenu Markdown). */
export function interceptLinks(root: HTMLElement): void {
  root.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest("a");
    if (!a || a.target || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (BASE && url.pathname !== BASE && !url.pathname.startsWith(BASE + "/")) return; // autre appli du site
    e.preventDefault();
    navigate(url.pathname + url.search);
  });
}

/** Chemins logiques (sans préfixe) : pour comparer avec `useLocation().path`. */
export const paths = {
  home: "/",
  path: "/parcours",
  exercises: "/exercices",
  assessment: "/test-de-niveau",
  manual: "/manuel",
  sandbox: "/bac-a-sable",
  settings: "/profil",
};

/** URL des écrans (avec préfixe) : pour les liens et navigate(). */
export const routes = {
  home: url(paths.home),
  path: url(paths.path),
  lesson: (slug: string) => url(`/lecons/${slug}`),
  exercises: url(paths.exercises),
  exercise: (id: string) => url(`/exercices/${id.toLowerCase()}`),
  assessment: url(paths.assessment),
  manual: url(paths.manual),
  manualEntry: (id: string) => url(`/manuel/${id}`),
  sandbox: url(paths.sandbox),
  settings: url(paths.settings),
};
