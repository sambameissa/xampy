import type { ComponentChildren } from "preact";
import { useEffect, useState } from "preact/hooks";
import { BookMarked, FileCode2, Gauge, House, ListChecks, Map, Menu, Search, Settings, WifiOff, X } from "lucide-preact";

import { useSession } from "../data/store.js";
import { AssessmentPage } from "../pages/assessment.js";
import { DashboardPage } from "../pages/dashboard.js";
import { ExercisesPage } from "../pages/exercises.js";
import { ManualEntryPage, ManualIndexPage } from "../pages/manual.js";
import { LessonPage } from "../pages/lesson.js";
import { PathPage } from "../pages/path.js";
import { SandboxPage } from "../pages/sandbox.js";
import { SettingsPage } from "../pages/settings.js";
import { WelcomePage } from "../pages/welcome.js";
import { WorkspacePage } from "../pages/workspace.js";
import { ConfirmHost, Empty, Kbd, LinkButton, ToastHost } from "../ui/kit.js";
import { Credit } from "../ui/credit.js";
import { useCatalog } from "./context.js";
import { useOnline } from "./offline.js";
import { Palette } from "./palette.js";
import { asset, paths, routes, useLocation } from "./router.js";
import { startAnalytics, trackPage } from "./analytics.js";

const NAV = [
  { href: routes.home, label: "Accueil", icon: House, match: (p: string) => p === "/" },
  { href: routes.path, label: "Parcours", icon: Map, match: (p: string) => p === paths.path || p.startsWith("/lecons") },
  { href: routes.exercises, label: "Exercices", icon: ListChecks, match: (p: string) => p.startsWith(paths.exercises) },
  { href: routes.assessment, label: "Test de niveau", icon: Gauge, match: (p: string) => p.startsWith(paths.assessment) },
  { href: routes.sandbox, label: "Bac à sable", icon: FileCode2, match: (p: string) => p.startsWith(paths.sandbox) },
  { href: routes.manual, label: "Manuel", icon: BookMarked, match: (p: string) => p.startsWith(paths.manual) },
];

export function App() {
  const session = useSession();
  const loc = useLocation();
  useEffect(() => startAnalytics(), []);
  useEffect(() => trackPage(location.pathname), [loc.path]);
  const [palette, setPalette] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.getElementById("main")?.scrollTo(0, 0);
  }, [loc.path]);

  if (!session.learner) {
    return (
      <>
        <WelcomePage />
        <ConfirmHost />
        <ToastHost />
      </>
    );
  }

  const page = route(loc.path, loc.query, !!session.data.answers);
  return (
    <div class={`shell ${page.full ? "shell-full" : ""}`}>
      <Sidebar path={loc.path} onSearch={() => setPalette(true)} />
      <main id="main" class="main" tabIndex={-1}>
        {page.node}
        {!page.full && <Credit app="XamPy" />}
      </main>
      <Palette open={palette} onClose={() => setPalette(false)} />
      <ConfirmHost />
      <ToastHost />
    </div>
  );
}

function route(path: string, query: URLSearchParams, examRunning: boolean): { node: ComponentChildren; full?: boolean } {
  if (path === "/") return { node: <DashboardPage /> };
  if (path === paths.path) return { node: <PathPage /> };
  if (path === paths.exercises) return { node: <ExercisesPage query={query} /> };
  if (path === paths.assessment) return { node: <AssessmentPage />, full: examRunning };
  if (path === paths.manual) return { node: <ManualIndexPage query={query} /> };
  const ma = /^\/manuel\/([a-z0-9-]+)$/i.exec(path);
  if (ma) return { node: <ManualEntryPage key={ma[1]} id={ma[1] as string} /> };
  if (path === paths.sandbox) return { node: <SandboxPage query={query} />, full: true };
  if (path === paths.settings) return { node: <SettingsPage /> };
  const ex = /^\/exercices\/([a-z0-9-]+)$/i.exec(path);
  if (ex) return { node: <WorkspacePage key={ex[1]} id={ex[1] as string} revision={query.get("revision") === "1"} />, full: true };
  const le = /^\/lecons\/([a-z0-9-]+)$/i.exec(path);
  if (le) return { node: <LessonPage key={le[1]} slug={le[1] as string} /> };
  return { node: <NotFound /> };
}

function NotFound() {
  return (
    <div class="page">
      <Empty title="Cette page n'existe pas" action={<LinkButton href={routes.home} variant="primary">Revenir à l'accueil</LinkButton>}>
        Le lien est peut-être ancien. Utilise la recherche (Ctrl+K) pour retrouver un exercice, une leçon ou une fiche du manuel.
      </Empty>
    </div>
  );
}

function Sidebar({ path, onSearch }: { path: string; onSearch: () => void }) {
  const { learner, data } = useSession();
  const cat = useCatalog();
  const [open, setOpen] = useState(false);
  const online = useOnline();
  useEffect(() => setOpen(false), [path]);
  const done = Object.values(data.progress.exos).filter((e) => e.status === "ok").length;
  const total = cat.exercices.length;

  return (
    <aside class={`sidebar ${open ? "is-open" : ""}`}>
      <div class="sb-top">
        <a class="brand" href={routes.home}>
          <img src={asset("/icon.svg")} alt="" width={26} height={26} />
          <span>XamPy</span>
        </a>
        <button class="sb-menu" type="button" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      <div class="sb-body">
        <button type="button" class="sb-search" onClick={onSearch}>
          <Search size={15} />
          <span>Rechercher</span>
          <span class="sb-kbd">
            <Kbd>Ctrl</Kbd>
            <Kbd>K</Kbd>
          </span>
        </button>
        <nav class="sb-nav" aria-label="Navigation principale">
          {NAV.map((n) => {
            const Icon = n.icon;
            return (
              <a key={n.href} href={n.href} class="sb-link" aria-current={n.match(path) ? "page" : undefined}>
                <Icon size={17} />
                <span>{n.label}</span>
              </a>
            );
          })}
        </nav>
        <div class="sb-foot">
          {!online && (
            <p class="sb-offline" role="status">
              <WifiOff size={14} /> Hors ligne : Python fonctionne s'il a déjà été chargé une fois.
            </p>
          )}
          <div class="sb-progress">
            <div class="sb-progress-row">
              <span>Exercices réussis</span>
              <span class="num">
                {done}/{total}
              </span>
            </div>
            <div class="meter meter-mastery meter-thin">
              <div style={{ width: `${Math.round((done / total) * 100)}%` }} />
            </div>
          </div>
          <a href={routes.settings} class="sb-learner" aria-current={path === paths.settings ? "page" : undefined}>
            <span class="avatar" aria-hidden="true">
              {(learner?.name.trim()[0] ?? "?").toUpperCase()}
            </span>
            <span class="sb-learner-text">
              <span class="sb-learner-name">{learner?.name}</span>
              <span class="sb-save">Enregistré dans ce navigateur</span>
            </span>
            <Settings size={16} class="sb-learner-gear" />
          </a>
        </div>
      </div>
    </aside>
  );
}
