import "./styles/fonts.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/app.css";
import "./styles/xampy.css";

import { render } from "preact";

import { App } from "./app/App.js";
import { CatalogCtx } from "./app/context.js";
import { registerServiceWorker } from "./app/offline.js";
import { BASE, interceptLinks } from "./app/router.js";
import { loadCatalog } from "./data/content.js";
import { applyTheme, getSession } from "./data/store.js";

// GitHub Pages : un lien direct (/xampy/exercices/pd01) passe par 404.html, qui
// renvoie vers /xampy/?__route=/exercices/pd01 ; on restaure ici l'adresse d'origine.
const redirected = new URLSearchParams(location.search).get("__route");
if (redirected) history.replaceState(null, "", BASE + redirected);

applyTheme(getSession().data.settings.theme);
if (import.meta.env.PROD) registerServiceWorker();

const root = document.getElementById("app") as HTMLElement;
interceptLinks(root);

loadCatalog()
  .then((catalog) => {
    render(
      <CatalogCtx.Provider value={catalog}>
        <App />
      </CatalogCtx.Provider>,
      root,
    );
  })
  .catch((e: unknown) => {
    root.innerHTML = "";
    const box = document.createElement("div");
    box.className = "fatal";
    const h = document.createElement("h1");
    h.textContent = "XamPy n'a pas pu démarrer";
    const p = document.createElement("p");
    p.textContent = e instanceof Error ? e.message : String(e);
    box.append(h, p);
    root.append(box);
  });
