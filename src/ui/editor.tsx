/**
 * Éditeur Python (CodeMirror 6) : coloration, indentation à 4 espaces, autocomplétion
 * (mots-clés, noms du code, méthodes pandas courantes), Ctrl+Entrée / Ctrl+Maj+Entrée.
 */
import { autocompletion, closeBrackets, closeBracketsKeymap, completeFromList, completionKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python, pythonLanguage } from "@codemirror/lang-python";
import { bracketMatching, HighlightStyle, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import { drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers, placeholder as cmPlaceholder } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { useEffect, useImperativeHandle, useRef } from "preact/hooks";
import { forwardRef } from "preact/compat";


const highlight = HighlightStyle.define([
  { tag: t.keyword, color: "var(--syn-keyword)", fontWeight: "600" },
  { tag: [t.string, t.special(t.string)], color: "var(--syn-string)" },
  { tag: [t.number, t.bool, t.null], color: "var(--syn-number)" },
  { tag: t.comment, color: "var(--syn-comment)", fontStyle: "italic" },
  { tag: [t.operator, t.punctuation, t.separator], color: "var(--syn-punct)" },
  { tag: [t.typeName, t.standard(t.name)], color: "var(--syn-type)" },
  { tag: [t.function(t.variableName), t.special(t.variableName)], color: "var(--syn-fn)" },
]);

const theme = EditorView.theme({
  "&": { height: "100%", backgroundColor: "var(--code-bg)", color: "var(--text)" },
  ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.6" },
  ".cm-content": { padding: "10px 0", caretColor: "var(--text)" },
  ".cm-gutters": { backgroundColor: "var(--code-bg)", color: "var(--text-3)", border: "none", paddingLeft: "4px" },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--focus) 6%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--text-2)" },
  "&.cm-focused": { outline: "none" },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection": { backgroundColor: "color-mix(in srgb, var(--focus) 25%, transparent) !important" },
  ".cm-cursor": { borderLeftColor: "var(--text)" },
  ".cm-placeholder": { color: "var(--text-3)" },
  ".cm-tooltip": { backgroundColor: "var(--surface)", border: "1px solid var(--line)", borderRadius: "6px", boxShadow: "var(--shadow-pop)", overflow: "hidden" },
  ".cm-tooltip-autocomplete > ul > li": { fontFamily: "var(--font-mono)", padding: "2px 8px" },
  ".cm-tooltip-autocomplete > ul > li[aria-selected]": { backgroundColor: "var(--accent)", color: "var(--accent-text)" },
  ".cm-completionDetail": { color: "var(--text-3)", fontStyle: "normal", marginLeft: "8px" },
  ".cm-matchingBracket": { backgroundColor: "color-mix(in srgb, var(--mastery) 30%, transparent)", outline: "none" },
});

export interface EditorHandle {
  getValue(): string;
  setValue(v: string): void;
  focus(): void;
}

interface Props {
  value: string;
  onChange?: (v: string) => void;
  onRun?: () => void;
  onCheck?: () => void;
  /** Noms à proposer en plus (colonnes des fichiers de données…). */
  words?: string[];
  placeholder?: string;
  fontSize?: number;
  readOnly?: boolean;
  label?: string;
  minHeight?: number;
}

/** Méthodes et fonctions pandas / Python les plus utilisées, proposées à la saisie. */
const PANDAS = [
  "read_csv", "read_json", "read_excel", "read_parquet", "to_csv", "to_parquet", "head", "tail", "info", "describe", "shape", "columns", "dtypes",
  "loc", "iloc", "query", "isin", "between", "isna", "notna", "fillna", "dropna", "drop_duplicates", "duplicated", "drop", "rename", "astype",
  "sort_values", "sort_index", "reset_index", "set_index", "groupby", "agg", "sum", "mean", "median", "count", "nunique", "value_counts", "size",
  "min", "max", "round", "merge", "concat", "pivot_table", "melt", "apply", "map", "assign", "where", "cumsum", "shift", "rank", "str", "dt",
  "to_datetime", "to_numeric", "unique", "nlargest", "nsmallest", "len", "print", "range", "enumerate", "zip", "sorted", "dict", "list", "set", "tuple",
].map((label) => ({ label, type: "function" }));

function completions(words: string[] | undefined) {
  return pythonLanguage.data.of({ autocomplete: completeFromList([...PANDAS, ...(words ?? []).map((label) => ({ label, type: "variable" }))]) });
}

export const CodeEditor = forwardRef<EditorHandle, Props>(function CodeEditor(props, ref) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const lang = useRef(new Compartment());
  const size = useRef(new Compartment());
  const cb = useRef(props);
  cb.current = props;

  useEffect(() => {
    if (!host.current) return;
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: props.value,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          highlightActiveLine(),
          autocompletion({ icons: false }),
          syntaxHighlighting(highlight),
          python(),
          indentUnit.of("    "),
          lang.current.of(completions(props.words)),
          size.current.of(EditorView.theme({ ".cm-scroller": { fontSize: `${props.fontSize ?? 14}px` } })),
          theme,
          EditorState.readOnly.of(!!props.readOnly),
          cmPlaceholder(props.placeholder ?? ""),
          EditorView.contentAttributes.of({ "aria-label": props.label ?? "Éditeur Python" }),
          Prec.highest(
            keymap.of([
              { key: "Mod-Enter", run: () => (cb.current.onRun?.(), true) },
              { key: "Shift-Mod-Enter", run: () => ((cb.current.onCheck ?? cb.current.onRun)?.(), true) },
            ]),
          ),
          keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, ...completionKeymap, indentWithTab]),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) cb.current.onChange?.(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    return () => v.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    view.current?.dispatch({ effects: lang.current.reconfigure(completions(props.words)) });
  }, [props.words]);

  useEffect(() => {
    view.current?.dispatch({ effects: size.current.reconfigure(EditorView.theme({ ".cm-scroller": { fontSize: `${props.fontSize ?? 14}px` } })) });
  }, [props.fontSize]);

  useImperativeHandle(ref, () => ({
    getValue: () => view.current?.state.doc.toString() ?? "",
    setValue: (val: string) => {
      const v = view.current;
      if (!v) return;
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: val }, selection: { anchor: val.length } });
    },
    focus: () => view.current?.focus(),
  }));

  return <div class="editor" ref={host} style={props.minHeight ? { minHeight: `${props.minHeight}px` } : undefined} />;
});

/** Coloration statique (lecture seule, sans gouttière) pour les blocs de code des leçons. */
export function CodeView({ code }: { code: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({ doc: code, extensions: [python(), syntaxHighlighting(highlight), theme, EditorView.editable.of(false)] }),
    });
    return () => v.destroy();
  }, [code]);
  return <div class="sql-view code-view" ref={host} />;
}
