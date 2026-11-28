/**
 * Accès au worker Python : chargement unique, file d'attente, et garde-fou contre
 * les boucles infinies (au-delà du délai, le worker est arrêté puis relancé).
 */
import { useEffect, useState } from "preact/hooks";

import { BASE } from "../app/router.js";
import type { CheckResult, RunResult, WorkerRequest, WorkerResponse } from "./protocol.js";

const TIMEOUT_MS = 25000;

type Pending = { resolve: (v: string | undefined) => void; reject: (e: Error) => void; timer?: number };
type State = { status: "idle" | "loading" | "ready" | "error"; step: string; error?: string };

let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, Pending>();
let ready: Promise<void> | null = null;
let files: string[] = [];
let state: State = { status: "idle", step: "" };
const listeners = new Set<() => void>();

function setState(s: State) {
  state = s;
  listeners.forEach((fn) => fn());
}

function spawn(): Worker {
  const w = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  w.onmessage = (e: MessageEvent<WorkerResponse>) => {
    const m = e.data;
    if ("progress" in m) {
      setState({ status: "loading", step: m.progress });
      return;
    }
    const p = pending.get(m.id);
    if (!p) return;
    pending.delete(m.id);
    window.clearTimeout(p.timer);
    if (m.ok) p.resolve(m.json);
    else p.reject(new Error(m.error));
  };
  w.onerror = (e) => {
    for (const p of pending.values()) p.reject(new Error(e.message || "Erreur du moteur Python"));
    pending.clear();
  };
  return w;
}

function send(req: Omit<WorkerRequest, "id">, timeout?: number): Promise<string | undefined> {
  worker ??= spawn();
  const id = ++seq;
  return new Promise((resolve, reject) => {
    const p: Pending = { resolve, reject };
    if (timeout) {
      p.timer = window.setTimeout(() => {
        pending.delete(id);
        restart();
        reject(new Error("TIMEOUT"));
      }, timeout);
    }
    pending.set(id, p);
    worker!.postMessage({ ...req, id } as WorkerRequest);
  });
}

function restart(): void {
  worker?.terminate();
  worker = null;
  ready = null;
  for (const p of pending.values()) p.reject(new Error("Le moteur Python a été relancé."));
  pending.clear();
  setState({ status: "idle", step: "" });
  // Relance aussitôt, pour que le prochain essai n'attende pas le chargement.
  void startPython().catch(() => undefined);
}

/** Démarre Python (une seule fois) ; à appeler dès l'ouverture d'une page qui exécute du code. */
export function startPython(dataFiles?: string[]): Promise<void> {
  if (dataFiles) files = dataFiles;
  ready ??= (async () => {
    setState({ status: "loading", step: "Démarrage…" });
    try {
      await send({ type: "init", base: BASE, files } as Omit<WorkerRequest, "id">);
      setState({ status: "ready", step: "" });
    } catch (e) {
      ready = null;
      const msg = e instanceof Error ? e.message : String(e);
      setState({ status: "error", step: "", error: msg });
      throw e;
    }
  })();
  return ready;
}

const timeoutResult = (): RunResult => ({
  ok: false,
  stdout: "",
  display: null,
  error: {
    type: "Timeout",
    raw: "",
    message: `Le code a tourné plus de ${TIMEOUT_MS / 1000} secondes : il a été arrêté.`,
    hint: "Une boucle while dont la condition ne devient jamais fausse ? Python a été relancé, tu peux corriger et réessayer.",
    line: null,
  },
});

export async function runPython(code: string): Promise<RunResult> {
  await startPython();
  try {
    return JSON.parse((await send({ type: "run", code } as Omit<WorkerRequest, "id">, TIMEOUT_MS))!) as RunResult;
  } catch (e) {
    if (e instanceof Error && e.message === "TIMEOUT") return timeoutResult();
    throw e;
  }
}

export async function checkPython(code: string, solution: string, ordered: boolean): Promise<CheckResult> {
  await startPython();
  try {
    return JSON.parse((await send({ type: "check", code, solution, spec: { ordered } } as Omit<WorkerRequest, "id">, TIMEOUT_MS))!) as CheckResult;
  } catch (e) {
    if (e instanceof Error && e.message === "TIMEOUT") {
      const t = timeoutResult();
      return { status: "ko", score: 0, diagnostics: [], stdout: "", display: null, got: null, expected: null, error: t.error };
    }
    throw e;
  }
}

export function usePython(): State {
  const [, force] = useState(0);
  useEffect(() => {
    const fn = () => force((n) => n + 1);
    listeners.add(fn);
    return () => listeners.delete(fn);
  }, []);
  return state;
}
