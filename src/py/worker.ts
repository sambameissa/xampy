/// <reference lib="webworker" />
/**
 * Python dans le navigateur : Pyodide (chargé depuis le CDN jsDelivr), pandas,
 * les fichiers de données de la Boutique dans data/, et le moteur xampy_runtime.
 */
import runtimeSource from "./xampy_runtime.py?raw";
import { PYODIDE_URL, type WorkerRequest, type WorkerResponse } from "./protocol.js";

interface Pyodide {
  loadPackage(names: string[]): Promise<unknown>;
  runPython(code: string): unknown;
  FS: { mkdirTree(p: string): void; writeFile(p: string, d: Uint8Array | string): void; chdir(p: string): void };
  pyimport(name: string): Runtime;
}
type Runtime = Record<"run" | "check", (...args: string[]) => string>;

let rt: Runtime | null = null;
const post = (m: WorkerResponse) => (self as unknown as Worker).postMessage(m);

async function init(base: string, files: string[]): Promise<void> {
  if (rt) return;
  post({ id: -1, progress: "Chargement de Python…" });
  const mod = (await import(/* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`)) as { loadPyodide: (o: { indexURL: string }) => Promise<Pyodide> };
  const p = await mod.loadPyodide({ indexURL: PYODIDE_URL });
  post({ id: -1, progress: "Chargement de pandas…" });
  await p.loadPackage(["pandas"]);
  post({ id: -1, progress: "Préparation des données…" });
  p.FS.mkdirTree("/home/pyodide/data");
  await Promise.all(
    files.map(async (f) => {
      const r = await fetch(`${base}/data/${f}`);
      if (!r.ok) throw new Error(`Fichier de données introuvable : ${f}`);
      p.FS.writeFile(`/home/pyodide/data/${f}`, new Uint8Array(await r.arrayBuffer()));
    }),
  );
  p.FS.writeFile("/home/pyodide/xampy_runtime.py", runtimeSource);
  p.FS.chdir("/home/pyodide");
  p.runPython("import sys; sys.path.insert(0, '/home/pyodide')");
  rt = p.pyimport("xampy_runtime");
}

function call(name: "run" | "check", ...args: string[]): string {
  if (!rt) throw new Error("Python n'est pas prêt");
  return rt[name](...args);
}

self.onmessage = async (e: MessageEvent<WorkerRequest>) => {
  const req = e.data;
  try {
    if (req.type === "init") {
      await init(req.base, req.files);
      post({ id: req.id, ok: true });
    } else if (req.type === "run") {
      post({ id: req.id, ok: true, json: call("run", req.code) });
    } else {
      post({ id: req.id, ok: true, json: call("check", req.code, req.solution, JSON.stringify(req.spec)) });
    }
  } catch (err) {
    post({ id: req.id, ok: false, error: err instanceof Error ? err.message : String(err) });
  }
};
