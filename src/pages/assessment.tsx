/** Test de niveau : 15 questions de code sans correction pendant l'épreuve, puis un profil par leçon. */
import { useEffect, useRef, useState } from "preact/hooks";
import { ArrowLeft, ArrowRight, Flag, Play, RotateCcw } from "lucide-preact";

import { useCatalog } from "../app/context.js";
import { routes } from "../app/router.js";
import { buildProfile, STATUS_LABEL } from "../data/profile.js";
import { update, useSession, type AssessmentAnswers, type Score } from "../data/store.js";
import { checkPython, runPython, startPython, usePython } from "../py/client.js";
import type { RunResult } from "../py/protocol.js";
import { CodeEditor, type EditorHandle } from "../ui/editor.js";
import { Button, confirmDialog, Empty, Kbd, LinkButton, Meter, Spinner, Tag } from "../ui/kit.js";
import { Markdown } from "../ui/markdown.js";
import { RunOutput } from "../ui/output.js";
import { Split } from "../ui/split.js";

export function AssessmentPage() {
  const { data } = useSession();
  const [retake, setRetake] = useState(false);
  if (data.answers) return <Exam answers={data.answers} />;
  if (data.profile && !retake) return <Results onRetake={() => setRetake(true)} />;
  return <Intro />;
}

function Intro() {
  const cat = useCatalog();
  const start = () => update((d) => ({ ...d, answers: { index: 0, code: {}, startedAt: new Date().toISOString() } }));
  return (
    <div class="page page-narrow">
      <header class="page-head">
        <div>
          <h1>Test de niveau</h1>
          <p class="muted">
            {cat.test.length} questions couvrent les {cat.lecons.length} leçons du parcours, de Python seul jusqu'au nettoyage de données avec pandas. Compte 30 à 45 minutes ; tu
            peux t'arrêter et reprendre plus tard.
          </p>
        </div>
      </header>
      <div class="panel intro-rules">
        <h2>Comment ça se passe</h2>
        <ul>
          <li>Chaque question demande un petit programme : range ta réponse dans la variable <code>resultat</code>, comme dans les exercices.</li>
          <li>Tu peux exécuter ton code pour voir ce qu'il affiche, mais aucune correction n'est donnée pendant l'épreuve.</li>
          <li>Tu peux passer une question et y revenir. Une question sans réponse compte zéro.</li>
          <li>Résultat : un score sur 5 par leçon, ton niveau global et les leçons à travailler en priorité.</li>
        </ul>
        <Button variant="primary" onClick={start} icon={<ArrowRight size={16} />}>
          Commencer le test
        </Button>
      </div>
    </div>
  );
}

