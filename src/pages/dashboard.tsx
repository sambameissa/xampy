import { ArrowRight, BookMarked, BookOpen, Gauge, RotateCcw } from "lucide-preact";

import { useCatalog } from "../app/context.js";
import { routes } from "../app/router.js";
import { lessonStats, nextExercise } from "../data/progress.js";
import { dueReviews, upcomingReviews } from "../data/review.js";
import { streak, today, useSession } from "../data/store.js";
import { Difficulty, LinkButton, Meter } from "../ui/kit.js";
import { inline } from "../ui/markdown.js";

export function DashboardPage() {
  const cat = useCatalog();
  const { learner, data } = useSession();
  const next = nextExercise(cat, data);
  const done = cat.exercices.filter((e) => data.progress.exos[e.id]?.status === "ok").length;
  const day = today();
  const due = dueReviews(cat, data, day);
  const soon = upcomingReviews(cat, data, day);
  const lesson = next ? cat.lessonById.get(next.lecon) : undefined;
  const str = streak(data.progress.days);
  const hour = new Date().getHours();
  return (
    <div class="page page-dashboard">
      <header class="page-head">
        <div>
          <h1>
            {hour < 5 || hour >= 18 ? "Bonsoir" : "Bonjour"}, {learner?.name}
          </h1>
          <p class="muted">
            {done === 0 ? "Commence par la première leçon, ou va directement aux exercices si tu connais déjà Python." : `${done} exercice${done > 1 ? "s" : ""} réussi${done > 1 ? "s" : ""} sur ${cat.exercices.length}.`}
            {str > 0 && ` ${str} jour${str > 1 ? "s" : ""} d'affilée.`}
          </p>
        </div>
      </header>

      {due.length > 0 ? (
        <section class="panel review-banner" aria-labelledby="review-title">
          <div>
            <h2 id="review-title">
              <RotateCcw size={17} /> {due.length} exercice{due.length > 1 ? "s" : ""} à réviser aujourd'hui
            </h2>
            <p class="muted small">Refaire un exercice réussi quelques jours plus tard, sans regarder sa réponse, fixe la notion. Chaque révision réussie espace la suivante.</p>
          </div>
          <LinkButton href={`${routes.exercise(due[0]!.id)}?revision=1`} variant="primary" icon={<ArrowRight size={16} />}>
            Commencer la révision
          </LinkButton>
        </section>
      ) : (
        soon.week > 0 && (
          <p class="review-later faint small">
            <RotateCcw size={13} /> Prochaines révisions : {soon.tomorrow > 0 ? `${soon.tomorrow} demain, ` : ""}
            {soon.week} dans les 7 jours.
          </p>
        )
      )}

      {next && (
        <section class="panel resume">
          <p class="resume-kicker">
            {done === 0 ? "Pour commencer" : "Ton prochain exercice"}
            {lesson && <span class="faint"> dans {lesson.titre}</span>}
          </p>
          <h2>
            <span class="exo-id">{next.id}</span> {next.titre}
          </h2>
          <p class="resume-statement">{inline(next.enonce.split("\n")[0] ?? "")}</p>
          <div class="resume-meta">
            <Difficulty value={next.difficulte} />
          </div>
          <div class="resume-actions">
            <LinkButton href={routes.exercise(next.id)} variant="primary" icon={<ArrowRight size={16} />}>
              {(data.progress.exos[next.id]?.attempts ?? 0) > 0 ? "Reprendre l'exercice" : "Ouvrir l'exercice"}
            </LinkButton>
            {lesson && (
              <LinkButton href={routes.lesson(lesson.slug)} variant="ghost" icon={<BookOpen size={16} />}>
                Lire la leçon
              </LinkButton>
            )}
          </div>
        </section>
      )}

      {!data.profile && !data.answers && (
        <section class="panel test-banner">
          <div>
            <h2>
              <Gauge size={17} /> Tu connais déjà un peu Python ?
            </h2>
            <p class="muted small">Le test de niveau ({cat.test.length} questions) mesure chaque leçon et te dit par où commencer.</p>
          </div>
          <LinkButton href={routes.assessment} icon={<ArrowRight size={16} />}>
            Passer le test
          </LinkButton>
        </section>
      )}
      {data.answers && (
        <section class="panel test-banner">
          <div>
            <h2>
              <Gauge size={17} /> Test de niveau en cours
            </h2>
            <p class="muted small">Tes réponses sont enregistrées : reprends où tu t'étais arrêté.</p>
          </div>
          <LinkButton href={routes.assessment} variant="primary" icon={<ArrowRight size={16} />}>
            Reprendre le test
          </LinkButton>
        </section>
      )}

      <section class="module-cards">
        {cat.modules.map((m) => {
          const ls = cat.lecons.filter((l) => l.module === m.n);
          const st = ls.map((l) => lessonStats(cat, data, l.id));
          const d = st.reduce((s, x) => s + x.done, 0);
          const t = st.reduce((s, x) => s + x.total, 0);
          return (
            <a class="panel module-card" key={m.n} href={`${routes.path}#module-${m.n}`}>
              <span class="faint small">Module {m.n}</span>
              <h2>{m.titre}</h2>
              <p class="muted small">{m.resume}</p>
              <Meter value={d} max={t} label={`Exercices réussis du module ${m.n}`} />
              <span class="small num">
                {d} / {t} exercices
              </span>
            </a>
          );
        })}
        <a class="panel module-card" href={routes.manual}>
          <span class="faint small">
            <BookMarked size={13} /> Référence
          </span>
          <h2>Manuel Python et pandas</h2>
          <p class="muted small">Une fiche par fonction ou méthode : syntaxe, exemples à exécuter, pièges et équivalent SQL.</p>
        </a>
        <div class="panel module-card module-soon">
          <span class="faint small">Bientôt</span>
          <h2>Polars, DuckDB, Parquet, qualité des données, projet ETL</h2>
          <p class="muted small">Les modules suivants du parcours data engineering.</p>
        </div>
      </section>
    </div>
  );
}
