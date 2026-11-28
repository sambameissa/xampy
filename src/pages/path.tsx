import { useCatalog } from "../app/context.js";
import { routes } from "../app/router.js";
import { lessonStats } from "../data/progress.js";
import { useSession } from "../data/store.js";
import { StatusIcon } from "../ui/kit.js";

export function PathPage() {
  const cat = useCatalog();
  const { data } = useSession();
  return (
    <div class="page page-narrow">
      <header class="page-head">
        <div>
          <h1>Parcours</h1>
          <p class="muted">
            {cat.lecons.length} leçons et {cat.exercices.length} exercices. Chaque leçon contient des exemples à exécuter, puis des exercices corrigés automatiquement : ta réponse est
            comparée au résultat attendu, quelle que soit la façon de l'écrire.
          </p>
        </div>
      </header>
      {cat.modules.map((m) => (
        <section class="module" key={m.n} id={`module-${m.n}`}>
          <div class="module-head">
            <h2>
              {m.n}. {m.titre}
            </h2>
          </div>
          <p class="muted small" style={{ marginBottom: 12 }}>
            {m.resume}
          </p>
          <div class="lesson-list">
            {cat.lecons
              .filter((l) => l.module === m.n)
              .map((l) => {
                const s = lessonStats(cat, data, l.id);
                return (
                  <div class="lesson-row" key={l.id}>
                    <a class="lesson-row-main" href={routes.lesson(l.slug)}>
                      <b>{l.titre}</b>
                      <span>
                        {l.minutes} min · {s.done}/{s.total} exercices réussis
                      </span>
                    </a>
                    <div class="lesson-row-exos">
                      {s.exos.map((e) => (
                        <a key={e.id} href={routes.exercise(e.id)} title={`${e.id} — ${e.titre}`} class="exo-dot">
                          <StatusIcon status={data.progress.exos[e.id]?.status} size={15} />
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      ))}
    </div>
  );
}