function Exam({ answers }: { answers: AssessmentAnswers }) {
  const cat = useCatalog();
  const { data } = useSession();
  const py = usePython();
  const qs = cat.test;
  const index = Math.min(answers.index, qs.length - 1);
  const q = qs[index]!;
  const editor = useRef<EditorHandle>(null);
  const [out, setOut] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [scoring, setScoring] = useState<number | null>(null);
  const touched = (id: string) => {
    const c = answers.code[id];
    const start = qs.find((x) => x.id === id)?.depart ?? "";
    return !!c && c.trim() !== start.trim();
  };
  const answered = qs.filter((x) => touched(x.id)).length;

  useEffect(() => {
    void startPython(cat.fichiers).catch(() => undefined);
  }, []);
  useEffect(() => setOut(null), [q.id]);

  // Réponse enregistrée après une courte pause de frappe (et au changement de question).
  const pending = useRef<{ id: string; v: string } | null>(null);
  const timer = useRef<number>();
  const commit = () => {
    const p = pending.current;
    pending.current = null;
    window.clearTimeout(timer.current);
    if (p) update((d) => ({ ...d, answers: d.answers ? { ...d.answers, code: { ...d.answers.code, [p.id]: p.v } } : d.answers }));
  };
  useEffect(() => commit, []);
  const store = (v: string) => {
    pending.current = { id: q.id, v };
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(commit, 400);
  };
  const goto = (i: number) => {
    pending.current = null;
    window.clearTimeout(timer.current);
    const v = editor.current?.getValue();
    update((d) => (d.answers ? { ...d, answers: { ...d.answers, index: i, code: v !== undefined ? { ...d.answers.code, [q.id]: v } : d.answers.code } } : d));
  };

  const run = async () => {
    setBusy(true);
    try {
      setOut(await runPython(editor.current?.getValue() ?? ""));
    } catch (e) {
      setOut({ ok: false, stdout: "", display: null, error: { type: "Erreur", raw: "", message: e instanceof Error ? e.message : String(e), hint: "Vérifie ta connexion : Python est téléchargé à la première utilisation.", line: null } });
    } finally {
      setBusy(false);
    }
  };

  const finish = async () => {
    const v = editor.current?.getValue() ?? "";
    const all = { ...answers.code, [q.id]: v };
    const missing = qs.filter((x) => !all[x.id] || all[x.id]!.trim() === x.depart.trim()).length;
    const ok = await confirmDialog({
      title: "Terminer le test ?",
      body: <p>{missing ? `${missing} question${missing > 1 ? "s restent" : " reste"} sans réponse : elle${missing > 1 ? "s compteront" : " comptera"} zéro.` : "Toutes les questions ont une réponse. La correction va être appliquée."}</p>,
      confirm: "Terminer et voir mon profil",
    });
    if (!ok) return;
    pending.current = null;
    window.clearTimeout(timer.current);
    update((d) => (d.answers ? { ...d, answers: { ...d.answers, code: all } } : d));
    setScoring(0);
    const scores: Record<string, Score> = {};
    for (const [i, x] of qs.entries()) {
      const code = all[x.id] ?? "";
      let s: Score = 0;
      if (code.trim() && code.trim() !== x.depart.trim()) {
        try {
          s = (await checkPython(code, x.solution, x.ordonne)).score;
        } catch {
          s = 0;
        }
      }
      scores[x.id] = s;
      setScoring(i + 1);
    }
    const profile = buildProfile(cat, scores);
    update((d) => ({ ...d, profile, answers: null }));
  };

  const quit = async () => {
    const ok = await confirmDialog({ title: "Abandonner le test ?", body: <p>Tes réponses en cours seront effacées.{data.profile ? " Ton profil précédent est conservé." : ""}</p>, confirm: "Abandonner", danger: true });
    if (ok) update((d) => ({ ...d, answers: null }));
  };

  if (scoring !== null)
    return (
      <div class="page page-narrow">
        <div class="panel scoring">
          <Spinner />
          <h2>Correction en cours</h2>
          <p class="muted num">
            {scoring} / {qs.length} questions
          </p>
          <Meter value={scoring} max={qs.length} tone="accent" />
        </div>
      </div>
    );

  const lesson = cat.lessonById.get(q.lecon);
  return (
    <div class="ws exam">
      <header class="ws-bar exam-bar">
        <strong>Test de niveau</strong>
        <span class="faint small num">
          Question {index + 1} sur {qs.length}, {answered} répondue{answered > 1 ? "s" : ""}
        </span>
        <span class="ws-bar-gap" />
        <Button variant="ghost" size="sm" onClick={() => void quit()}>
          Abandonner
        </Button>
        <Button variant="primary" size="sm" icon={<Flag size={14} />} onClick={() => void finish()}>
          Terminer
        </Button>
      </header>
      <nav class="exam-steps" aria-label="Questions">
        {qs.map((x, i) => (
          <button
            key={x.id}
            type="button"
            class={`exam-step ${i === index ? "is-current" : ""} ${touched(x.id) ? "is-answered" : ""}`}
            aria-label={`Question ${i + 1}${touched(x.id) ? ", répondue" : ""}`}
            aria-current={i === index ? "step" : undefined}
            onClick={() => goto(i)}
          >
            {i + 1}
          </button>
        ))}
      </nav>
      <div class="ws-body">
        <Split id="ws-h" dir="row" initial={420} min={300}>
          <section class="ws-brief">
            <div class="ws-brief-body">
              <div class="statement">
                <div class="statement-head">
                  <span class="exo-id">Question {index + 1}</span>
                  {lesson && <Tag>{lesson.titre}</Tag>}
                </div>
                <h1>{q.titre}</h1>
                <Markdown text={q.enonce} class="statement-text" />
                <p class="muted small">
                  Range ta réponse dans <code>resultat</code>. {q.ordonne ? "L'ordre des lignes compte." : ""}
                </p>
              </div>
            </div>
          </section>
          <Split id="ws-v" dir="col" initial={280} min={140}>
            <section class="ws-editor">
              <div class="ws-toolbar">
                <Button icon={busy ? <Spinner /> : <Play size={15} />} onClick={() => void run()} disabled={busy}>
                  Exécuter
                </Button>
                <span class="ws-toolbar-gap" />
                <Button variant="ghost" icon={<ArrowLeft size={15} />} disabled={index === 0} onClick={() => goto(index - 1)}>
                  Précédente
                </Button>
                <Button variant={index === qs.length - 1 ? "ghost" : "primary"} icon={<ArrowRight size={15} />} disabled={index === qs.length - 1} onClick={() => goto(index + 1)}>
                  {touched(q.id) ? "Suivante" : "Passer"}
                </Button>
              </div>
              <div class="ws-editor-host">
                <CodeEditor key={q.id} ref={editor} value={answers.code[q.id] ?? q.depart} onChange={store} onRun={() => void run()} fontSize={data.settings.editorFontSize} label={`Réponse à la question ${index + 1}`} />
              </div>
            </section>
            <section class="ws-output">
              <div class="ws-out-body">
                {busy ? (
                  <div class="out-wait">
                    <Spinner /> <span class="muted">{py.status === "ready" ? "Exécution…" : py.step || "Démarrage de Python…"}</span>
                  </div>
                ) : !out ? (
                  <Empty title="Pas de correction pendant le test">
                    <Kbd>Ctrl</Kbd> <Kbd>Entrée</Kbd> exécute ton code pour voir ce qu'il affiche.
                  </Empty>
                ) : (
                  <RunOutput stdout={out.stdout} display={out.display} error={out.error} />
                )}
              </div>
            </section>
          </Split>
        </Split>
      </div>
    </div>
  );
}

