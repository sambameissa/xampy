/** Bac à sable : Python libre sur les fichiers de la Boutique. */
import { useEffect, useRef, useState } from "preact/hooks";
import { FileText, Play, RotateCcw } from "lucide-preact";

import { useCatalog } from "../app/context.js";
import { navigate, routes } from "../app/router.js";
import { SANDBOX_START, update, useSession } from "../data/store.js";
import { runPython, startPython, usePython } from "../py/client.js";
import type { RunResult } from "../py/protocol.js";
import { CodeEditor, type EditorHandle } from "../ui/editor.js";
import { Button, confirmDialog, Empty, IconButton, Kbd, Spinner } from "../ui/kit.js";
import { RunOutput } from "../ui/output.js";
import { Split } from "../ui/split.js";

const FILE_INFO: Record<string, string> = {
  "categories.csv": "Catégories de produits",
  "produits.csv": "Catalogue : prix, stock, catégorie",
  "clients.csv": "Clients et ville",
  "commandes.csv": "Commandes : date, statut",
  "lignes_commande.csv": "Détail des commandes",
  "paiements.csv": "Paiements : montant, moyen",
  "clients_bruts.csv": "Export client brut, à nettoyer",
  "stocks_fr.csv": "Format français : « ; » et virgule décimale",
  "commandes_api.json": "Réponse d'API imbriquée",
};

function readCode(f: string): string {
  const v = f.replace(/\.(csv|json)$/, "");
  if (f === "stocks_fr.csv") return `${v} = pd.read_csv("data/${f}", sep=";", decimal=",")\n${v}.head()\n`;
  if (f.endsWith(".json")) return `import json\n\nwith open("data/${f}", encoding="utf-8") as fichier:\n    ${v} = json.load(fichier)\n${v}[:2] if isinstance(${v}, list) else list(${v})\n`;
  return `${v} = pd.read_csv("data/${f}")\n${v}.head()\n`;
}

export function SandboxPage({ query }: { query: URLSearchParams }) {
  const cat = useCatalog();
  const { data } = useSession();
  const py = usePython();
  const editor = useRef<EditorHandle>(null);
  const incoming = query.get("code");
  const [out, setOut] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);
  const timer = useRef<number>();

  const save = (code: string) => update((d) => ({ ...d, sandbox: code }));

  useEffect(() => {
    void startPython(cat.fichiers).catch(() => undefined);
    if (incoming !== null) {
      save(incoming);
      navigate(routes.sandbox, { replace: true });
    }
    return () => window.clearTimeout(timer.current);
  }, []);

  const onChange = (v: string) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => save(v), 600);
  };

  const run = async () => {
    if (busy) return;
    setBusy(true);
    try {
      setOut(await runPython(editor.current?.getValue() ?? ""));
    } catch (e) {
      setOut({ ok: false, stdout: "", display: null, error: { type: "Erreur", raw: "", message: e instanceof Error ? e.message : String(e), hint: "Vérifie ta connexion : Python est téléchargé à la première utilisation.", line: null } });
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!(await confirmDialog({ title: "Effacer le bac à sable ?", body: <p>Ton code sera remplacé par l'exemple de départ.</p>, confirm: "Effacer" }))) return;
    editor.current?.setValue(SANDBOX_START);
    save(SANDBOX_START);
    setOut(null);
  };

  const insert = (f: string) => {
    editor.current?.setValue(readCode(f));
    editor.current?.focus();
  };

  return (
    <div class="ws">
      <header class="ws-bar">
        <h1 class="ws-bar-title">Bac à sable</h1>
        <span class="faint small">Python libre. Chaque exécution repart d'un espace vierge, avec des fichiers intacts.</span>
        <span class="ws-bar-gap" />
      </header>
      <div class="ws-body">
        <Split id="sb-h" dir="row" initial={280} min={220}>
          <section class="ws-brief" aria-label="Fichiers de données">
            <div class="ws-brief-body">
              <h2 class="panel-title">Fichiers dans data/</h2>
              <p class="faint small">Clique pour insérer le code qui les lit.</p>
              <ul class="file-list">
                {cat.fichiers.map((f) => (
                  <li key={f}>
                    <button type="button" class="file-item" onClick={() => insert(f)}>
                      <FileText size={15} />
                      <span>
                        <code>{f}</code>
                        {FILE_INFO[f] && <span class="faint small">{FILE_INFO[f]}</span>}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <Split id="sb-v" dir="col" initial={300} min={140}>
            <section class="ws-editor" aria-label="Éditeur">
              <div class="ws-toolbar">
                <Button variant="primary" icon={busy ? <Spinner /> : <Play size={15} />} onClick={() => void run()} disabled={busy} title="Exécuter (Ctrl+Entrée)">
                  Exécuter
                </Button>
                <span class="ws-toolbar-gap" />
                <IconButton label="Effacer le bac à sable" onClick={() => void reset()}>
                  <RotateCcw size={16} />
                </IconButton>
              </div>
              <div class="ws-editor-host">
                <CodeEditor ref={editor} value={incoming ?? data.sandbox} onChange={onChange} onRun={() => void run()} fontSize={data.settings.editorFontSize} label="Code du bac à sable" />
              </div>
            </section>
            <section class="ws-output" aria-label="Sortie">
              <div class="ws-out-head">
                <span class="ws-out-title">Sortie</span>
                {py.status !== "ready" && py.status !== "error" && (
                  <span class="faint small py-status">
                    <Spinner /> {py.step || "Python se prépare…"}
                  </span>
                )}
              </div>
              <div class="ws-out-body">
                {busy ? (
                  <div class="out-wait">
                    <Spinner /> <span class="muted">{py.status === "ready" ? "Exécution…" : py.step || "Démarrage de Python…"}</span>
                  </div>
                ) : out ? (
                  <RunOutput stdout={out.stdout} display={out.display} error={out.error} />
                ) : (
                  <Empty title="Prêt">
                    <Kbd>Ctrl</Kbd> <Kbd>Entrée</Kbd> exécute le code. La dernière expression est affichée, comme dans un notebook.
                  </Empty>
                )}
              </div>
            </section>
          </Split>
        </Split>
      </div>
    </div>
  );
}
