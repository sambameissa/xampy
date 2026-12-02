/**
 * Mesure d'audience anonyme et sans cookies (GoatCounter), active seulement sur le site public.
 * Le script compte la page d'arrivée ; on compte ensuite chaque navigation interne et quelques événements.
 */
const ENDPOINT = "https://sambameissa.goatcounter.com/count";
const HOST = "sambameissa.github.io";

interface GoatCounter {
  count: (v: { path: string; title?: string; event?: boolean }) => void;
}
declare global {
  interface Window {
    goatcounter?: GoatCounter;
  }
}

const enabled = () => typeof location !== "undefined" && location.hostname === HOST;
let loaded = false;
let lastPath = "";

export function startAnalytics(): void {
  if (!enabled() || loaded) return;
  loaded = true;
  lastPath = location.pathname;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  s.dataset.goatcounter = ENDPOINT;
  document.head.appendChild(s);
}

/** Navigation interne : à appeler à chaque changement de route (la première page est comptée par le script). */
export function trackPage(path: string): void {
  if (!enabled() || path === lastPath) return;
  lastPath = path;
  window.goatcounter?.count({ path, title: document.title });
}

/** Événement nommé, par exemple « xamsql/profil-cree ». */
export function trackEvent(name: string, title?: string): void {
  if (!enabled()) return;
  window.goatcounter?.count({ path: name, title: title ?? name, event: true });
}
