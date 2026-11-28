/** Exemple de code exécutable dans une leçon. */
import { useState } from "preact/hooks";
import { FileCode2, Play } from "lucide-preact";

import { routes } from "../app/router.js";
import { runPython } from "../py/client.js";
import type { RunResult } from "../py/protocol.js";
import { CodeView } from "./editor.js";
import { Button, Spinner } from "./kit.js";
import { RunOutput } from "./output.js";

export function RunnableCode({ code }: { code: string }) {
  const [out, setOut] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      setOut(await runPython(code));
    } catch (e) {
      setOut({ ok: false, stdout: "", display: null, error: { type: "Erreur", raw: "", message: e instanceof Error ? e.message : String(e), hint: "Vérifie ta connexion internet : Python est téléchargé à la première utilisation.", line: null } });
    } finally {
      setBusy(false);
    }
  };
  return (
    <div class="lesson-code">
      <CodeView code={code} />
      <div class="lesson-code-bar">
        <Button size="sm" variant="secondary" icon={busy ? <Spinner /> : <Play size={14} />} onClick={() => void run()} disabled={busy}>
          Exécuter
        </Button>
        <a class="text-link small" href={`${routes.sandbox}?code=${encodeURIComponent(code)}`}>
          <FileCode2 size={14} /> Modifier dans le bac à sable
        </a>
      </div>
      {out && (
        <div class="lesson-code-out">
          <RunOutput stdout={out.stdout} display={out.display} error={out.error} compact />
        </div>
      )}
    </div>
  );
}
