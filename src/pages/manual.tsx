/** Manuel de référence Python et pandas : index cherchable par catégorie, et une page par fiche. */
import { useEffect, useMemo, useState } from "preact/hooks";
import { ArrowLeft, ArrowRight, BookOpen, Search } from "lucide-preact";

import { useCatalog } from "../app/context.js";
import { navigate, routes } from "../app/router.js";
import { searchManual, useManual, type Manual, type ManualEntry } from "../data/manual.js";
import { startPython } from "../py/client.js";
import { Empty, LinkButton, Spinner } from "../ui/kit.js";
import { Markdown } from "../ui/markdown.js";
import { RunnableCode } from "../ui/runnable.js";

function Loading({ error }: { error: string | null }) {
  return (
    <div class="page page-narrow">
      {error ? (
        <Empty title="Le manuel n'a pas pu être chargé" action={<LinkButton href={routes.manual}>Réessayer</LinkButton>}>
          {error}
        </Empty>
      ) : (
        <Spinner label="Chargement du manuel" />
      )}
    </div>
  );
}

export function ManualIndexPage({ query }: { query: URLSearchParams }) {
  const { manual, error } = useManual();
  const [q, setQ] = useState(query.get("q") ?? "");
  const results = useMemo(() => (manual ? searchManual(manual, q) : []), [manual, q]);
  if (!manual) return <Loading error={error} />;
  const searching = q.trim().length > 0;

  return (
    <div class="page page-manual">
      <header class="page-head">
        <div>
          <h1>Manuel Python et pandas</h1>
          <p class="muted">
            {manual.entries.length} fiches de référence en français : la syntaxe, des exemples à exécuter sur les fichiers de la Boutique, les pièges
            fréquents et l'équivalent SQL quand il existe.
          </p>
        </div>
      </header>
      <label class="manual-search">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          value={q}
          placeholder="Chercher : groupby, jointure, date, doublons, valeurs manquantes…"
          aria-label="Chercher dans le manuel"
          onInput={(e) => setQ((e.target as HTMLInputElement).value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[0]) navigate(routes.manualEntry(results[0].id));
          }}
        />
      </label>
      {searching ? (
        results.length ? (
          <div class="manual-grid">{results.map((e) => <EntryCard key={e.id} e={e} manual={manual} />)}</div>
        ) : (
          <p class="muted">Aucune fiche ne correspond à « {q} ». Essaie un mot plus général (« date », « jointure », « filtrer ») ou le nom d'une méthode pandas.</p>
        )
      ) : (
        manual.categories.map((c) => {
          const list = manual.entries.filter((e) => e.categorie === c.id);
          if (!list.length) return null;
          return (
            <section class="manual-cat" key={c.id}>
              <h2>{c.label}</h2>
              <div class="manual-grid">
                {list.map((e) => (
                  <EntryCard key={e.id} e={e} />
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}

function EntryCard({ e, manual }: { e: ManualEntry; manual?: Manual }) {
  return (
    <a class="manual-card" href={routes.manualEntry(e.id)}>
      <b>{e.titre}</b>
      <span>{e.resume}</span>
      {manual && <span class="manual-card-cat">{manual.categories.find((c) => c.id === e.categorie)?.label}</span>}
    </a>
  );
}

export function ManualEntryPage({ id }: { id: string }) {
  const { manual, error } = useManual();
  const cat = useCatalog();
  useEffect(() => {
    void startPython(cat.fichiers).catch(() => undefined);
  }, []);
  if (!manual) return <Loading error={error} />;
  const e = manual.byId.get(id);
  if (!e)
    return (
      <div class="page">
        <Empty title="Fiche introuvable" action={<LinkButton href={routes.manual}>Voir le manuel</LinkButton>}>
          Cette fiche n'existe pas ou a été renommée.
        </Empty>
      </div>
    );
  const k = manual.entries.indexOf(e);
  const prev = manual.entries[k - 1];
  const next = manual.entries[k + 1];
  // Liens internes du contenu : /manuel/<id> → adresse réelle (avec le préfixe du site).
  const corps = e.corps.replace(/\]\(\/manuel\//g, `](${routes.manual}/`);
  const lesson = e.lecon ? cat.lecons.find((l) => l.slug === e.lecon) : undefined;
  const category = manual.categories.find((c) => c.id === e.categorie);
  const code = (c: string, lang: string, key: number) => {
    if (lang === "python") return <RunnableCode key={key} code={c} />;
    if (lang === "sql")
      return (
        <pre key={key} class="code code-sql">
          <code>{c}</code>
        </pre>
      );
    return (
      <pre key={key} class="code code-syntax">
        <code>{c}</code>
      </pre>
    );
  };

  return (
    <div class="page page-lesson">
      <article class="lesson manual-entry">
        <nav class="crumbs" aria-label="Fil d'Ariane">
          <a href={routes.manual}>Manuel</a>
          <span aria-hidden="true">/</span>
          <span>{category?.label}</span>
        </nav>
        <h1>{e.titre}</h1>
        <p class="lesson-lead">{e.resume}</p>
        <Markdown text={corps} renderCode={code} class="manual-body" />
        <nav class="lesson-pager" aria-label="Fiches">
          {prev ? (
            <a href={routes.manualEntry(prev.id)} class="pager-link">
              <ArrowLeft size={16} />
              <span>
                <span class="faint small">Fiche précédente</span>
                <span>{prev.titre}</span>
              </span>
            </a>
          ) : (
            <span />
          )}
          {next && (
            <a href={routes.manualEntry(next.id)} class="pager-link pager-next">
              <span>
                <span class="faint small">Fiche suivante</span>
                <span>{next.titre}</span>
              </span>
              <ArrowRight size={16} />
            </a>
          )}
        </nav>
      </article>
      <aside class="lesson-aside">
        {lesson && (
          <div class="panel">
            <h2 class="panel-title">
              <BookOpen size={15} /> Apprendre
            </h2>
            <p class="small muted">La leçon du parcours qui présente cette notion, avec ses exercices.</p>
            <a class="text-link" href={routes.lesson(lesson.slug)}>
              {lesson.titre}
            </a>
          </div>
        )}
        {e.voir.length > 0 && (
          <div class="panel">
            <h2 class="panel-title">Voir aussi</h2>
            <ul class="manual-see">
              {e.voir.map((v) => {
                const t = manual.byId.get(v);
                return t ? (
                  <li key={v}>
                    <a href={routes.manualEntry(v)}>{t.titre}</a>
                  </li>
                ) : null;
              })}
            </ul>
          </div>
        )}
        <p class="faint small">Chaque exemple s'exécute seul, sur une copie des fichiers de data/ : tu peux tout essayer, et le modifier dans le bac à sable.</p>
      </aside>
    </div>
  );
}
