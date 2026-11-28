import { useEffect } from "preact/hooks";
import { ArrowLeft, ArrowRight, Clock } from "lucide-preact";

import { useCatalog } from "../app/context.js";
import { useManual } from "../data/manual.js";
import { routes } from "../app/router.js";
import { lessonStats } from "../data/progress.js";
import { useSession } from "../data/store.js";
import { startPython } from "../py/client.js";
import { Difficulty, Empty, LinkButton, Meter, StatusIcon } from "../ui/kit.js";
import { Markdown } from "../ui/markdown.js";
import { RunnableCode } from "../ui/runnable.js";

export function LessonPage({ slug }: { slug: string }) {
  const cat = useCatalog();
  const { data } = useSession();
  const lesson = cat.lessonBySlug.get(slug);
  const { manual } = useManual();
  useEffect(() => {
    void startPython(cat.fichiers).catch(() => undefined);
  }, []);
  if (!lesson)
    return (
      <div class="page">
        <Empty title="Leçon introuvable" action={<LinkButton href={routes.path}>Voir le parcours</LinkButton>} />
      </div>
    );
  const i = cat.lecons.indexOf(lesson);
  const prev = cat.lecons[i - 1];
  const next = cat.lecons[i + 1];
  const stats = lessonStats(cat, data, lesson.id);
  const first = stats.exos.find((e) => data.progress.exos[e.id]?.status !== "ok") ?? stats.exos[0];
  const mod = cat.modules.find((m) => m.n === lesson.module);
  const prereq = lesson.avant.map((a) => cat.lessonBySlug.get(a)).filter((l): l is NonNullable<typeof l> => !!l);
  const fiches = manual ? manual.entries.filter((e) => e.lecon === lesson.slug) : [];
  const code = (c: string, lang: string, key: number) =>
    lang === "python" ? (
      <RunnableCode key={key} code={c} />
    ) : (
      <pre key={key} class="code">
        <code>{c}</code>
      </pre>
    );
  return (
    <div class="page page-lesson">
      <article class="lesson">
        <nav class="crumbs" aria-label="Fil d'Ariane">
          <a href={routes.path}>Parcours</a>
          <span aria-hidden="true">/</span>
          <span>
            Module {lesson.module} · {mod?.titre}
          </span>
        </nav>
        <h1>{lesson.titre}</h1>
        <p class="lesson-lead">{lesson.resume}</p>
        <p class="lesson-meta faint">
          <Clock size={14} /> {lesson.minutes} min
          {prereq.length > 0 && (
            <>
              <span class="sep" />
              Avant :{" "}
              {prereq.map((p, k) => (
                <span key={p.id}>
                  {k > 0 && ", "}
                  <a href={routes.lesson(p.slug)}>{p.titre}</a>
                </span>
              ))}
            </>
          )}
        </p>

        <section class="lesson-section">
          <h2>Pourquoi</h2>
          <Markdown text={lesson.pourquoi} renderCode={code} />
        </section>
        <section class="lesson-section">
          <h2>Comment ça marche</h2>
          <p class="faint small">Chaque exemple s'exécute seul, sur une copie des fichiers de data/.</p>
          <Markdown text={lesson.explication} renderCode={code} class="manual-body" />
        </section>
        <section class="lesson-section">
          <h2>Exemple guidé</h2>
          <Markdown text={lesson.exemple} renderCode={code} />
        </section>
        <section class="lesson-recap" aria-label="À retenir">
          <h2>À retenir</h2>
          <Markdown text={lesson.retenir} />
        </section>

        <nav class="lesson-pager" aria-label="Leçons">
          {prev ? (
            <a href={routes.lesson(prev.slug)} class="pager-link">
              <ArrowLeft size={16} />
              <span>
                <span class="faint small">Leçon précédente</span>
                <span>{prev.titre}</span>
              </span>
            </a>
          ) : (
            <span />
          )}
          {next && (
            <a href={routes.lesson(next.slug)} class="pager-link pager-next">
              <span>
                <span class="faint small">Leçon suivante</span>
                <span>{next.titre}</span>
              </span>
              <ArrowRight size={16} />
            </a>
          )}
        </nav>
      </article>
      <aside class="lesson-aside">
        {fiches.length > 0 && (
          <div class="panel">
            <h2 class="panel-title">Dans le manuel</h2>
            <ul class="manual-see">
              {fiches.map((f) => (
                <li key={f.id}>
                  <a href={routes.manualEntry(f.id)}>{f.titre}</a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div class="panel">
          <h2 class="panel-title">Pratiquer</h2>
          <p class="faint small num">
            {stats.done} sur {stats.total} réussis
          </p>
          <Meter value={stats.done} max={stats.total} label="Exercices réussis dans cette leçon" />
          <ul class="aside-exos">
            {stats.exos.map((e) => (
              <li key={e.id}>
                <a href={routes.exercise(e.id)}>
                  <StatusIcon status={data.progress.exos[e.id]?.status} size={15} />
                  <span class="exo-id">{e.id}</span>
                  <span class="aside-exo-title">{e.titre}</span>
                  <Difficulty value={e.difficulte} />
                </a>
              </li>
            ))}
          </ul>
          {first && (
            <LinkButton href={routes.exercise(first.id)} variant="primary" class="btn-block">
              {stats.done === 0 ? "Premier exercice" : stats.done === stats.total ? "Revoir les exercices" : "Exercice suivant"}
            </LinkButton>
          )}
        </div>
      </aside>
    </div>
  );
}
