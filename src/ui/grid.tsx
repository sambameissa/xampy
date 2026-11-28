/** Affichage d'un DataFrame / d'une Series renvoyés par Python. */
export type Cell = string | number | boolean | null;

export interface Frame {
  kind: "frame";
  columns: string[];
  dtypes: string[];
  /** Étiquettes d'index, quand l'index n'est pas 0, 1, 2… */
  index: Cell[] | null;
  indexName: string | null;
  rows: Cell[][];
  /** Nombre total de lignes (le tableau affiché peut être tronqué). */
  total: number;
  /** « Series » quand l'objet affiché est une Series. */
  type: "DataFrame" | "Series";
}

export function fmtCell(v: Cell): { text: string; kind: "null" | "num" | "text" } {
  if (v === null || v === undefined) return { text: "NaN", kind: "null" };
  if (typeof v === "number") return { text: Number.isInteger(v) ? String(v) : String(Math.round(v * 10000) / 10000), kind: "num" };
  if (typeof v === "boolean") return { text: v ? "True" : "False", kind: "num" };
  return { text: v, kind: "text" };
}

function Td({ v }: { v: Cell }) {
  const f = fmtCell(v);
  return <td class={`c-${f.kind}`}>{f.text}</td>;
}

export function FrameGrid({ frame, max = 200, compact }: { frame: Frame; max?: number; compact?: boolean }) {
  const rows = frame.rows.slice(0, max);
  const showIndex = !!frame.index;
  return (
    <div class={`grid-wrap ${compact ? "grid-compact" : ""}`}>
      <table class="grid">
        <thead>
          <tr>
            <th class="rn" scope="col">
              {showIndex ? (frame.indexName ?? "") : ""}
            </th>
            {frame.columns.map((c, i) => (
              <th key={i} scope="col">
                {c}
                <span class="dtype">{frame.dtypes[i]}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td class="rn">{showIndex ? fmtCell(frame.index![i] ?? null).text : i}</td>
              {r.map((v, j) => (
                <Td key={j} v={v} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {frame.total > rows.length && (
        <p class="grid-more faint small">
          {rows.length} lignes affichées sur {frame.total}.
        </p>
      )}
    </div>
  );
}
