/** Version hors ligne (web uniquement) : service worker et état de la connexion. */
import { useEffect, useState } from "preact/hooks";

import { toast } from "../ui/kit.js";
import { asset, BASE } from "./router.js";

export function registerServiceWorker(): void {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    // Première installation : rien à signaler. Remplacement : une nouvelle version est prête.
    if (hadController) toast("XamPy a été mis à jour. Recharge la page pour utiliser la nouvelle version.", "info");
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(asset("/sw.js"), { scope: `${BASE}/` }).catch(() => {
      /* pas de mode hors ligne (navigation privée, navigateur ancien) : l'appli marche quand même */
    });
  });
}

export function useOnline(): boolean {
  const [online, setOnline] = useState(typeof navigator === "undefined" ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}