function Results({ onRetake }: { onRetake: () => void }) {
  const cat = useCatalog();
  const { data } = useSession();
  const p = data.profile!;
  const firstLesson = p.path[0] ? cat.lessonById.get(p.path[0]) : undefined;
  const firstExo = p.path[0] ? cat.byLesson.get(p.path[0])?.[0] : undefined;
  return (
    <div class="page page-results">
      <header class="page-head">
        <div>
          <h1>Ton profil Python</h1>
          <p class="muted">Issu de ton test de niveau du {new Date(p.at).toLocaleDateString("fr-FR")}. Les leçons fragiles ou à travailler forment ton parcours recommandé.</p>
        </div>
        <Button variant="ghost" icon={<RotateCcw size={15} />} onClick={onRetake}>
          Repasser le test
        </Button>
      </header>

      <div class="results-top">
        <div class="panel results-score">
          <p class="results-big num">
            {p.global.toLocaleString("fr-FR")}
            <span class="faint"> / 5</span>
          </p>
          <p>
            Niveau <strong>{p.level}</strong>
          </p>
        </div>
        <div class="panel results-path">
          <h2 class="panel-title">Parcours recommandé</h2>
          {p.path.length === 0 ? (
            <p class="muted">Toutes les leçons sont maîtrisées. Les exercices difficiles et le bac à sable restent un bon terrain d'entraînement.</p>
          ) : (
            <>
              <ol class="rec-path">
                {p.path.map((id) => {
                  const l = cat.lessonById.get(id);
                  return (
                    <li key={id}>
                      <a href={l ? routes.lesson(l.slug) : routes.path}>{l?.titre}</a>
                      <span class="faint small">{STATUS_LABEL[p.lessons[id]?.status ?? "lacune"]}</span>
                    </li>
                  );
                })}
              </ol>
              <div class="resume-actions">
                {firstLesson && (
                  <LinkButton href={routes.lesson(firstLesson.slug)} variant="primary">
                    Commencer par la leçon
                  </LinkButton>
                )}
                {firstExo && <LinkButton href={routes.exercise(firstExo.id)}>Aller aux exercices</LinkButton>}
              </div>
            </>
          )}
        </div>
      </div>

      <section class="results-notions">
        <h2>Score par leçon</h2>
        {cat.modules.map((m) => (
          <div key={m.n} class="results-level">
            <h3>
              {m.n}. {m.titre}
            </h3>
            <ul>
              {cat.lecons
                .filter((l) => l.module === m.n)
                .map((l) => {
                  const s = p.lessons[l.id];
                  return (
                    <li key={l.id} class={`rn-row st-${s?.status ?? "lacune"}`}>
                      <a class="rn-name" href={routes.lesson(l.slug)}>
                        {l.titre}
                      </a>
                      <span class="rn-bar" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((k) => (
                          <i key={k} class={(s?.score ?? 0) >= k ? "on" : ""} />
                        ))}
                      </span>
                      <span class="num rn-score">{(s?.score ?? 0).toLocaleString("fr-FR")}/5</span>
                      <span class="rn-status small">{STATUS_LABEL[s?.status ?? "lacune"]}</span>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
