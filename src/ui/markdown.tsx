/**
 * Rendu Markdown minimal et sûr (aucun HTML brut) pour les énoncés et leçons :
 * paragraphes, titres, listes, tableaux, blocs de code, `code`, **gras**, *italique*, liens.
 */
import type { ComponentChildren, VNode } from "preact";

type CodeRenderer = (code: string, lang: string, key: number) => VNode;

export function inline(text: string): ComponentChildren[] {
  const out: ComponentChildren[] = [];
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)|(\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("`")) out.push(<code key={k++}>{tok.slice(1, -1)}</code>);
    else if (tok.startsWith("**")) out.push(<strong key={k++}>{inline(tok.slice(2, -2))}</strong>);
    else if (tok.startsWith("[")) {
      const lm = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(tok);
      out.push(lm ? <a key={k++} href={lm[2]}>{lm[1]}</a> : tok);
    } else out.push(<em key={k++}>{inline(tok.slice(1, -1))}</em>);
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function splitRow(line: string): string[] {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
}

export function Markdown({ text, renderCode, class: cls }: { text: string; renderCode?: CodeRenderer; class?: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: VNode[] = [];
  let i = 0;
  let key = 0;
  while (i < lines.length) {
    const line = lines[i] as string;
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = /^```([\w ]*)/.exec(line.trim());
    if (fence) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] as string).trim().startsWith("```")) buf.push(lines[i++] as string);
      i++;
      const code = buf.join("\n");
      blocks.push(renderCode ? renderCode(code, (fence[1] ?? "").trim(), key++) : <pre key={key++} class="code"><code>{code}</code></pre>);
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      const level = Math.min(4, (h[1] as string).length + 1);
      const Tag = `h${level}` as "h2";
      blocks.push(<Tag key={key++}>{inline(h[2] as string)}</Tag>);
      i++;
      continue;
    }
    if (line.trim().startsWith("|") && (lines[i + 1] ?? "").trim().match(/^\|?\s*:?-+/)) {
      const head = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] as string).trim().startsWith("|")) rows.push(splitRow(lines[i++] as string));
      blocks.push(
        <div key={key++} class="grid-wrap md-table">
          <table class="grid grid-compact">
            <thead>
              <tr>{head.map((c, j) => <th key={j}>{inline(c)}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri}>{r.map((c, j) => <td key={j} class={/^-?\d+([.,]\d+)?$/.test(c) ? "c-num" : c === "NULL" ? "c-null" : ""}>{inline(c)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i] as string)) {
        items.push((lines[i] as string).replace(/^\s*([-*]|\d+\.)\s+/, ""));
        i++;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i] as string) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i] as string)) items[items.length - 1] += " " + (lines[i++] as string).trim();
      }
      const L = ordered ? "ol" : "ul";
      blocks.push(<L key={key++}>{items.map((it, j) => <li key={j}>{inline(it)}</li>)}</L>);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && (lines[i] as string).trim() && !/^```|^#{1,4}\s|^\s*\|/.test((lines[i] as string).trim()) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i] as string)) para.push((lines[i++] as string).trim());
    blocks.push(<p key={key++}>{inline(para.join(" "))}</p>);
  }
  return <div class={`md ${cls ?? ""}`}>{blocks}</div>;
}
