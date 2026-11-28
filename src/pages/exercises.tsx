/** Catalogue : tous les exercices, filtrables et triables (filtres reflétés dans l'URL). */
import { useMemo } from "preact/hooks";
import { Search, X } from "lucide-preact";

import { useCatalog } from "../app/context.js";
import { navigate, routes } from "../app/router.js";
import { useSession } from "../data/store.js";
import { Button, Difficulty, Empty, StatusIcon } from "../ui/kit.js";

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function ExercisesPage({ query }: { query: URLSearchParams }) {
  const cat = useCatalog();
  const { data } = useSession();
  const q = query.get("q") ?? "";
  const module = query.get("module") ?? "";
  const lecon = query.get("lecon") ?? "";
  const level = query.get("difficulte") ?? "";
  const status = query.get("statut") ?? "";
  const sort = query.get("tri") ?? "parcours";

  const set = (k: string, v: string) => {
    const next = new URLSearchParams(query);
    if (v) next.set(k, v);
    else next.delete(k);
    if (k === "module") next.delete("lecon");
    const s = next.toString();
    navigate(`${routes.exercises}${s ? `?${s}` : ""}`, { replace: true });
  };

  const rows = useMemo(() => {
    const terms = fold(q).split(/\s+/).filter(Boolean);
    let list = cat.ordered.filter((e) => {
      const st = data.progress.exos[e.id]?.status ?? "todo";
      const l = cat.lessonById.get(e.lecon);
      if (module && String(l?.module) !== module) return false;
      if (lecon && e.lecon !== lecon) return false;
      if (level === "facile" && e.difficulte > 2) return false;
      if (level === "moyen" && e.difficulte !== 3) return false;
      if (level === "difficile" && e.difficulte < 4) return false;
      if (status && st !== status) return false;
      if (terms.length) {
        const hay = fold(`${e.id} ${e.titre} ${e.enonce} ${l?.titre ?? ""}`);
        if (!terms.every((t) => hay.includes(t))) return false;
      }
      return true;
    });
    if (sort === "difficulte") list = list.slice().sort((a, b) => a.difficulte - b.difficulte || a.id.localeCompare(b.id, "fr", { numeric: true }));
    if (sort === "recent") list = list.slice().sort((a, b) => (data.progress.exos[b.id]?.updatedAt ?? "").localeCompare(data.progress.exos[a.id]?.updatedAt ?? ""));
    return list;
  }, [cat, data.progress, q, module, lecon, level, status, sort]);

  const filtered = !!(q || module || lecon || level || status);
  const doneHere = rows.filter((e) => data.progress.exos[e.id]?.status === "ok").length;

  return (
    <div class="page page-exercises">
      <header class="page-head">
        <div>
          <h1>Exercices</h1>
          <p class="muted">
            {rows.length} exercice{rows.length > 1 ? "s" : ""}
            {filtered ? " correspondent aux filtres" : ""}, dont {doneHere} réussi{doneHere > 1 ? "s" : ""}.
          </p>
        </div>
      </header>

      <div class="filters" role="search">
        <label class="search-field">
          <Search size={15} />
          <input value={q} onInput={(e) => set("q", (e.target as HTMLInputElement).value)} placeholder="Titre, énoncé, méthode…" aria-label="Rechercher dans les exercices" />
        </label>
        <select value={module} onChange={(e) => set("module", (e.target as HTMLSelectElement).value)} aria-label="Module">
          <option value="">Tous les modules</option>
          {cat.modules.map((m) => (
            <option key={m.n} value={String(m.n)}>
              {m.n}. {m.titre}
            </option>
          ))}
        </select>
        <select value={lecon} onChange={(e) => set("lecon", (e.target as HTMLSelectElement).value)} aria-label="Leçon">
          <option value="">Toutes les leçons</option>
          {cat.lecons
            .filter((l) => !module || String(l.module) === module)
            .map((l) => (
              <option key={l.id} value={l.id}>
                {l.titre}
              </option>
            ))}
        </select>
        <select value={level} onChange={(e) => set("difficulte", (e.target as HTMLSelectElement).value)} aria-label="Difficulté">
          <option value="">Toutes difficultés</option>
          <option value="facile">Facile</option>
          <option value="moyen">Moyen</option>
          <option value="difficile">Difficile</option>
        </select>
        <select value={status} onChange={(e) => set("statut", (e.target as HTMLSelectElement).value)} aria-label="État">
          <option value="">Tous les états</option>
          <option value="todo">À faire</option>
          <option value="partial">Presque</option>
          <option value="ok">Réussis</option>
        </select>
        <select value={sort} onChange={(e) => set("tri", (e.target as HTMLSelectElement).value)} aria-label="Trier">
          <option value="parcours">Ordre du parcours</option>
          <option value="difficulte">Difficulté croissante</option>
          <option value="recent">Travaillés récemment</option>
        </select>
        {filtered && (
          <Button variant="ghost" size="sm" icon={<X size={14} />} onClick={() => navigate(routes.exercises, { replace: true })}>
            Effacer les filtres
          </Button>
        )}
      </div>

      {rows.length === 0 ? (
        <Empty title="Aucun exercice ne correspond" action={<Button onClick={() => navigate(routes.exercises, { replace: true })}>Effacer les filtres</Button>}>
          Élargis la recherche ou retire un filtre.
        </Empty>
      ) : (
        <div class="table-card">
          <table class="data-table">
            <thead>
              <tr>
                <th class="col-st">
                  <span class="sr-only">État</span>
                </th>
                <th class="col-id">N°</th>
                <th>Exercice</th>
                <th class="col-diff">Difficulté</th>
                <th class="col-try num">Essais</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => {
                const p = data.progress.exos[e.id];
                return (
                  <tr key={e.id} onClick={() => navigate(routes.exercise(e.id))} class="clickable">
                    <td class="col-st">
                      <StatusIcon status={p?.status} />
                    </td>
                    <td class="col-id exo-id">{e.id}</td>
                    <td>
                      <a href={routes.exercise(e.id)} class="row-title" onClick={(ev) => ev.stopPropagation()}>
                        {e.titre}
                      </a>
                      <span class="row-sub faint">{cat.lessonById.get(e.lecon)?.titre}</span>
                    </td>
                    <td class="col-diff">
                      <Difficulty value={e.difficulte} />
                    </td>
                    <td class="col-try num faint">{p?.attempts || ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
