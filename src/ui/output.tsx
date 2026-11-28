/** Sortie d'une exécution Python : texte imprimé, valeur affichée, erreur expliquée. */
import type { PyError, Shown } from "../py/protocol.js";
import { FrameGrid } from "./grid.js";

export function ShownView({ shown, compact }: { shown: Shown; compact?: boolean }) {
  if (shown.kind === "frame") return <FrameGrid frame={shown} compact={compact} />;
  return <pre class="py-repr">{shown.text}</pre>;
}

export function ErrorBox({ error }: { error: PyError }) {
  return (
    <div class="sql-error" role="alert">
      <p class="sql-error-title">
        {error.type === "Timeout" ? "Exécution trop longue" : "Erreur"}
        {error.line ? ` à la ligne ${error.line}` : ""}
      </p>
      <p>{error.message}</p>
      {error.hint && <p class="sql-error-hint">{error.hint}</p>}
      {error.raw && error.type !== "Timeout" && (
        <p class="sql-error-raw faint small">
          {error.type} : {error.raw}
        </p>
      )}
    </div>
  );
}

export function RunOutput({ stdout, display, error, compact, emptyText = "Le code s'est exécuté sans rien afficher." }: { stdout: string; display: Shown | null; error: PyError | null; compact?: boolean; emptyText?: string }) {
  return (
    <div class="py-out">
      {stdout && <pre class="py-stdout">{stdout}</pre>}
      {display && <ShownView shown={display} compact={compact} />}
      {error && <ErrorBox error={error} />}
      {!stdout && !display && !error && <p class="faint small">{emptyText}</p>}
    </div>
  );
}
