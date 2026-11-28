/** Profil et réglages : nom, apparence, éditeur, sauvegarde, raccourcis, crédits. */
import { useRef, useState } from "preact/hooks";
import { Download, Monitor, Moon, Sun, Upload } from "lucide-preact";

import { useCatalog } from "../app/context.js";
import { emptyData, normalizeData, rename, replaceData, setSettings, useSession, type Theme } from "../data/store.js";
import { PYODIDE_VERSION } from "../py/protocol.js";
import { Button, confirmDialog, Kbd, toast } from "../ui/kit.js";

export function SettingsPage() {
  const cat = useCatalog();
  const { learner, data } = useSession();
  const [name, setName] = useState(learner?.name ?? "");
  const file = useRef<HTMLInputElement>(null);
  const done = Object.values(data.progress.exos).filter((e) => e.status === "ok").length;
  const attempts = Object.values(data.progress.exos).reduce((s, e) => s + e.attempts, 0);

  const exportData = () => {
    const payload = { app: "xampy", format: 1, profile: learner?.name, exportedAt: new Date().toISOString(), state: data };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `xampy-progression-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const importData = async (f: File) => {
    try {
      const raw = JSON.parse(await f.text()) as { app?: string; state?: unknown };
      if (raw.app && raw.app !== "xampy") throw new Error(`fichier ${raw.app}`);
      const next = normalizeData(raw.state ?? raw);
      const n = Object.values(next.progress.exos).filter((e) => e.status === "ok").length;
      const ok = await confirmDialog({
        title: "Importer cette sauvegarde ?",
        body: <p>Elle contient {n} exercice{n > 1 ? "s" : ""} réussi{n > 1 ? "s" : ""}. Elle remplacera ta progression actuelle.</p>,
        confirm: "Remplacer ma progression",
        danger: true,
      });
      if (!ok) return;
      replaceData(next);
      toast("Sauvegarde importée.", "ok");
    } catch (e) {
      toast(`Ce fichier n'est pas une sauvegarde XamPy valide (${e instanceof Error ? e.message : String(e)}).`, "ko");
    } finally {
      if (file.current) file.current.value = "";
    }
  };

  const resetAll = async () => {
    const ok = await confirmDialog({
      title: "Remettre la progression à zéro ?",
      body: <p>Exercices, révisions et activité seront effacés. Exporte d'abord une sauvegarde si tu veux pouvoir revenir en arrière.</p>,
      confirm: "Tout effacer",
      danger: true,
    });
    if (!ok) return;
    replaceData({ ...emptyData(), settings: data.settings });
    toast("Progression remise à zéro.", "ok");
  };

  const THEMES: { id: Theme; label: string; icon: typeof Sun }[] = [
    { id: "system", label: "Système", icon: Monitor },
    { id: "light", label: "Clair", icon: Sun },
    { id: "dark", label: "Sombre", icon: Moon },
  ];

  return (
    <div class="page page-narrow page-settings">
      <header class="page-head">
        <div>
          <h1>Profil et réglages</h1>
          <p class="muted">
            {done} exercice{done > 1 ? "s" : ""} réussi{done > 1 ? "s" : ""} sur {cat.exercices.length}, {attempts} essai{attempts > 1 ? "s" : ""} au total.
          </p>
        </div>
      </header>

      <section class="settings-group">
        <h2>Profil</h2>
        <form
          class="setting"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim() && name.trim() !== learner?.name) {
              rename(name.trim());
              toast("Nom mis à jour.", "ok");
            }
          }}
        >
          <label for="name">Nom affiché</label>
          <div class="field-row">
            <input id="name" value={name} maxLength={60} onInput={(e) => setName((e.target as HTMLInputElement).value)} />
            <Button type="submit" disabled={!name.trim() || name.trim() === learner?.name}>
              Renommer
            </Button>
          </div>
        </form>
      </section>

      <section class="settings-group">
        <h2>Apparence</h2>
        <div class="setting setting-inline">
          <p id="theme-label">Thème</p>
          <div class="segmented" role="radiogroup" aria-labelledby="theme-label">
            {THEMES.map((t) => {
              const Icon = t.icon;
              return (
                <button key={t.id} type="button" role="radio" aria-checked={data.settings.theme === t.id} onClick={() => setSettings({ theme: t.id })}>
                  <Icon size={14} /> {t.label}
                </button>
              );
            })}
          </div>
        </div>
        <div class="setting setting-inline">
          <p id="font-label">Taille du texte dans l'éditeur</p>
          <div class="segmented" role="radiogroup" aria-labelledby="font-label">
            {[13, 14, 16, 18].map((s) => (
              <button key={s} type="button" role="radio" aria-checked={data.settings.editorFontSize === s} onClick={() => setSettings({ editorFontSize: s })}>
                {s} px
              </button>
            ))}
          </div>
        </div>
      </section>

      <section class="settings-group">
        <h2>Sauvegarde</h2>
        <p class="muted small">
          La progression est gardée dans ce navigateur. Exporte-la régulièrement pour la conserver ou la reprendre sur un autre appareil : vider les données du navigateur l'efface.
        </p>
        <div class="setting-actions">
          <Button icon={<Download size={15} />} onClick={exportData}>
            Exporter ma progression
          </Button>
          <Button icon={<Upload size={15} />} onClick={() => file.current?.click()}>
            Importer une sauvegarde
          </Button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) void importData(f); }} />
        </div>
        <div class="setting setting-inline setting-danger">
          <div>
            <p>Remettre à zéro</p>
            <p class="faint small">Efface les exercices, les révisions et l'activité.</p>
          </div>
          <Button variant="danger" onClick={() => void resetAll()}>
            Tout effacer
          </Button>
        </div>
      </section>

      <section class="settings-group">
        <h2>Raccourcis clavier</h2>
        <dl class="shortcuts">
          <dt><Kbd>Ctrl</Kbd> <Kbd>Entrée</Kbd></dt>
          <dd>Exécuter le code</dd>
          <dt><Kbd>Ctrl</Kbd> <Kbd>Maj</Kbd> <Kbd>Entrée</Kbd></dt>
          <dd>Vérifier (correction)</dd>
          <dt><Kbd>Alt</Kbd> <Kbd>←</Kbd> / <Kbd>→</Kbd></dt>
          <dd>Exercice précédent ou suivant</dd>
          <dt><Kbd>Tab</Kbd></dt>
          <dd>Indenter (4 espaces)</dd>
          <dt><Kbd>Ctrl</Kbd> <Kbd>Espace</Kbd></dt>
          <dd>Proposer les méthodes pandas et les colonnes</dd>
        </dl>
      </section>

      <section class="settings-group">
        <h2>À propos</h2>
        <p class="muted small">
          Python s'exécute dans ton navigateur grâce à <a class="text-link" href="https://pyodide.org" target="_blank" rel="noopener">Pyodide</a> {PYODIDE_VERSION} (CPython compilé en WebAssembly), avec pandas et NumPy. Rien n'est envoyé à un serveur. Les données de la Boutique sont fictives.
        </p>
      </section>
    </div>
  );
}
