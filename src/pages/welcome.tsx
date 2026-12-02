import { useState } from "preact/hooks";

import { asset } from "../app/router.js";
import { useCatalog } from "../app/context.js";
import { start } from "../data/store.js";
import { Button } from "../ui/kit.js";
import { Credit } from "../ui/credit.js";
import { trackEvent } from "../app/analytics.js";

export function WelcomePage() {
  const cat = useCatalog();
  const [name, setName] = useState("");
  return (
    <div class="onboard">
      <section class="onboard-brand">
        <div class="onboard-logo">
          <img src={asset("/icon.svg")} alt="" width={34} height={34} />
          <span>XamPy</span>
        </div>
        <div class="onboard-pitch">
          <pre class="welcome-code" aria-hidden="true">
            {`ventes = pd.read_csv("data/paiements.csv")
ventes.groupby("moyen")["montant"].sum()`}
          </pre>
          <h1>Python et pandas pour la donnée.</h1>
          <p>
            {cat.lecons.length} leçons et {cat.exercices.length} exercices corrigés, sur les données d'une vraie boutique : lire, filtrer, agréger, joindre et nettoyer.
            Le code s'exécute dans ton navigateur, rien à installer.
          </p>
        </div>
        <p class="onboard-local">Ta progression reste dans ce navigateur. Python (Pyodide) est téléchargé une fois, au premier exercice.</p>
        <Credit app="XamPy" tone="dark" />
      </section>
      <section class="onboard-panel">
        <div class="onboard-inner">
          <h2>Bienvenue</h2>
          <p class="muted">Gratuit, sans inscription. Indique un prénom ou un pseudo pour commencer.</p>
          <form
            class="learner-new"
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim()) {
                trackEvent("xampy/profil-cree", "XamPy : profil créé");
                start(name.trim());
              }
            }}
          >
            <label for="new-name">Ton prénom ou un pseudo</label>
            <div class="field-row">
              <input id="new-name" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} placeholder="Ton prénom" maxLength={60} autoComplete="off" />
              <Button variant="primary" type="submit" disabled={!name.trim()}>
                Commencer
              </Button>
            </div>
          </form>
          <p class="faint onboard-foot">
            Tu connais déjà le SQL ? Les données sont les mêmes que dans <a href="/xamsql/">XamSQL</a> : tu pourras comparer les deux façons de faire.
          </p>
        </div>
      </section>
    </div>
  );
}
