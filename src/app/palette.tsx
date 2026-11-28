/** Recherche globale (Ctrl+K) : exercices, leçons, fiches du manuel, pages. */
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { BookMarked, BookOpen, CornerDownLeft, FileCode2, LayoutGrid, Search } from "lucide-preact";

import { useManual } from "../data/manual.js";
import { useSession } from "../data/store.js";
import { StatusIcon } from "../ui/kit.js";
import { useCatalog } from "./context.js";
import { navigate, routes } from "./router.js";

interface Item {
  id: string;
  kind: "page" | "lesson" | "exercise" | "manual";
  title: string;
  sub: string;
  href: string;
  haystack: string;
}

const PAGES: [string, string][] = [
  ["Accueil", routes.home],
  ["Parcours", routes.path],
  ["Exercices", routes.exercises],
  ["Test de niveau", routes.assessment],
  ["Bac à sable", routes.sandbox],
  ["Manuel Python et pandas", routes.manual],
  ["Profil et réglages", routes.settings],
];

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const cat = useCatalog();
  const { data } = useSession();
  const { manual } = useManual();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const all = useMemo<Item[]>(() => {
    const items: Item[] = PAGES.map(([title, href]) => ({ id: href, kind: "page", title, sub: "Page", href, haystack: fold(title) }));
    for (const l of cat.lecons) {
      items.push({ id: l.id, kind: "lesson", title: l.titre, sub: `Leçon, ${l.minutes} min`, href: routes.lesson(l.slug), haystack: fold(`${l.titre} ${l.resume}`) });
    }
    for (const m of manual?.entries ?? []) {
      items.push({ id: m.id, kind: "manual", title: m.titre, sub: "Manuel", href: routes.manualEntry(m.id), haystack: fold(`${m.titre} ${m.motscles.join(" ")} ${m.resume}`) });
    }
    for (const e of cat.ordered) {
      const l = cat.lessonById.get(e.lecon);
      items.push({ id: e.id, kind: "exercise", title: `${e.id} ${e.titre}`, sub: `Exercice, ${l?.titre ?? ""}`, href: routes.exercise(e.id), haystack: fold(`${e.id} ${e.titre} ${l?.titre ?? ""}`) });
    }
    return items;
  }, [cat, manual]);

  const results = useMemo(() => {
    const terms = fold(q).split(/\s+/).filter(Boolean);
    const list = terms.length ? all.filter((it) => terms.every((t) => it.haystack.includes(t))) : all.filter((it) => it.kind === "page");
    return list.slice(0, 40);
  }, [q, all]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      setQ("");
      setSel(0);
      d.showModal();
      setTimeout(() => input.current?.focus(), 0);
    }
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => setSel(0), [q]);

  const go = (it: Item | undefined) => {
    if (!it) return;
    onClose();
    navigate(it.href);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((s) => Math.min(results.length - 1, s + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel((s) => Math.max(0, s - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[sel]);
    }
  };

  useEffect(() => {
    document.getElementById(`pal-${sel}`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  return (
    <dialog ref={dialog} class="palette" onClose={onClose} onCancel={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <div class="palette-search">
        <Search size={18} />
        <input
          ref={input}
          value={q}
          onInput={(e) => setQ((e.target as HTMLInputElement).value)}
          onKeyDown={onKey}
          placeholder="Rechercher un exercice, une leçon, une fiche du manuel…"
          aria-label="Rechercher"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={`pal-${sel}`}
        />
      </div>
      <ul class="palette-list" id="palette-list" role="listbox">
        {results.length === 0 && <li class="palette-empty muted">Aucun résultat pour « {q} ».</li>}
        {results.map((it, i) => (
          <li
            key={it.kind + it.id}
            id={`pal-${i}`}
            role="option"
            aria-selected={i === sel}
            class="palette-item"
            onMouseMove={() => setSel(i)}
            onClick={() => go(it)}
          >
            <span class="palette-icon">
              {it.kind === "exercise" ? <StatusIcon status={data.progress.exos[it.id]?.status} /> : it.kind === "lesson" ? <BookOpen size={16} /> : it.kind === "manual" ? <BookMarked size={16} /> : it.href === routes.sandbox ? <FileCode2 size={16} /> : <LayoutGrid size={16} />}
            </span>
            <span class="palette-text">
              <span class="palette-title">{it.title}</span>
              <span class="palette-sub faint">{it.sub}</span>
            </span>
            {i === sel && <CornerDownLeft size={14} class="faint" />}
          </li>
        ))}
      </ul>
    </dialog>
  );
}
