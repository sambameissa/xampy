import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Copy, Eye, Lightbulb, Lock, Play, RotateCcw } from "lucide-preact";

import { useCatalog } from "../app/context.js";
import { navigate, routes } from "../app/router.js";
import type { Exercise } from "../data/content.js";
import { dueReviews } from "../data/review.js";
import { getSession, markRevealed, recordAttempt, saveDraft, today, useSession } from "../data/store.js";
import { checkPython, runPython, startPython, usePython } from "../py/client.js";
import type { CheckResult, RunResult, Shown } from "../py/protocol.js";
import { CodeEditor, CodeView, type EditorHandle } from "../ui/editor.js";
import { Button, confirmDialog, Difficulty, Empty, IconButton, Kbd, LinkButton, Spinner, StatusIcon, Tabs } from "../ui/kit.js";
import { inline, Markdown } from "../ui/markdown.js";
import { ErrorBox, RunOutput, ShownView } from "../ui/output.js";
import { Split } from "../ui/split.js";

const REVEAL_AFTER = 3;
type OutTab = "output" | "result" | "expected";

/** Colonnes des fichiers de la Boutique, proposées à la complétion. */
const WORDS = [
  "resultat", "categorie_id", "nom", "produit_id", "prix", "stock", "client_id", "prenom", "email", "ville", "date_inscription", "commande_id",
  "date_commande", "statut", "quantite", "prix_unitaire", "paiement_id", "montant", "moyen", "date_paiement", "data/",
];

export function WorkspacePage({ id, revision = false }: { id: string; revision?: boolean }) {
  const cat = useCatalog();
  const exo = cat.exerciseById.get(id.toUpperCase());
  if (!exo)
    return (
      <div class="page">
        <Empty title="Exercice introuvable" action={<LinkButton href={routes.path}>Voir le parcours</LinkButton>}>
          Aucun exercice ne porte l'identifiant {id.toUpperCase()}.
        </Empty>
      </div>
    );
  return <Workspace key={exo.id} exo={exo} revision={revision} />;
}

function Workspace({ exo, revision }: { exo: Exercise; revision: boolean }) {
  const cat = useCatalog();
  const { data } = useSession();
  const py = usePython();
  const editor = useRef<EditorHandle>(null);
  const progress = data.progress.exos[exo.id];
  const initial = useMemo(() => (revision ? exo.depart : getSession().data.progress.exos[exo.id]?.lastSql || exo.depart), [exo.id]);
  const [briefTab, setBriefTab] = useState("statement");
  const [outTab, setOutTab] = useState<OutTab>("output");
  const [hints, setHints] = useState(0);
  const [busy, setBusy] = useState<"run" | "check" | null>(null);
  const [run, setRun] = useState<RunResult | null>(null);
  const [verdict, setVerdict] = useState<CheckResult | null>(null);
  const [expected, setExpected] = useState<Shown | null>(null);
  const draftTimer = useRef<number>();
  const lesson = cat.lessonById.get(exo.lecon);
  const siblings = cat.byLesson.get(exo.lecon) ?? [];
  const pos = siblings.indexOf(exo);
  const gi = cat.ordered.indexOf(exo);
  const prev = cat.ordered[gi - 1];
  const next = cat.ordered[gi + 1];
  const nextDue = revision ? dueReviews(cat, data, today()).find((e) => e.id !== exo.id) : undefined;
  const unlocked = progress?.status === "ok" || (progress?.attempts ?? 0) >= REVEAL_AFTER || !!progress?.revealed;

  useEffect(() => {
    void startPython(cat.fichiers).catch(() => undefined);
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      if (e.key === "ArrowLeft" && prev) navigate(routes.exercise(prev.id));
      if (e.key === "ArrowRight" && next) navigate(routes.exercise(next.id));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exo.id]);
  useEffect(() => () => window.clearTimeout(draftTimer.current), []);

  const code = () => editor.current?.getValue() ?? "";
  const onChange = (v: string) => {
    window.clearTimeout(draftTimer.current);
    draftTimer.current = window.setTimeout(() => saveDraft(exo.id, v), 600);
  };

  const fail = (e: unknown): RunResult => ({
    ok: false,
    stdout: "",
    display: null,
    error: { type: "Erreur", raw: "", message: e instanceof Error ? e.message : String(e), hint: "Python est téléchargé à la première utilisation : vérifie ta connexion puis réessaie.", line: null },
  });

  const doRun = async () => {
    if (busy) return;
    setBusy("run");
    setOutTab("output");
    try {
      setRun(await runPython(code()));
    } catch (e) {
      setRun(fail(e));
    } finally {
      setBusy(null);
    }
  };

  const doCheck = async () => {
    if (busy) return;
    const c = code();
    setBusy("check");
    try {
      const r = await checkPython(c, exo.solution, exo.ordonne);
      setVerdict(r);
      setRun({ ok: !r.error, stdout: r.stdout, display: r.display, error: r.error });
      if (r.expected) setExpected(r.expected);
      if (!r.error || r.error.type !== "Timeout") recordAttempt(exo.id, r.score, c);
      setOutTab(r.error ? "output" : r.status === "ok" ? "result" : "result");
    } catch (e) {
      setRun(fail(e));
      setOutTab("output");
    } finally {
      setBusy(null);
    }
  };

  const showExpected = async () => {
    setOutTab("expected");
    if (expected) return;
    try {
      const r = await runPython(`${exo.solution}\nresultat`);
      if (r.display) setExpected(r.display);
    } catch {
      /* affiché à la prochaine vérification */
    }
  };

  const reset = async () => {
    const ok = await confirmDialog({ title: "Revenir au code de départ ?", body: <p>Ton code actuel sera remplacé par celui de l'énoncé.</p>, confirm: "Revenir au départ" });
    if (ok) {
      editor.current?.setValue(exo.depart);
      saveDraft(exo.id, exo.depart);
    }
  };

  const reveal = async () => {
    const ok = await confirmDialog({
      title: "Afficher la solution ?",
      body: <p>Essaie encore un peu si tu peux : c'est en cherchant qu'on retient. L'exercice restera à réussir par toi-même.</p>,
      confirm: "Afficher la solution",
    });
    if (ok) markRevealed(exo.id);
  };

  const brief = (
    <section class="ws-brief" aria-label="Énoncé">
      <Tabs
        class="ws-tabs"
        value={briefTab}
        onChange={setBriefTab}
        tabs={[
          { id: "statement", label: "Énoncé" },
          { id: "hints", label: "Indices", badge: hints ? `${hints}/${exo.indices.length}` : undefined },
          { id: "solution", label: unlocked ? "Solution" : <span class="tab-lock"><Lock size={12} /> Solution</span> },
        ]}
      />
      <div class="ws-brief-body">
        {briefTab === "statement" && (
          <div class="statement">
            <div class="statement-head">
              <span class="exo-id">{exo.id}</span>
              <StatusIcon status={progress?.status} />
            </div>
            {revision && (
              <p class="revision-note">
                <RotateCcw size={14} /> Révision : retrouve la solution sans regarder ta réponse précédente.
              </p>
            )}
            <h1>{exo.titre}</h1>
            <div class="statement-meta">
              <Difficulty value={exo.difficulte} />
              {lesson && <span>{lesson.titre}</span>}
            </div>
            <Markdown text={exo.enonce} class="statement-text" />
            <div class="expect">
              <h2>Correction</h2>
              <p class="muted small">
                Mets ta réponse dans la variable <code>resultat</code>. Elle est comparée à celle de la solution
                {exo.ordonne ? ", ordre des lignes compris." : " ; l'ordre des lignes n'est pas noté."}
              </p>
              <button type="button" class="text-link small" onClick={() => void showExpected()}>
                Voir le résultat attendu
              </button>
            </div>
            {lesson && (
              <a class="statement-lesson" href={routes.lesson(lesson.slug)}>
                <BookOpen size={15} /> Revoir la leçon {lesson.titre}
              </a>
            )}
          </div>
        )}
        {briefTab === "hints" && (
          <div class="hints">
            <p class="muted small">Les indices orientent sans donner le code. Ils ne pénalisent pas ton score.</p>
            <ol>
              {exo.indices.slice(0, hints).map((h, i) => (
                <li key={i}>{inline(h)}</li>
              ))}
            </ol>
            {hints < exo.indices.length ? (
              <Button icon={<Lightbulb size={15} />} onClick={() => setHints(hints + 1)}>
                {hints === 0 ? "Afficher un indice" : "Indice suivant"}
              </Button>
            ) : (
              <p class="faint small">Tous les indices sont affichés.</p>
            )}
          </div>
        )}
        {briefTab === "solution" &&
          (unlocked ? (
            <div class="solution">
              <CodeView code={exo.solution} />
              <p class="faint small">D'autres écritures peuvent être justes : c'est la valeur de resultat qui est corrigée, pas le texte du code.</p>
              <Button size="sm" icon={<Copy size={14} />} onClick={() => (editor.current?.setValue(exo.solution), editor.current?.focus())}>
                Copier dans l'éditeur
              </Button>
              {exo.explication && (
                <div class="callout">
                  <Markdown text={exo.explication} />
                </div>
              )}
            </div>
          ) : (
            <div class="solution-locked">
              <Lock size={20} />
              <p>
                La solution s'affiche après une réussite ou {REVEAL_AFTER} essais ({progress?.attempts ?? 0} pour l'instant).
              </p>
              <Button variant="ghost" size="sm" icon={<Eye size={14} />} onClick={() => void reveal()}>
                L'afficher maintenant
              </Button>
            </div>
          ))}
      </div>
    </section>
  );

  const loading = py.status === "loading" || py.status === "idle";
  const outputPanel = (
    <section class="ws-output" aria-label="Résultats">
      {verdict && !verdict.error && <VerdictBar v={verdict} next={revision ? nextDue : next} revision={revision} />}
      <div class="ws-out-head">
        <Tabs
          value={outTab}
          onChange={(t) => (t === "expected" ? void showExpected() : setOutTab(t as OutTab))}
          tabs={[
            { id: "output", label: "Sortie" },
            { id: "result", label: "Ton résultat" },
            { id: "expected", label: "Attendu" },
          ]}
        />
        {py.status !== "ready" && (
          <span class="faint small py-status">
            {py.status === "error" ? "Python n'a pas pu démarrer" : (
              <>
                <Spinner /> {py.step || "Python se prépare…"}
              </>
            )}
          </span>
        )}
      </div>
      <div class="ws-out-body">
        {outTab === "output" &&
          (busy ? (
            <div class="out-wait">
              <Spinner /> <span class="muted">{loading ? py.step || "Démarrage de Python…" : busy === "check" ? "Correction…" : "Exécution…"}</span>
            </div>
          ) : py.status === "error" && !run ? (
            <ErrorBox error={{ type: "Erreur", raw: "", message: py.error ?? "Python n'a pas pu démarrer.", hint: "Python est téléchargé depuis internet à la première utilisation (une trentaine de Mo). Vérifie ta connexion puis recharge la page.", line: null }} />
          ) : !run ? (
            <Empty title="Aucune exécution pour l'instant">
              <Kbd>Ctrl</Kbd> <Kbd>Entrée</Kbd> exécute ton code, <Kbd>Ctrl</Kbd> <Kbd>Maj</Kbd> <Kbd>Entrée</Kbd> le fait corriger. La dernière expression du code est affichée.
            </Empty>
          ) : (
            <RunOutput stdout={run.stdout} display={run.display} error={run.error} />
          ))}
        {outTab === "result" &&
          (verdict?.got ? (
            <ShownView shown={verdict.got} />
          ) : (
            <Empty title="Rien à montrer pour l'instant">Clique sur Vérifier : la valeur de ta variable resultat s'affichera ici.</Empty>
          ))}
        {outTab === "expected" &&
          (expected ? (
            <>
              <p class="faint small out-note">{exo.ordonne ? "Ordre des lignes imposé." : "L'ordre des lignes n'est pas noté."}</p>
              <ShownView shown={expected} />
            </>
          ) : (
            <div class="out-wait">
              <Spinner /> <span class="muted">Calcul du résultat attendu…</span>
            </div>
          ))}
      </div>
    </section>
  );

  const editorPanel = (
    <section class="ws-editor" aria-label="Éditeur">
      <div class="ws-toolbar">
        <Button variant="secondary" icon={busy === "run" ? <Spinner /> : <Play size={15} />} onClick={() => void doRun()} disabled={!!busy} title="Exécuter (Ctrl+Entrée)">
          Exécuter
        </Button>
        <Button variant="primary" icon={busy === "check" ? <Spinner /> : <Check size={15} />} onClick={() => void doCheck()} disabled={!!busy} title="Vérifier (Ctrl+Maj+Entrée)">
          Vérifier
        </Button>
        <span class="ws-toolbar-gap" />
        <span class="faint small ws-attempts num">{progress?.attempts ? `${progress.attempts} essai${progress.attempts > 1 ? "s" : ""}` : ""}</span>
        <IconButton label="Revenir au code de départ" onClick={() => void reset()}>
          <RotateCcw size={16} />
        </IconButton>
      </div>
      <div class="ws-editor-host">
        <CodeEditor
          ref={editor}
          value={initial}
          onChange={onChange}
          onRun={() => void doRun()}
          onCheck={() => void doCheck()}
          words={WORDS}
          fontSize={data.settings.editorFontSize}
          label={`Code pour l'exercice ${exo.id}`}
        />
      </div>
    </section>
  );

  return (
    <div class="ws">
      <header class="ws-bar">
        <nav class="crumbs" aria-label="Fil d'Ariane">
          <a href={routes.path}>Parcours</a>
          <span aria-hidden="true">/</span>
          {lesson && <a href={routes.lesson(lesson.slug)}>{lesson.titre}</a>}
          <span aria-hidden="true">/</span>
          <span aria-current="page">{exo.id}</span>
        </nav>
        <span class="ws-bar-gap" />
        <span class="faint small num">
          {pos + 1} sur {siblings.length} dans la leçon
        </span>
        <div class="ws-nav">
          <IconButton label={prev ? `Exercice précédent : ${prev.id} (Alt+←)` : "Pas d'exercice précédent"} disabled={!prev} onClick={() => prev && navigate(routes.exercise(prev.id))}>
            <ChevronLeft size={18} />
          </IconButton>
          <IconButton label={next ? `Exercice suivant : ${next.id} (Alt+→)` : "Pas d'exercice suivant"} disabled={!next} onClick={() => next && navigate(routes.exercise(next.id))}>
            <ChevronRight size={18} />
          </IconButton>
        </div>
      </header>
      <div class="ws-body">
        <Split id="ws-h" dir="row" initial={420} min={300}>
          {brief}
          <Split id="ws-v" dir="col" initial={280} min={140}>
            {editorPanel}
            {outputPanel}
          </Split>
        </Split>
      </div>
    </div>
  );
}

function VerdictBar({ v, next, revision }: { v: CheckResult; next?: Exercise; revision: boolean }) {
  const title = v.status === "ok" ? "Réponse exacte" : v.status === "partial" ? "Presque" : "Pas encore";
  const [primary, ...others] = v.diagnostics;
  return (
    <div class={`verdict verdict-${v.status}`} role="status">
      <div class="verdict-main">
        <div class="verdict-title">
          <strong>{title}</strong>
          <span class="verdict-score num">{(v.score * 5).toLocaleString("fr-FR")} / 5</span>
        </div>
        {v.status === "ok" ? (
          <p>Ta variable resultat correspond à l'attendu.</p>
        ) : (
          primary && (
            <p>
              {primary.message}
              {primary.hint && <span class="verdict-hint"> {primary.hint}</span>}
            </p>
          )
        )}
        {others.length > 0 && v.status !== "ok" && (
          <ul class="verdict-more">
            {others.slice(0, 3).map((d, i) => (
              <li key={i}>{d.message}</li>
            ))}
          </ul>
        )}
      </div>
      <div class="verdict-actions">
        {v.status === "ok" && revision && !next ? (
          <Button variant="primary" size="sm" icon={<ArrowRight size={15} />} onClick={() => navigate(routes.home)}>
            Révisions terminées
          </Button>
        ) : (
          v.status === "ok" &&
          next && (
            <Button variant="primary" size="sm" icon={<ArrowRight size={15} />} onClick={() => navigate(revision ? `${routes.exercise(next.id)}?revision=1` : routes.exercise(next.id))}>
              {revision ? "Révision suivante" : "Exercice suivant"}
            </Button>
          )
        )}
      </div>
    </div>
  );
}
